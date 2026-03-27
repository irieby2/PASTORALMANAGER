// src/notionApi.js
// Toutes les fonctions pour lire et écrire dans Notion

// ── IDs de vos bases Notion existantes ──────────────────────────
export const DB = {
  membres:      'b80b5796-374d-4b3a-8380-e8d234d5e5a0',
  visites:      '7afe8094-d3a2-42b8-a4c3-40da9b828182',
  predications: '1a5b6dac-440c-4e82-abe0-4576813f3666',
  finances:     'a31d9895-a968-494f-958f-d1e20a444112',
  // Les bases suivantes seront créées dans Notion si elles n'existent pas encore.
  // Ajoutez leurs IDs ici après création dans Notion.
  actes:        '',  // À remplir après création
  rencontres:   '',  // À remplir après création
  formations:   '',  // À remplir après création
  cellules:     '',  // À remplir après création
  activites:    '',  // À remplir après création
  objectifs:    '',  // À remplir après création
  counselings:  '',  // À remplir après création
};

// ── Appel au proxy Vercel ────────────────────────────────────────
async function notionCall(action, params = {}, body = null) {
  const query = new URLSearchParams({ action, ...params }).toString();
  const res = await fetch(`/api/notion?${query}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Erreur API Notion');
  }
  return res.json();
}

// ── LECTURE : extraire propriétés d'une page Notion ─────────────
function extractProp(prop) {
  if (!prop) return null;
  switch (prop.type) {
    case 'title':       return prop.title?.map(t => t.plain_text).join('') || '';
    case 'rich_text':   return prop.rich_text?.map(t => t.plain_text).join('') || '';
    case 'number':      return prop.number ?? null;
    case 'select':      return prop.select?.name || '';
    case 'multi_select':return prop.multi_select?.map(s => s.name) || [];
    case 'date':        return prop.date?.start || '';
    case 'checkbox':    return prop.checkbox || false;
    case 'phone_number':return prop.phone_number || '';
    case 'email':       return prop.email || '';
    case 'url':         return prop.url || '';
    case 'status':      return prop.status?.name || '';
    case 'auto_increment_id': return prop.unique_id?.number || null;
    case 'created_time':return prop.created_time || '';
    case 'last_edited_time': return prop.last_edited_time || '';
    default:            return null;
  }
}

// ── ÉCRITURE : construire propriétés pour Notion ─────────────────
function buildProps(schema, data) {
  const props = {};
  for (const [key, type] of Object.entries(schema)) {
    const val = data[key];
    if (val === undefined || val === null) continue;
    switch (type) {
      case 'title':
        props[key] = { title: [{ text: { content: String(val) } }] };
        break;
      case 'rich_text':
        props[key] = { rich_text: [{ text: { content: String(val) } }] };
        break;
      case 'number':
        props[key] = { number: Number(val) || 0 };
        break;
      case 'select':
        props[key] = val ? { select: { name: String(val) } } : { select: null };
        break;
      case 'multi_select':
        props[key] = { multi_select: (Array.isArray(val) ? val : [val]).filter(Boolean).map(n => ({ name: n })) };
        break;
      case 'date':
        props[key] = val ? { date: { start: val } } : { date: null };
        break;
      case 'checkbox':
        props[key] = { checkbox: Boolean(val) };
        break;
      case 'phone_number':
        props[key] = { phone_number: String(val) };
        break;
      case 'status':
        props[key] = { status: { name: String(val) } };
        break;
    }
  }
  return props;
}

// ════════════════════════════════════════════════════════════════
// MEMBRES
// ════════════════════════════════════════════════════════════════
const MEMBRE_SCHEMA = {
  'Nom complet': 'title',
  'Téléphone': 'phone_number',
  'Sexe': 'select',
  'Situation matrimoniale': 'select',
  'Quartier': 'rich_text',
  'Statut membre': 'select',
  "Date d'intégration": 'date',
  'Mouvement': 'multi_select',
  'Dépôt de foi': 'checkbox',
  'Baptisé(e)': 'checkbox',
  'Notes pastorales': 'rich_text',
};

function parseMembre(page) {
  const p = page.properties;
  return {
    _id: page.id,
    nom: extractProp(p['Nom complet']),
    tel: extractProp(p['Téléphone']),
    sexe: extractProp(p['Sexe']),
    situation: extractProp(p['Situation matrimoniale']),
    quartier: extractProp(p['Quartier']),
    statut: extractProp(p['Statut membre']),
    integration: extractProp(p["Date d'intégration"]),
    mouvement: (extractProp(p['Mouvement']) || []).join(', '),
    depotFoi: extractProp(p['Dépôt de foi']),
    baptise: extractProp(p['Baptisé(e)']),
    notes: extractProp(p['Notes pastorales']),
  };
}

export async function fetchMembres() {
  if (!DB.membres) return [];
  const data = await notionCall('query', { database_id: DB.membres });
  return (data.results || []).map(parseMembre);
}

export async function createMembre(m) {
  const props = buildProps(MEMBRE_SCHEMA, {
    'Nom complet': m.nom,
    'Téléphone': m.tel,
    'Sexe': m.sexe,
    'Situation matrimoniale': m.situation,
    'Quartier': m.quartier,
    'Statut membre': m.statut,
    "Date d'intégration": m.integration,
    'Mouvement': m.mouvement ? [m.mouvement] : [],
    'Dépôt de foi': m.depotFoi,
    'Baptisé(e)': m.baptise,
    'Notes pastorales': m.notes,
  });
  return notionCall('create', {}, { parent: { database_id: DB.membres }, properties: props });
}

export async function updateMembre(notionId, m) {
  const props = buildProps(MEMBRE_SCHEMA, {
    'Nom complet': m.nom,
    'Téléphone': m.tel,
    'Sexe': m.sexe,
    'Situation matrimoniale': m.situation,
    'Quartier': m.quartier,
    'Statut membre': m.statut,
    "Date d'intégration": m.integration,
    'Mouvement': m.mouvement ? [m.mouvement] : [],
    'Dépôt de foi': m.depotFoi,
    'Baptisé(e)': m.baptise,
    'Notes pastorales': m.notes,
  });
  return notionCall('update', { page_id: notionId }, { properties: props });
}

export async function deletePage(notionId) {
  return notionCall('delete', { page_id: notionId });
}

// ════════════════════════════════════════════════════════════════
// FINANCES
// ════════════════════════════════════════════════════════════════
const FINANCE_SCHEMA = {
  'Libellé': 'title',
  'Type': 'select',
  'Catégorie': 'select',
  'Montant (FCFA)': 'number',
  'Date': 'date',
  'Trimestre': 'select',
  'Mode de paiement': 'select',
  'Statut': 'select',
  'Responsable': 'rich_text',
  'Reçu émis': 'checkbox',
  'Notes': 'rich_text',
};

function parseFinance(page) {
  const p = page.properties;
  return {
    _id: page.id,
    libelle: extractProp(p['Libellé']),
    type: extractProp(p['Type']),
    categorie: extractProp(p['Catégorie']),
    montant: extractProp(p['Montant (FCFA)']) || 0,
    date: extractProp(p['Date']),
    trimestre: extractProp(p['Trimestre']),
    mode: extractProp(p['Mode de paiement']),
    statut: extractProp(p['Statut']),
    responsable: extractProp(p['Responsable']),
    notes: extractProp(p['Notes']),
  };
}

export async function fetchFinances() {
  if (!DB.finances) return [];
  const data = await notionCall('query', { database_id: DB.finances });
  return (data.results || []).map(parseFinance);
}

export async function createFinance(f) {
  const props = buildProps(FINANCE_SCHEMA, {
    'Libellé': f.libelle,
    'Type': f.type,
    'Catégorie': f.categorie,
    'Montant (FCFA)': Number(f.montant) || 0,
    'Date': f.date,
    'Trimestre': f.trimestre,
    'Mode de paiement': f.mode,
    'Statut': f.statut,
    'Responsable': f.responsable,
    'Notes': f.notes,
  });
  return notionCall('create', {}, { parent: { database_id: DB.finances }, properties: props });
}

export async function updateFinance(notionId, f) {
  const props = buildProps(FINANCE_SCHEMA, {
    'Libellé': f.libelle,
    'Type': f.type,
    'Catégorie': f.categorie,
    'Montant (FCFA)': Number(f.montant) || 0,
    'Date': f.date,
    'Trimestre': f.trimestre,
    'Mode de paiement': f.mode,
    'Statut': f.statut,
    'Notes': f.notes,
  });
  return notionCall('update', { page_id: notionId }, { properties: props });
}

// ════════════════════════════════════════════════════════════════
// PRÉDICATIONS
// ════════════════════════════════════════════════════════════════
const PRED_SCHEMA = {
  'Titre de la prédication': 'title',
  'Date': 'date',
  'Type de culte': 'select',
  'Textes bibliques': 'rich_text',
  'Thème': 'rich_text',
  'Proposition homilétique': 'rich_text',
  'Orateur': 'rich_text',
  'Série': 'rich_text',
  'Effectif présent': 'number',
  'Durée (min)': 'number',
  'Statut': 'select',
  'Plan en 3 points': 'checkbox',
  'Résumé': 'rich_text',
};

function parsePredication(page) {
  const p = page.properties;
  return {
    _id: page.id,
    titre: extractProp(p['Titre de la prédication']),
    date: extractProp(p['Date']),
    typeculte: extractProp(p['Type de culte']),
    texte: extractProp(p['Textes bibliques']),
    theme: extractProp(p['Thème']),
    proposition: extractProp(p['Proposition homilétique']),
    orateur: extractProp(p['Orateur']),
    serie: extractProp(p['Série']),
    effectif: extractProp(p['Effectif présent']),
    duree: extractProp(p['Durée (min)']),
    statut: extractProp(p['Statut']),
    resume: extractProp(p['Résumé']),
  };
}

export async function fetchPredications() {
  if (!DB.predications) return [];
  const data = await notionCall('query', { database_id: DB.predications });
  return (data.results || []).map(parsePredication);
}

export async function createPredication(p) {
  const props = buildProps(PRED_SCHEMA, {
    'Titre de la prédication': p.titre,
    'Date': p.date,
    'Type de culte': p.typeculte,
    'Textes bibliques': p.texte,
    'Thème': p.theme,
    'Proposition homilétique': p.proposition,
    'Orateur': p.orateur,
    'Série': p.serie,
    'Effectif présent': Number(p.effectif) || null,
    'Durée (min)': Number(p.duree) || null,
    'Statut': p.statut,
    'Plan en 3 points': p.plan3pts || false,
    'Résumé': p.resume,
  });
  return notionCall('create', {}, { parent: { database_id: DB.predications }, properties: props });
}

// ════════════════════════════════════════════════════════════════
// VISITES PASTORALES
// ════════════════════════════════════════════════════════════════
const VISITE_SCHEMA = {
  'Objet de la visite': 'title',
  'Membre visité': 'rich_text',
  'Date de visite': 'date',
  'Type de visite': 'select',
  'Motif': 'multi_select',
  'Lieu': 'rich_text',
  'Durée (min)': 'number',
  'Prière effectuée': 'checkbox',
  'Statut': 'select',
  'Compte rendu': 'rich_text',
  'Actions de suivi': 'rich_text',
  'Prochain contact': 'date',
};

function parseVisite(page) {
  const p = page.properties;
  return {
    _id: page.id,
    objet: extractProp(p['Objet de la visite']),
    membre: extractProp(p['Membre visité']),
    date: extractProp(p['Date de visite']),
    type: extractProp(p['Type de visite']),
    motif: (extractProp(p['Motif']) || []).join(', '),
    lieu: extractProp(p['Lieu']),
    duree: extractProp(p['Durée (min)']),
    prier: extractProp(p['Prière effectuée']),
    statut: extractProp(p['Statut']),
    compte_rendu: extractProp(p['Compte rendu']),
    actions: extractProp(p['Actions de suivi']),
    prochain: extractProp(p['Prochain contact']),
  };
}

export async function fetchVisites() {
  if (!DB.visites) return [];
  const data = await notionCall('query', { database_id: DB.visites });
  return (data.results || []).map(parseVisite);
}

export async function createVisite(v) {
  const props = buildProps(VISITE_SCHEMA, {
    'Objet de la visite': v.objet || `Visite — ${v.membre}`,
    'Membre visité': v.membre,
    'Date de visite': v.date,
    'Type de visite': v.type,
    'Motif': v.motif ? [v.motif] : [],
    'Lieu': v.lieu,
    'Durée (min)': Number(v.duree) || null,
    'Prière effectuée': v.prier || false,
    'Statut': v.statut,
    'Compte rendu': v.compte_rendu,
    'Actions de suivi': v.actions,
    'Prochain contact': v.prochain || null,
  });
  return notionCall('create', {}, { parent: { database_id: DB.visites }, properties: props });
}

export async function updateVisite(notionId, v) {
  const props = buildProps(VISITE_SCHEMA, {
    'Objet de la visite': v.objet || `Visite — ${v.membre}`,
    'Membre visité': v.membre,
    'Date de visite': v.date,
    'Type de visite': v.type,
    'Statut': v.statut,
    'Lieu': v.lieu,
    'Compte rendu': v.compte_rendu,
    'Actions de suivi': v.actions,
  });
  return notionCall('update', { page_id: notionId }, { properties: props });
}

// ── Test de connexion ────────────────────────────────────────────
export async function testConnection() {
  try {
    const data = await notionCall('me');
    return { ok: true, name: data.name || 'Connecté' };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}
