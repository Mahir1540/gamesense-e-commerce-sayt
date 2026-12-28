import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import { clientIp } from "./request";

export async function audit(
  userId: string | null,
  action: string,
  entity: string,
  entityId: string | null,
  summary: string,
  data?: Prisma.InputJsonValue,
) {
  await db.auditLog.create({
    data: { userId, action, entity, entityId, summary: summary.slice(0, 300), data, ip: await clientIp() },
  });
}
