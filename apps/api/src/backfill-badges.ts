import { db } from "./auth";
import { awardBadges } from "./achievements";

async function backfill() {
  const members = await db.member.findMany({
    where: { OR: [{ reads: { some: {} } }, { work: { some: {} } }] },
    select: { id: true },
  });
  for (const { id } of members) {
    await db.$transaction((tx) => awardBadges(tx, id));
  }
}

void backfill().finally(() => db.$disconnect());
