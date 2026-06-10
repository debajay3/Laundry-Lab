import { sql } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { sequences } from "@/lib/db/schema";
import { formatSequentialNumber } from "@/lib/utils";

export async function nextSequence(
  db: Database,
  name: "order" | "invoice",
): Promise<string> {
  const prefix = name === "order" ? "ORD" : "LL";

  const result = await db
    .update(sequences)
    .set({ lastValue: sql`${sequences.lastValue} + 1` })
    .where(sql`${sequences.name} = ${name}`)
    .returning({ lastValue: sequences.lastValue });

  if (!result[0]) {
    await db.insert(sequences).values({ name, lastValue: 1 });
    return formatSequentialNumber(prefix, 1);
  }

  return formatSequentialNumber(prefix, result[0].lastValue);
}
