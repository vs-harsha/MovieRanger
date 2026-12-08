CREATE TABLE "movies" (
	"id" serial PRIMARY KEY,
	"title" text NOT NULL,
	"year" integer NOT NULL,
	"genre" jsonb DEFAULT '[]' NOT NULL,
	"rating" text DEFAULT '',
	"description" text DEFAULT '',
	"poster" text DEFAULT '',
	"banner" text DEFAULT '',
	"trailer" text DEFAULT '',
	"studio" text DEFAULT '',
	"duration" text DEFAULT '',
	"rated" text DEFAULT '',
	"copyright" text DEFAULT '',
	"formats" jsonb DEFAULT '[]' NOT NULL,
	"languages" jsonb DEFAULT '[]' NOT NULL,
	"audio" jsonb DEFAULT '[]' NOT NULL,
	"is_trending" boolean DEFAULT false NOT NULL,
	"is_latest" boolean DEFAULT false NOT NULL,
	"is_bluray" boolean DEFAULT false NOT NULL,
	"is_webdl" boolean DEFAULT false NOT NULL,
	"is_60fps" boolean DEFAULT false NOT NULL,
	"download_links" jsonb DEFAULT '{}' NOT NULL,
	"badges" jsonb DEFAULT '{}' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY,
	"username" text NOT NULL UNIQUE,
	"full_name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"password" text NOT NULL,
	"is_verified" boolean DEFAULT false NOT NULL,
	"otp" text,
	"otp_expires" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
