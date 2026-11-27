import { NextResponse } from "next/server";
import { getDelivery } from "@/lib/gifts/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  if (!token || !/^[a-f0-9]{16,64}$/i.test(token)) {
    return NextResponse.json({ error: "Token inválido." }, { status: 400 });
  }

  const delivery = await getDelivery(token);
  if (!delivery) {
    return NextResponse.json({ error: "Presente não encontrado." }, { status: 404 });
  }

  return NextResponse.json({ delivery });
}
