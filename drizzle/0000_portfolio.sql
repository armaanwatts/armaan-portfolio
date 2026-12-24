CREATE TABLE IF NOT EXISTS portfolio (id INTEGER PRIMARY KEY CHECK(id = 1), content TEXT NOT NULL, updated_at TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS portfolio_owner (id INTEGER PRIMARY KEY CHECK(id = 1), user_id TEXT NOT NULL);
