CREATE TYPE "public"."provider" AS ENUM('local', 'google');--> statement-breakpoint
ALTER TABLE "answerTable" DROP CONSTRAINT "answerTable_verified_user_users_id_fk";
--> statement-breakpoint
ALTER TABLE "answerTable" DROP CONSTRAINT "answerTable_anonymous_user_visitors_visitor_id_fk";
--> statement-breakpoint
ALTER TABLE "answerTable" DROP CONSTRAINT "answerTable_poll_id_polls_id_fk";
--> statement-breakpoint
ALTER TABLE "answerTable" DROP CONSTRAINT "answerTable_question_id_questions_id_fk";
--> statement-breakpoint
ALTER TABLE "answerTable" DROP CONSTRAINT "answerTable_answer_options_id_fk";
--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "password" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "provider" "provider" DEFAULT 'local' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "googleId" varchar(100);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "profile_picture" varchar(300);--> statement-breakpoint
ALTER TABLE "answerTable" ADD CONSTRAINT "answerTable_verified_user_users_id_fk" FOREIGN KEY ("verified_user") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "answerTable" ADD CONSTRAINT "answerTable_anonymous_user_visitors_visitor_id_fk" FOREIGN KEY ("anonymous_user") REFERENCES "public"."visitors"("visitor_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "answerTable" ADD CONSTRAINT "answerTable_poll_id_polls_id_fk" FOREIGN KEY ("poll_id") REFERENCES "public"."polls"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "answerTable" ADD CONSTRAINT "answerTable_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "answerTable" ADD CONSTRAINT "answerTable_answer_options_id_fk" FOREIGN KEY ("answer") REFERENCES "public"."options"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_googleId_unique" UNIQUE("googleId");