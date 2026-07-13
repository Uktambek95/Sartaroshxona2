import supabase from './db-client.js';

// Comma-separated list of allowed origins, e.g. "https://sartaroshxona2.vercel.app".
// When unset, cross-origin requests are not granted CORS access (same-origin only).
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

function applyCors(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
}

// Mutating requests require a shared admin token. Fails closed when unconfigured.
function isAuthorized(req) {
  const expected = process.env.ADMIN_API_TOKEN;
  if (!expected) return false;
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  return token.length > 0 && token === expected;
}

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function parseMaterial(body) {
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const unit = typeof body.unit === 'string' ? body.unit.trim() : '';
  if (!name) errors.push('name is required');
  if (!category) errors.push('category is required');

  const min_price = toNumber(body.min_price);
  const max_price = toNumber(body.max_price);
  const avg_price = toNumber(body.avg_price);
  for (const [key, val] of [['min_price', min_price], ['max_price', max_price], ['avg_price', avg_price]]) {
    if (body[key] !== undefined && (val === null || val < 0)) errors.push(`${key} must be a non-negative number`);
  }

  return {
    errors,
    value: {
      category,
      name,
      unit,
      min_price,
      max_price,
      avg_price,
      recommendation: typeof body.recommendation === 'string' ? body.recommendation : '',
      alternative: typeof body.alternative === 'string' ? body.alternative : '',
      icon: typeof body.icon === 'string' ? body.icon : '',
    },
  };
}

export default async function handler(req, res) {
  applyCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const isMutation = req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE';
  if (isMutation && !isAuthorized(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    if (req.method === 'GET') {
      const { category } = req.query;
      let query = supabase.from('materials').select('*').order('category', { ascending: true }).order('id', { ascending: true });
      if (category && category !== 'all') {
        query = query.eq('category', String(category));
      }
      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { errors, value } = parseMaterial(req.body || {});
      if (errors.length) return res.status(400).json({ error: 'Invalid input', details: errors });
      const { data, error } = await supabase
        .from('materials')
        .insert(value)
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const id = toNumber((req.body || {}).id);
      if (id === null) return res.status(400).json({ error: 'Invalid input', details: ['id is required'] });
      const { errors, value } = parseMaterial(req.body || {});
      if (errors.length) return res.status(400).json({ error: 'Invalid input', details: errors });
      const { data, error } = await supabase
        .from('materials')
        .update(value)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const id = toNumber((req.body || {}).id);
      if (id === null) return res.status(400).json({ error: 'Invalid input', details: ['id is required'] });
      const { error } = await supabase
        .from('materials')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
