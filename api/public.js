import { createSupabaseAdmin } from '../server/supabaseAdmin.js';
import { projectPublicState } from '../server/publicProjection.js';

function respond(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.status(status).json(body);
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return respond(res, 405, { error: 'Método não permitido.' });
  }
  let client;
  try {
    client = createSupabaseAdmin();
  } catch (error) {
    return respond(res, 503, { error: error.message });
  }
  try {
    const { data, error } = await client
      .from('interclasse_state')
      .select('teams, results')
      .eq('id', 1)
      .single();
    if (error) throw error;
    return respond(res, 200, { data: projectPublicState(data) });
  } catch {
    return respond(res, 500, { error: 'Não foi possível carregar os jogos públicos.' });
  }
}
