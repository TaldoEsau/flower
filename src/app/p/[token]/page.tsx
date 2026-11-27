import { notFound } from "next/navigation";
import { GiftViewer } from "@/components/GiftViewer";
import { getDelivery } from "@/lib/gifts/store";

export default async function GiftPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (!token || !/^[a-f0-9]{16,64}$/i.test(token)) notFound();

  const delivery = await getDelivery(token);
  if (!delivery) notFound();

  return <GiftViewer delivery={delivery} />;
}
