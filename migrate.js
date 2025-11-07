const { Client } = require('pg');
require('dotenv').config();
const sql = `
CREATE TABLE IF NOT EXISTS consultations (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS personas (
  id SERIAL PRIMARY KEY,
  persona_hash CHAR(64) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS comments (
  id SERIAL PRIMARY KEY,
  consultation_id INTEGER REFERENCES consultations(id),
  persona_id INTEGER REFERENCES personas(id),
  body TEXT NOT NULL,
  submitted_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ballots (
  id SERIAL PRIMARY KEY,
  election_slug TEXT NOT NULL,
  persona_id INTEGER REFERENCES personas(id),
  ciphertext TEXT NOT NULL,
  public_key TEXT,
  proof TEXT,
  revoked BOOLEAN DEFAULT false,
  submitted_at TIMESTAMP DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS unique_persona_per_consult ON comments (consultation_id, persona_id);
CREATE UNIQUE INDEX IF NOT EXISTS unique_persona_per_election ON ballots (election_slug, persona_id) WHERE revoked = false;
`;
(async ()=>{
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try{
    await client.query(sql);
    console.log('Migration completed');
  }catch(e){
    console.error('Migration error', e);
    process.exit(1);
  }finally{
    await client.end();
  }
})();