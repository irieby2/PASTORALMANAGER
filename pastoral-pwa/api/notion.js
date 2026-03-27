// api/notion.js — Proxy Vercel → API Notion
// Toutes les requêtes passent ici pour protéger votre token

const NOTION_VERSION = '2022-06-28';
const BASE = 'https://api.notion.com/v1';

function notionHeaders(token) {
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    'Notion-Version': NOTION_VERSION,
  };
}

export default async function handler(req, res) {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  res.setHeader('Access-Control-Allow-Origin', '*');

  const token = process.env.NOTION_TOKEN;
  if (!token) {
    return res.status(500).json({ error: 'NOTION_TOKEN non configuré sur Vercel.' });
  }

  const { action, database_id, page_id } = req.query;

  try {
    let url, method, body;

    switch (action) {

      // ── Lister les pages d'une base ────────────────────────
      case 'query':
        url = `${BASE}/databases/${database_id}/query`;
        method = 'POST';
        body = JSON.stringify({
          page_size: 100,
          sorts: [{ timestamp: 'created_time', direction: 'descending' }],
          ...(req.body || {})
        });
        break;

      // ── Créer une page ──────────────────────────────────────
      case 'create':
        url = `${BASE}/pages`;
        method = 'POST';
        body = JSON.stringify(req.body);
        break;

      // ── Mettre à jour une page ──────────────────────────────
      case 'update':
        url = `${BASE}/pages/${page_id}`;
        method = 'PATCH';
        body = JSON.stringify(req.body);
        break;

      // ── Archiver (supprimer) une page ───────────────────────
      case 'delete':
        url = `${BASE}/pages/${page_id}`;
        method = 'PATCH';
        body = JSON.stringify({ archived: true });
        break;

      // ── Récupérer une page ──────────────────────────────────
      case 'get':
        url = `${BASE}/pages/${page_id}`;
        method = 'GET';
        break;

      // ── Info utilisateur (test de connexion) ─────────────────
      case 'me':
        url = `${BASE}/users/me`;
        method = 'GET';
        break;

      default:
        return res.status(400).json({ error: `Action inconnue : ${action}` });
    }

    const response = await fetch(url, {
      method,
      headers: notionHeaders(token),
      ...(body ? { body } : {})
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || 'Erreur Notion',
        code: data.code,
        details: data
      });
    }

    return res.status(200).json(data);

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
