CREATE TABLE "verify_log" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "verify_log_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"country" text NOT NULL,
	"searched_by" text NOT NULL,
	"query_name" text,
	"query_number" text,
	"verdict" text NOT NULL,
	"reason" text NOT NULL,
	"sources" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "check_flow" jsonb;--> statement-breakpoint
CREATE INDEX "verify_log_created_at" ON "verify_log" USING btree ("created_at");