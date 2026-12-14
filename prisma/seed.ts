import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { MODE_DEFAULTS } from "../src/modules/homepage/defaults";

/** Creates the default settings rows. Safe to run repeatedly; never overwrites admin edits. */
async function main() {
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  await db.siteSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  await db.eventSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  await db.familyProfile.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  await db.mealTrainSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  for (const [mode, defaults] of Object.entries(MODE_DEFAULTS)) {
    await db.homepageModeConfig.upsert({ where: { mode: mode as keyof typeof MODE_DEFAULTS }, update: {}, create: { mode: mode as keyof typeof MODE_DEFAULTS, ...defaults } });
  }
  await db.$disconnect();
  console.log("Seeded default settings.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
