const express = require('express');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { Pool } = require('pg');
const multer = require('multer');
const fs = require('fs');
const upload = multer({ dest: '/tmp' });
require('dotenv').config();

const PORT = process.env.PORT || 4000;
const HMAC_SECRET = process.env.HMAC_SECRET || 'replace_with_strong_secret';
const JWT_SECRET = process.env.JWT_SECRET || 'replace_with_jwt_secret';
const pool = new Pool({ connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/public_comments' });

const app = express();
app.use(helmet());
app.use(bodyParser.json());
app.enable('trust proxy');
const limiter = rateLimit({ windowMs: 60*1000, max: 120 });
app.use(limiter);

function personaHash(identifier) {
  return crypto.createHmac('sha256', HMAC_SECRET).update(identifier).digest('hex');
}

async function getOrCreatePersona(persona_hash) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const r = await client.query('SELECT id FROM personas WHERE persona_hash=$1', [persona_hash]);
    if (r.rowCount) {
      await client.query('COMMIT');
      return r.rows[0].id;
    }
    const ins = await client.query('INSERT INTO personas(persona_hash) VALUES($1) RETURNING id', [persona_hash]);
    await client.query('COMMIT');
    return ins.rows[0].id;
  } catch(e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

app.get('/health', (req,res)=> res.json({ok:true}));

app.post('/auth/callback', [
  body('gov_identifier').isString().notEmpty()
], async (req,res) => {
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { gov_identifier } = req.body;
  const ph = personaHash(gov_identifier);
  const persona_id = await getOrCreatePersona(ph);
  const token = jwt.sign({ persona_id, persona_hash: ph }, JWT_SECRET, { expiresIn: '12h' });
  res.json({ persona_id, persona_hash: ph, token });
});

// middleware: require bearer token for protected routes
app.use(['/consultations','/elections','/admin'], async (req,res,next)=>{
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({ error: 'missing_authorization' });
  const parts = auth.split(' ');
  if(parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ error: 'invalid_authorization' });
  try {
    const payload = jwt.verify(parts[1], JWT_SECRET);
    req.persona_id = payload.persona_id;
    req.persona_hash = payload.persona_hash;
    next();
  } catch(e) {
    return res.status(401).json({ error: 'invalid_token' });
  }
});

app.post('/admin/consultations', [
  body('slug').isString().notEmpty(),
  body('title').isString().notEmpty()
], async (req,res)=>{
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { slug, title } = req.body;
  try {
    await pool.query('INSERT INTO consultations (slug, title) VALUES ($1,$2) ON CONFLICT (slug) DO NOTHING', [slug, title]);
    res.json({ ok:true });
  } catch(e){
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

// Submit comment
app.post('/consultations/:slug/comments', [
  body('body').isString().isLength({ min:1, max:50000 })
], async (req,res)=>{
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { slug } = req.params;
  const { body: commentBody } = req.body;
  try {
    const cons = await pool.query('SELECT id FROM consultations WHERE slug=$1', [slug]);
    if(cons.rowCount === 0) return res.status(404).json({ error: 'consultation_not_found' });
    const consultation_id = cons.rows[0].id;
    const existing = await pool.query('SELECT 1 FROM comments WHERE consultation_id=$1 AND persona_id=$2', [consultation_id, req.persona_id]);
    if(existing.rowCount) return res.status(409).json({ error: 'already_submitted' });
    await pool.query('INSERT INTO comments (consultation_id, persona_id, body) VALUES ($1,$2,$3)', [consultation_id, req.persona_id, commentBody]);
    res.json({ ok:true });
  } catch(e){
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

/*
E2E-like vote endpoint with revote support.

Client must submit:
- plaintext: the human-readable choice (string)
- signature: base64 signature over plaintext using client's private key (RSASSA-PKCS1-v1_5 with SHA-256)
- publicKey: client's public key in spki DER base64 (so anyone can verify)
The server verifies signature against publicKey and plaintext. If valid:
- mark any existing non-revoked ballot for this persona & election_slug as revoked=true (logical revoke)
- insert new ballot (revoked=false)
- return receipt (sha256 of signature + timestamp)
Audit endpoint returns full history including revoked flags.
*/
app.post('/elections/:slug/vote', [
  body('plaintext').isString().notEmpty(),
  body('signature').isString().notEmpty(),
  body('publicKey').isString().notEmpty()
], async (req,res)=>{
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { slug } = req.params;
  const { plaintext, signature, publicKey } = req.body;
  try {
    // Verify signature using provided publicKey (spki DER base64)
    const spkiDer = Buffer.from(publicKey, 'base64');
    let pubkeyObj;
    try {
      pubkeyObj = crypto.createPublicKey({ key: spkiDer, format: 'der', type: 'spki' });
    } catch(e) {
      return res.status(400).json({ error: 'invalid_public_key' });
    }
    const sigBuf = Buffer.from(signature, 'base64');
    const valid = crypto.verify('sha256', Buffer.from(plaintext, 'utf8'), pubkeyObj, sigBuf);
    if(!valid) return res.status(400).json({ error: 'invalid_signature' });

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // revoke previous non-revoked ballots for this persona & slug
      await client.query('UPDATE ballots SET revoked = true WHERE election_slug = $1 AND persona_id = $2 AND revoked = false', [slug, req.persona_id]);
      // insert new ballot (store plaintext in ciphertext field here for demo; real system would store encrypted ciphertext)
      const ins = await client.query('INSERT INTO ballots (election_slug, persona_id, ciphertext, public_key, proof, revoked) VALUES ($1,$2,$3,$4,$5,false) RETURNING id, submitted_at', [slug, req.persona_id, plaintext, publicKey, signature]);
      await client.query('COMMIT');
      const id = ins.rows[0].id;
      const ts = ins.rows[0].submitted_at.toISOString();
      const receipt = crypto.createHash('sha256').update(signature + '|' + ts).digest('hex');
      res.json({ ok:true, id, receipt, ts });
    } catch(e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  } catch(e){
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

// Audit endpoint returns full history for an election (including revoked entries)
app.get('/elections/:slug/audit', async (req,res)=>{
  const { slug } = req.params;
  try {
    const r = await pool.query('SELECT id, election_slug, persona_id, ciphertext, public_key, proof, revoked, submitted_at FROM ballots WHERE election_slug=$1 ORDER BY submitted_at ASC', [slug]);
    res.json({ ballots: r.rows.map(r=>({ id: r.id, election_slug: r.election_slug, persona_id: r.persona_id, plaintext: r.ciphertext, public_key: r.public_key, signature: r.proof, revoked: r.revoked, ts: r.submitted_at })) });
  } catch(e){
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

// Admin: upload Helios ciphertexts JSON (multipart/form-data)
app.post('/admin/e2e/upload', upload.single('file'), async (req,res)=>{
  try {
    if(!req.file) return res.status(400).json({ error: 'no_file' });
    const content = fs.readFileSync(req.file.path, 'utf8');
    // Expect array of ciphertext objects - store each as a ballot entry (revoked=false)
    const arr = JSON.parse(content);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for(const item of arr){
        // item should include ciphertext, public_key, proof (Helios format may vary)
        await client.query('INSERT INTO ballots (election_slug, persona_id, ciphertext, public_key, proof, revoked) VALUES ($1,$2,$3,$4,$5,false)', [item.election || 'helios', null, JSON.stringify(item), item.public_key || null, item.proof || null]);
      }
      await client.query('COMMIT');
      return res.json({ ok:true, imported: arr.length });
    } catch(e){
      await client.query('ROLLBACK');
      console.error(e);
      return res.status(500).json({ error: 'internal' });
    } finally {
      client.release();
      fs.unlinkSync(req.file.path);
    }
  } catch(e){
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

// Endpoint for client-side Helios-produced ciphertexts (alternative to adapter)
// Accepts a JSON body representing a single ciphertext object produced by Helios client
app.post('/elections/:slug/e2e_submit', async (req,res)=>{
  try {
    const { ciphertext, public_key, proof, voter_marker } = req.body;
    if(!ciphertext) return res.status(400).json({ error: 'ciphertext_required' });
    // Store as ballot record; persona_id may be null if Helios client uses anonymous buckets
    const ins = await pool.query('INSERT INTO ballots (election_slug, persona_id, ciphertext, public_key, proof, revoked) VALUES ($1,$2,$3,$4,$5,false) RETURNING id', [req.params.slug, null, JSON.stringify(ciphertext), public_key || null, JSON.stringify(proof) || null]);
    res.json({ ok:true, id: ins.rows[0].id });
  } catch(e){
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

// Endpoint to export "bulletin board" JSON for auditors
app.get('/elections/:slug/e2e_publish', async (req,res)=>{
  try {
    const r = await pool.query('SELECT id, ciphertext, public_key, proof, revoked, submitted_at FROM ballots WHERE election_slug=$1 ORDER BY submitted_at ASC', [req.params.slug]);
    const out = r.rows.map(r=>({ id: r.id, ciphertext: r.ciphertext, public_key: r.public_key, proof: r.proof, revoked: r.revoked, ts: r.submitted_at }));
    res.json({ bulletin: out });
  } catch(e){
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

app.listen(PORT, ()=> console.log('Server listening on', PORT));