const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'database.db'));

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS characters (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    title         TEXT NOT NULL,
    era           TEXT NOT NULL,
    seal          TEXT NOT NULL,
    greeting      TEXT NOT NULL,
    system_prompt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS documents (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    character_id INTEGER NOT NULL,
    source       TEXT NOT NULL,
    keywords     TEXT NOT NULL,
    content      TEXT NOT NULL,
    link         TEXT,
    FOREIGN KEY (character_id) REFERENCES characters(id)
  );
`;

db.exec(SCHEMA);

db.resetTables = function () {
  db.exec('DROP TABLE IF EXISTS documents; DROP TABLE IF EXISTS characters;');
  db.exec(SCHEMA);
};

module.exports = db;
