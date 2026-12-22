-- Littlespring sync service (server/sync). Holds only data that was locked on the device first.
CREATE TABLE IF NOT EXISTS vault (id TEXT PRIMARY KEY, auth TEXT NOT NULL, ver INTEGER NOT NULL, tag TEXT NOT NULL, size INTEGER NOT NULL, at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS part (id TEXT NOT NULL, tag TEXT NOT NULL, i INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY (id, tag, i));
CREATE TABLE IF NOT EXISTS pair (code TEXT PRIMARY KEY, data TEXT NOT NULL, exp INTEGER NOT NULL);
