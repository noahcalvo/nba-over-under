CREATE TABLE "team_results" (
	"season" smallint NOT NULL,
	"team_id" text NOT NULL,
	"games" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "team_results_pkey" PRIMARY KEY("season","team_id")
);
