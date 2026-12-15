CREATE TABLE IF NOT EXISTS characters(
id INTEGER PRIMARY KEY AUTOINCREMENT,
wid TEXT UNIQUE,
name TEXT,
kind TEXT,
abil TEXT,
origin TEXT,
era INTEGER,
descr TEXT,
status TEXT DEFAULT 'pending',
iph TEXT,
created INTEGER);
