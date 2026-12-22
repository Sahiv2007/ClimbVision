CREATE TABLE "climbing_goals" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"goal_type" text NOT NULL,
	"target_grade" text,
	"target_count" integer,
	"current_progress" integer DEFAULT 0 NOT NULL,
	"deadline" timestamp,
	"completed" boolean DEFAULT false NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "climbing_routes" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"name" text NOT NULL,
	"image" text NOT NULL,
	"difficulty" text NOT NULL,
	"grade_type" text NOT NULL,
	"route_type" text NOT NULL,
	"crux_description" text,
	"techniques" jsonb,
	"holds" jsonb,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "climbing_sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"route_id" integer,
	"route_name" text NOT NULL,
	"difficulty" text NOT NULL,
	"route_type" text NOT NULL,
	"completed" boolean DEFAULT false NOT NULL,
	"attempts" integer DEFAULT 1 NOT NULL,
	"location" text,
	"notes" text,
	"session_date" timestamp DEFAULT now() NOT NULL,
	"duration" integer,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "community_routes" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"location" text NOT NULL,
	"description" text NOT NULL,
	"difficulty" text NOT NULL,
	"route_type" text NOT NULL,
	"latitude" text NOT NULL,
	"longitude" text NOT NULL,
	"submitted_by" integer,
	"average_rating" text,
	"total_ratings" integer DEFAULT 0,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "route_ratings" (
	"id" serial PRIMARY KEY NOT NULL,
	"route_id" integer,
	"user_id" integer,
	"quality_rating" integer NOT NULL,
	"difficulty_rating" integer NOT NULL,
	"safety_rating" integer NOT NULL,
	"review" text,
	"would_recommend" boolean NOT NULL,
	"created_at" text NOT NULL,
	CONSTRAINT "route_ratings_route_user_unique" UNIQUE("route_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "user_stats" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"total_sessions" integer DEFAULT 0 NOT NULL,
	"total_routes" integer DEFAULT 0 NOT NULL,
	"highest_grade" text,
	"favorite_route_type" text,
	"total_climbing_time" integer DEFAULT 0 NOT NULL,
	"current_streak" integer DEFAULT 0 NOT NULL,
	"longest_streak" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_stats_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"username" text,
	"password" text,
	"first_name" text,
	"last_name" text,
	"nickname" text,
	"name" text,
	"profile_image_url" text,
	"location" text,
	"city" text,
	"address" text,
	"latitude" text,
	"longitude" text,
	"preferred_gym" text,
	"experience" text DEFAULT 'Beginner',
	"favorite_climbing_type" text DEFAULT 'Bouldering',
	"google_id" text,
	"email_verified" boolean DEFAULT false,
	"verification_token" text,
	"reset_password_token" text,
	"reset_password_expires" timestamp,
	"is_guest" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_google_id_unique" UNIQUE("google_id")
);
--> statement-breakpoint
ALTER TABLE "climbing_routes" ADD CONSTRAINT "climbing_routes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_routes" ADD CONSTRAINT "community_routes_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "route_ratings" ADD CONSTRAINT "route_ratings_route_id_climbing_routes_id_fk" FOREIGN KEY ("route_id") REFERENCES "public"."climbing_routes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "route_ratings" ADD CONSTRAINT "route_ratings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "climbing_goals_user_idx" ON "climbing_goals" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "climbing_sessions_user_idx" ON "climbing_sessions" USING btree ("user_id");