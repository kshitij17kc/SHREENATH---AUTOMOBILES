import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "pickup_requested" boolean DEFAULT false;
  ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "drop_requested" boolean DEFAULT false;
  ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "pickup_address" varchar;
  ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "pickup_landmark" varchar;
  ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "pickup_area" varchar;
  ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "pickup_time" varchar;
  ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "pickup_lat" numeric;
  ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "pickup_lng" numeric;
  CREATE INDEX IF NOT EXISTS "bookings_pickup_requested_idx" ON "bookings" USING btree ("pickup_requested");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX IF EXISTS "bookings_pickup_requested_idx";
  ALTER TABLE "bookings" DROP COLUMN IF EXISTS "pickup_requested";
  ALTER TABLE "bookings" DROP COLUMN IF EXISTS "drop_requested";
  ALTER TABLE "bookings" DROP COLUMN IF EXISTS "pickup_address";
  ALTER TABLE "bookings" DROP COLUMN IF EXISTS "pickup_landmark";
  ALTER TABLE "bookings" DROP COLUMN IF EXISTS "pickup_area";
  ALTER TABLE "bookings" DROP COLUMN IF EXISTS "pickup_time";
  ALTER TABLE "bookings" DROP COLUMN IF EXISTS "pickup_lat";
  ALTER TABLE "bookings" DROP COLUMN IF EXISTS "pickup_lng";`)
}
