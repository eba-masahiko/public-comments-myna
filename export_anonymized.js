const { Client } = require('pg');
require('dotenv').config();
(async ()=>{
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const res1 = await client.query('SELECT c.id as comment_id, consultations.slug as consultation_slug, left(comments.body, 200) as excerpt, encode(digest(personas.persona_hash, \'sha256\'), \'hex\') as anon_persona, comments.submitted_at FROM comments JOIN consultations ON consultations.id=comments.consultation_id JOIN personas ON personas.id=comments.persona_id');
  console.log(JSON.stringify(res1.rows, null, 2));
  await client.end();
})();