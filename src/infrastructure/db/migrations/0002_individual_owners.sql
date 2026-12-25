-- Pets, slots and applications belonged to shelters; only demo rows exist and db:seed recreates them under individual owners.
DELETE FROM "applications";--> statement-breakpoint
DELETE FROM "pets";--> statement-breakpoint
DELETE FROM "visit_slots";--> statement-breakpoint
DELETE FROM "notifications" WHERE "type" = 'shelter_verified';--> statement-breakpoint
ALTER TABLE "shelter_members" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "shelters" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "shelter_members" CASCADE;--> statement-breakpoint
DROP TABLE "shelters" CASCADE;--> statement-breakpoint
ALTER TABLE "applications" DROP CONSTRAINT IF EXISTS "applications_shelter_id_shelters_id_fk";
--> statement-breakpoint
ALTER TABLE "pets" DROP CONSTRAINT IF EXISTS "pets_shelter_id_shelters_id_fk";
--> statement-breakpoint
ALTER TABLE "visit_slots" DROP CONSTRAINT IF EXISTS "visit_slots_shelter_id_shelters_id_fk";
--> statement-breakpoint
ALTER TABLE "notifications" ALTER COLUMN "type" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."notification_type";--> statement-breakpoint
CREATE TYPE "public"."notification_type" AS ENUM('application_submitted', 'application_status_changed', 'visit_booked', 'visit_cancelled', 'message_sent', 'shortlisted_pet_unavailable', 'slots_published');--> statement-breakpoint
ALTER TABLE "notifications" ALTER COLUMN "type" SET DATA TYPE "public"."notification_type" USING "type"::"public"."notification_type";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE text;--> statement-breakpoint
UPDATE "users" SET "role" = 'member' WHERE "role" IN ('adopter', 'shelter_staff');--> statement-breakpoint
DROP TYPE "public"."user_role";--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('member', 'admin');--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE "public"."user_role" USING "role"::"public"."user_role";--> statement-breakpoint
DROP INDEX "pets_status_shelter_idx";--> statement-breakpoint
ALTER TABLE "pets" ADD COLUMN "owner_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "is_foster" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "visit_slots" ADD COLUMN "owner_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "pets" ADD CONSTRAINT "pets_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visit_slots" ADD CONSTRAINT "visit_slots_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pets_status_owner_idx" ON "pets" USING btree ("status","owner_id");--> statement-breakpoint
ALTER TABLE "applications" DROP COLUMN "shelter_id";--> statement-breakpoint
ALTER TABLE "pets" DROP COLUMN "shelter_id";--> statement-breakpoint
ALTER TABLE "visit_slots" DROP COLUMN "shelter_id";--> statement-breakpoint
DROP TYPE "public"."shelter_member_role";--> statement-breakpoint
DROP TYPE "public"."shelter_status";