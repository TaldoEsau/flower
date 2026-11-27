import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { isDeliveryDue } from "@/lib/gifts/timezone";
import type { GiftDelivery, GiftSchedule } from "@/lib/gifts/types";

const DATA_DIR = path.join(process.cwd(), "data", "gifts");
const INDEX_FILE = path.join(DATA_DIR, "index.json");

type GiftIndex = {
  schedules: GiftSchedule[];
  byToken: Record<string, string>;
};

async function ensureDir(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
}

async function readIndex(): Promise<GiftIndex> {
  await ensureDir();
  try {
    const raw = await readFile(INDEX_FILE, "utf8");
    return JSON.parse(raw) as GiftIndex;
  } catch {
    return { schedules: [], byToken: {} };
  }
}

async function writeIndex(index: GiftIndex): Promise<void> {
  await ensureDir();
  await writeFile(INDEX_FILE, JSON.stringify(index, null, 2), "utf8");
}

async function writeDelivery(delivery: GiftDelivery): Promise<void> {
  await ensureDir();
  await writeFile(
    path.join(DATA_DIR, `${delivery.token}.json`),
    JSON.stringify(delivery, null, 2),
    "utf8",
  );
}

export async function saveSchedule(schedule: GiftSchedule): Promise<GiftSchedule> {
  const index = await readIndex();
  const withStatus: GiftSchedule = {
    ...schedule,
    deliveries: schedule.deliveries.map((delivery) => ({
      ...delivery,
      sentAt: delivery.sentAt ?? null,
      resendId: delivery.resendId ?? null,
      lastError: delivery.lastError ?? null,
    })),
  };
  index.schedules.unshift(withStatus);
  for (const delivery of withStatus.deliveries) {
    index.byToken[delivery.token] = withStatus.id;
    await writeDelivery(delivery);
  }
  await writeIndex(index);
  return withStatus;
}

export async function getDelivery(token: string): Promise<GiftDelivery | null> {
  await ensureDir();
  try {
    const raw = await readFile(path.join(DATA_DIR, `${token}.json`), "utf8");
    return JSON.parse(raw) as GiftDelivery;
  } catch {
    return null;
  }
}

export async function listDeliveries(): Promise<GiftDelivery[]> {
  await ensureDir();
  const files = await readdir(DATA_DIR);
  const tokens = files.filter((name) => name.endsWith(".json") && name !== "index.json");
  const deliveries: GiftDelivery[] = [];
  for (const file of tokens) {
    try {
      const raw = await readFile(path.join(DATA_DIR, file), "utf8");
      deliveries.push(JSON.parse(raw) as GiftDelivery);
    } catch {
      // ignore corrupt file
    }
  }
  return deliveries;
}

export async function listDueDeliveries(): Promise<GiftDelivery[]> {
  const all = await listDeliveries();
  return all.filter((delivery) => isDeliveryDue(delivery));
}

export async function markDeliverySent(
  token: string,
  patch: { sentAt: string; resendId: string },
): Promise<GiftDelivery | null> {
  const delivery = await getDelivery(token);
  if (!delivery) return null;
  const next: GiftDelivery = {
    ...delivery,
    sentAt: patch.sentAt,
    resendId: patch.resendId,
    lastError: null,
  };
  await writeDelivery(next);
  await syncDeliveryInIndex(next);
  return next;
}

export async function markDeliveryError(token: string, lastError: string): Promise<void> {
  const delivery = await getDelivery(token);
  if (!delivery) return;
  const next: GiftDelivery = { ...delivery, lastError };
  await writeDelivery(next);
  await syncDeliveryInIndex(next);
}

async function syncDeliveryInIndex(delivery: GiftDelivery): Promise<void> {
  const index = await readIndex();
  const scheduleId = index.byToken[delivery.token];
  if (!scheduleId) return;
  const schedule = index.schedules.find((item) => item.id === scheduleId);
  if (!schedule) return;
  schedule.deliveries = schedule.deliveries.map((item) =>
    item.token === delivery.token ? delivery : item,
  );
  await writeIndex(index);
}
