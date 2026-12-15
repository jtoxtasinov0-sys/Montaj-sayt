-- Tanlovlar (bloger e'loni: uzun videodan reels — eng yaxshilariga mukofot) va dasturlar ro'yxatini qisqartirish
CREATE TYPE "public"."contest_status" AS ENUM('OPEN', 'DONE', 'CANCELLED');--> statement-breakpoint
CREATE TABLE "contest_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contest_id" uuid NOT NULL,
	"editor_id" uuid NOT NULL,
	"url" text NOT NULL,
	"note" text,
	"is_winner" boolean DEFAULT false NOT NULL,
	"order_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"source_url" text NOT NULL,
	"category" text DEFAULT 'reels' NOT NULL,
	"winners" integer DEFAULT 1 NOT NULL,
	"prize_usd" integer NOT NULL,
	"deadline" timestamp with time zone NOT NULL,
	"status" "contest_status" DEFAULT 'OPEN' NOT NULL,
	"entry_count" integer DEFAULT 0 NOT NULL,
	"winner_count" integer DEFAULT 0 NOT NULL,
	"finished_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contest_entries" ADD CONSTRAINT "contest_entries_contest_id_contests_id_fk" FOREIGN KEY ("contest_id") REFERENCES "public"."contests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contest_entries" ADD CONSTRAINT "contest_entries_editor_id_editor_profiles_id_fk" FOREIGN KEY ("editor_id") REFERENCES "public"."editor_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contest_entries" ADD CONSTRAINT "contest_entries_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contests" ADD CONSTRAINT "contests_client_id_users_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contest_entries_contest_idx" ON "contest_entries" USING btree ("contest_id","created_at");--> statement-breakpoint
CREATE INDEX "contest_entries_editor_idx" ON "contest_entries" USING btree ("editor_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "contests_board_idx" ON "contests" USING btree ("status","deadline");--> statement-breakpoint
CREATE INDEX "contests_client_idx" ON "contests" USING btree ("client_id","created_at" DESC NULLS LAST);--> statement-breakpoint
-- Dasturlar ro'yxatidan olib tashlanganlar — mavjud profillardan ham olinadi
UPDATE "editor_profiles" SET "skills" = array_remove(array_remove(array_remove(array_remove("skills", 'Final Cut Pro'), 'Photoshop'), 'Cinema 4D'), 'Alight Motion') WHERE "skills" && ARRAY['Final Cut Pro', 'Photoshop', 'Cinema 4D', 'Alight Motion']::text[];
