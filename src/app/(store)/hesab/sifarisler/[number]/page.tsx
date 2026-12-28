import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";

/** Sifarişin sahibliyini yoxlayıb ortaq sifariş səhifəsinə yönləndirir. */
export default async function Page({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const user = await requireUser(`/hesab/sifarisler/${number}`);
  const order = await db.order.findFirst({
    where: { number, userId: user.id },
    select: { accessToken: true },
  });
  if (!order) notFound();
  redirect(`/sifaris/tesdiq/${number}?t=${order.accessToken}`);
}
