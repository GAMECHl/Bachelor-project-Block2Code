import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createClient } from '@supabase/supabase-js';

const app  = express();
const PORT = process.env.PORT || 3001;
const SUPABASE_URL      = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
const JWT_SECRET        = process.env.JWT_SECRET;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !JWT_SECRET) {
  console.error('Missing required env variables. Check block2code-backend/.env');
  process.exit(1);
}
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
app.use(cors({ origin: '*' }));
app.use(express.json());
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token  = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.player = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

app.post('/api/auth/register', async (req, res) => {
  const { name, password } = req.body || {};
  const n = String(name || '').trim();
  if (!n || n.length < 2 || n.length > 20)
    return res.status(400).json({ error: 'invalid_name' });
  if (!password || password.length < 2 || password.length > 20)
    return res.status(400).json({ error: 'invalid_password' });
  const { data: existing } = await supabase
    .from('players')
    .select('name')
    .eq('name', n)
    .maybeSingle();

  if (existing) return res.status(409).json({ error: 'name_taken' });
  const passHash = await bcrypt.hash(password, 10);
  const { error } = await supabase
    .from('players')
    .insert({ name: n, pass_hash: passHash });
  if (error) return res.status(500).json({ error: 'db_error' });
  const token = jwt.sign({ name: n }, JWT_SECRET, { expiresIn: '90d' });
  return res.json({ token, player: { name: n } });
});

app.post('/api/auth/login', async (req, res) => {
  const { name, password } = req.body || {};
  const n = String(name || '').trim();
  if (!n || !password) return res.status(400).json({ error: 'invalid_input' });

  const { data: row } = await supabase
    .from('players')
    .select('name, pass_hash')
    .eq('name', n)
    .maybeSingle();

  if (!row) return res.status(401).json({ error: 'invalid' });
  const ok = await bcrypt.compare(password, row.pass_hash);
  if (!ok) return res.status(401).json({ error: 'invalid' });
  const token = jwt.sign({ name: n }, JWT_SECRET, { expiresIn: '90d' });
  return res.json({ token, player: { name: n } });
});

app.get('/api/scores', async (_req, res) => {
  const { data, error } = await supabase
    .from('scores')
    .select('*')
    .order('score', { ascending: false });

  if (error) return res.status(500).json({ error: 'db_error' });
  return res.json(data.map(rowToEntry));
});

app.post('/api/scores', auth, async (req, res) => {
  const { levelId, score, blocks, steps, time } = req.body || {};
  const playerName = req.player.name;
  if (levelId == null || score == null)
    return res.status(400).json({ error: 'missing_fields' });
  const levelIdStr = String(levelId);
  const { data: existing } = await supabase
    .from('scores')
    .select('*')
    .eq('player_name', playerName)
    .eq('level_id', levelIdStr)
    .maybeSingle();
  if (existing && Number(score) <= Number(existing.score)) {
    return res.json(rowToEntry(existing));
  }

  if (existing) {
    await supabase.from('scores')
      .delete()
      .eq('player_name', playerName)
      .eq('level_id', levelIdStr);
  }

  const entry = {
    id:          `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    player_name: playerName,
    level_id:    levelIdStr,
    score:       Number(score),
    blocks:      Number(blocks || 0),
    steps:       Number(steps  || 0),
    time:        Number(time   || 0),
    date:        new Date().toLocaleDateString('uk-UA'),
  };

  const { error } = await supabase.from('scores').insert(entry);
  if (error) return res.status(500).json({ error: 'db_error' });

  return res.json(rowToEntry(entry));
});

function rowToEntry(row) {
  return {
    id:         row.id,
    playerName: row.player_name,
    levelId:    String(row.level_id),
    score:      Number(row.score),
    blocks:     Number(row.blocks  || 0),
    steps:      Number(row.steps   || 0),
    time:       Number(row.time    || 0),
    date:       row.date || '',
  };
}
app.get("/.well-known/appspecific/com.chrome.devtools.json", (_req, res) => res.json({}));
app.listen(PORT, () => {
  console.log(`block2code backend running on http://localhost:${PORT}`);
});
