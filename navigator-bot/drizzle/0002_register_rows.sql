CREATE TABLE "register_loads" (
	"source" text PRIMARY KEY NOT NULL,
	"batch" integer NOT NULL,
	"row_count" integer NOT NULL,
	"data_date" text,
	"loaded_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "register_rows" (
	"source" text NOT NULL,
	"batch" integer NOT NULL,
	"id" text NOT NULL,
	"alt_id" text,
	"name" text NOT NULL,
	"name_key" text NOT NULL,
	"status_raw" text NOT NULL,
	"legal_form" text,
	"town" text,
	"address" text,
	"incorporated_on" text
);
--> statement-breakpoint
CREATE INDEX "register_rows_id" ON "register_rows" USING btree ("source","batch","id");--> statement-breakpoint
CREATE INDEX "register_rows_alt_id" ON "register_rows" USING btree ("source","batch","alt_id");