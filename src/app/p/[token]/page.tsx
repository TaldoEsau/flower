import { Suspense } from "react";
import { notFound } from "next/navigation";
import { GiftViewer } from "@/components/GiftViewer";
import { getDelivery } from "@/lib/gifts/store";

export const instant = false;

async function GiftContent({ token }: { token: string }) {
  if (!token || !/^[a-f0-9]{16,64}$/i.test(token)) notFound();

  const delivery = await getDelivery(token);
  if (!delivery) notFound();

  return <GiftViewer delivery={delivery} />;
}

export default async function GiftPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <Suspense
      fallback={
        <main className="flex h-dvh items-center justify-center bg-[#0b0a10] font-mono text-sm text-zinc-400">
          Abrindo presente…
        </main>
      }
    >
      <GiftContent token={token} />
    </Suspense>
  );
}
