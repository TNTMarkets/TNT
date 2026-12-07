import { and, desc, eq, gt, sql } from "drizzle-orm";
import type { Session } from "@tnt/api-schemas/accounts";
import type { Db } from "#platform/db/db.ts";
import { sessions } from "#modules/accounts/schema.ts";
import { describeDevice } from "./describe-device.ts";

export async function listSessions(
  db: Db,
  { userId, currentSessionId }: { userId: string; currentSessionId: string },
): Promise<Session[]> {
  const rows = await db
    .select({
      id: sessions.id,
      userAgent: sessions.userAgent,
      updatedAt: sessions.updatedAt,
    })
    .from(sessions)
    .where(and(eq(sessions.userId, userId), gt(sessions.expiresAt, new Date())))
    .orderBy(
      desc(sql`${sessions.id} = ${currentSessionId}`),
      desc(sessions.updatedAt),
      desc(sessions.id),
    );
  return rows.map((row) => ({
    id: row.id,
    ...describeDevice(row.userAgent),
    lastActiveAt: row.updatedAt.toISOString(),
    current: row.id === currentSessionId,
  }));
}

export async function deleteUserSessions(
  db: Db,
  userId: string,
): Promise<void> {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}
