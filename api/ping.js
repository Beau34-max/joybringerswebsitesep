const SUPABASE_URL = 'https://roofompdejyndlpqfrjl.supabase.co';

export default async function handler(req, res) {
  const key = process.env.SUPABASE_SERVICE_KEY || '';
  await fetch(`${SUPABASE_URL}/rest/v1/admin_users?select=id&limit=1`, {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
  });
  res.status(200).json({ ok: true, ts: new Date().toISOString() });
}
