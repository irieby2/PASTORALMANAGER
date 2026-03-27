import { useState, useEffect, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════
// STORAGE HELPERS
// ═══════════════════════════════════════════════════════════════
const useStore = (key, init) => {
  const [data, setData] = useState(() => {
    try {
      const s = window.storage_data?.[key];
      return s ? JSON.parse(s) : init;
    } catch { return init; }
  });
  const save = useCallback((v) => {
    const val = typeof v === "function" ? v(data) : v;
    setData(val);
    if (!window.storage_data) window.storage_data = {};
    window.storage_data[key] = JSON.stringify(val);
  }, [key, data]);
  return [data, save];
};

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fmt = (n) => Number(n || 0).toLocaleString("fr-FR");
const today = () => new Date().toISOString().split("T")[0];

// ═══════════════════════════════════════════════════════════════
// SEED DATA
// ═══════════════════════════════════════════════════════════════
const SEED = {
  membres: [
    { id: uid(), nom: "KOUASSI Yao Théodore", tel: "+225 07 12 34 56 78", sexe: "Homme", situation: "Marié(e)", quartier: "Niangon-Attié", statut: "Membre actif", integration: "2022-03-15", mouvement: "ME-AEECI", depotFoi: true, baptise: true, notes: "Responsable de cellule quartier Nord." },
    { id: uid(), nom: "BAMBA Aminata Grâce", tel: "+225 05 98 76 54 32", sexe: "Femme", situation: "Célibataire", quartier: "Niangon Sud", statut: "Nouveau converti", integration: "2026-01-08", mouvement: "J-AEECI", depotFoi: true, baptise: false, notes: "Convertie jan. 2026. À accompagner pour le baptême." },
    { id: uid(), nom: "DIALLO Mamadou Sékou", tel: "+225 01 23 45 67 89", sexe: "Homme", situation: "Marié(e)", quartier: "Yopougon Selmer", statut: "Ancien/Diacre/Diaconesse", integration: "2019-06-01", mouvement: "CFL-AEECI", depotFoi: true, baptise: true, notes: "Ancien. Très engagé." },
  ],
  finances: [
    { id: uid(), libelle: "Dîme dim. 22 mars 2026", type: "Recette", categorie: "Dîmes", montant: 66300, date: "2026-03-22", trimestre: "T1 - Jan/Mars", mode: "Espèces", statut: "Payé" },
    { id: uid(), libelle: "Offrande dim. 22 mars 2026", type: "Recette", categorie: "Offrandes", montant: 55650, date: "2026-03-22", trimestre: "T1 - Jan/Mars", mode: "Espèces", statut: "Payé" },
    { id: uid(), libelle: "Soutien pasteur jan.", type: "Dépense", categorie: "Charges Pasteur", montant: 180000, date: "2026-01-25", trimestre: "T1 - Jan/Mars", mode: "Espèces", statut: "Payé" },
    { id: uid(), libelle: "CIE Église mars", type: "Dépense", categorie: "Charges Église", montant: 5000, date: "2026-03-01", trimestre: "T1 - Jan/Mars", mode: "Espèces", statut: "Payé" },
  ],
  predications: [
    { id: uid(), titre: "Dieu honore ceux qui le servent fidèlement", date: "2026-03-22", texte: "Hébreux 6:10", theme: "La fidélité récompensée", proposition: "Dieu n'oublie jamais le service fidèle", orateur: "Pasteur Marcel IRIÉ BI DOHOU", typeculte: "Culte dominical", effectif: 78, duree: 45, statut: "Prêchée", serie: "La vie engagée #5" },
    { id: uid(), titre: "Les noces de Cana — Sagesse pour un mariage réussi", date: "2026-02-01", texte: "Jean 2:1-11", theme: "Mariage chrétien", proposition: "Le Christ présent transforme l'ordinaire en extraordinaire", orateur: "Pasteur Marcel IRIÉ BI DOHOU", typeculte: "Culte dominical", effectif: 92, duree: 50, statut: "Prêchée", serie: "Vie de famille" },
  ],
  visites: [
    { id: uid(), objet: "Encouragement et suivi spirituel", membre: "KOUASSI Yao Théodore", date: "2026-03-20", type: "Visite à domicile", motif: "Encouragement", lieu: "Domicile — Niangon-Attié", duree: 60, prier: true, statut: "Effectuée", compte_rendu: "Visite de suivi. Pression professionnelle. Prière effectuée.", actions: "Rappeler dans 2 semaines.", prochain: "2026-04-03" },
    { id: uid(), objet: "Préparation baptême", membre: "BAMBA Aminata Grâce", date: "2026-03-24", type: "Visite à domicile", motif: "Suivi spirituel", lieu: "Domicile — Niangon Sud", duree: 45, prier: true, statut: "Effectuée", compte_rendu: "Belle progression spirituelle.", actions: "Inscrire cours de base.", prochain: "2026-04-10" },
  ],
  activites: [
    { id: uid(), titre: "Culte des Prémices 2026", type: "Culte spécial", date: "2026-01-11", statut: "Réalisé", responsable: "Pasteur Marcel", participants: 95, budget: 50000, notes: "" },
    { id: uid(), titre: "Congrès National Électifs", type: "Congrès", date: "2026-01-28", statut: "Réalisé", responsable: "Délégation AEECI", participants: 200, budget: 0, notes: "Participation de l'église." },
    { id: uid(), titre: "Lancement Moisson 2026", type: "Évangélisation", date: "2026-02-15", statut: "Réalisé", responsable: "Département Mission", participants: 80, budget: 30000, notes: "" },
    { id: uid(), titre: "Formation Anciens/Diacres/Diaconesses", type: "Formation", date: "2026-03-15", statut: "En cours", responsable: "Pasteur Marcel", participants: 12, budget: 15000, notes: "Calendrier 12 semaines." },
    { id: uid(), titre: "Journée de la Moisson", type: "Évangélisation", date: "2026-05-24", statut: "Planifié", responsable: "Département Mission", participants: 0, budget: 500000, notes: "Objectif 2 000 000 FCFA." },
  ],
  counselings: [
    { id: uid(), membre: "KOUASSI Yao Théodore", date: "2026-03-10", type: "Pastoral", objet: "Difficultés professionnelles", statut: "Suivi en cours", confidentialite: true, notes: "Situation tendue au travail. Soutien spirituel apporté." },
  ],
  actes: [
    { id: uid(), type: "Baptême", date: "2026-03-15", beneficiaire: "BAMBA Aminata Grâce", conjoint: "", temoin1: "KOUASSI Yao Théodore", temoin2: "", lieu: "AEECI Niangon-Attié", officiant: "Pasteur Marcel IRIÉ BI DOHOU", numeroRegistre: "BAP-2026-001", notes: "Baptême par immersion. Candidat formé au cours de base.", statut: "Réalisé", documents: false },
    { id: uid(), type: "Mariage", date: "2026-02-14", beneficiaire: "DIALLO Mamadou Sékou", conjoint: "DIALLO Fatoumata Binta", temoin1: "KOUASSI Yao Théodore", temoin2: "N'GUESSAN Adjoua Marie", lieu: "AEECI Niangon-Attié", officiant: "Pasteur Marcel IRIÉ BI DOHOU", numeroRegistre: "MAR-2026-001", notes: "Mariage religieux. Couple suivi en counseling prénuptial (3 séances).", statut: "Réalisé", documents: true },
    { id: uid(), type: "Dédicace d'enfant", date: "2026-01-11", beneficiaire: "Enfant KOUASSI Emmanuel", conjoint: "Parents : KOUASSI Yao Théodore & Épouse", temoin1: "", temoin2: "", lieu: "AEECI Niangon-Attié", officiant: "Pasteur Marcel IRIÉ BI DOHOU", numeroRegistre: "DED-2026-001", notes: "Dédicace lors du Culte des Prémices 2026.", statut: "Réalisé", documents: true },
  ],
  rencontres: [
    { id: uid(), titre: "Culte du soir — Mercredi 19 mars 2026", type: "Culte du soir", date: "2026-03-19", heure: "18:30", lieu: "AEECI Niangon-Attié", responsable: "Pasteur Marcel IRIÉ BI DOHOU", effectif: 42, theme: "La prière qui déplace les montagnes", texte: "Matthieu 17:20", statut: "Réalisé", recurrence: "Hebdomadaire", notes: "Bonne participation. Temps de prière collectif de 30 min.", ordre_du_jour: "", decisions: "" },
    { id: uid(), titre: "Semaine d'Accentuation Spirituelle — Mars 2026", type: "Semaine d'accentuation", date: "2026-03-23", heure: "18:00", lieu: "AEECI Niangon-Attié", responsable: "Pasteur Marcel IRIÉ BI DOHOU", effectif: 65, theme: "Retour au Seigneur", texte: "Osée 6:1-3", statut: "En cours", recurrence: "Ponctuel", notes: "Prédicateur invité : Pasteur KONE Serge.", ordre_du_jour: "", decisions: "" },
    { id: uid(), titre: "Veillée de Prière — 28 février 2026", type: "Veillée de prière", date: "2026-02-28", heure: "22:00", lieu: "AEECI Niangon-Attié", responsable: "Département Prière", effectif: 55, theme: "Intercession nationale", texte: "1 Timothée 2:1-4", statut: "Réalisé", recurrence: "Mensuel", notes: "Durée : 4h. Sujets : pays, église, familles.", ordre_du_jour: "", decisions: "" },
    { id: uid(), titre: "Cellule de Prière — Quartier Niangon Nord", type: "Cellule de prière", date: "2026-03-17", heure: "19:00", lieu: "Domicile KOUASSI Yao Théodore", responsable: "KOUASSI Yao Théodore", effectif: 12, theme: "Prière pour les familles", texte: "", statut: "Réalisé", recurrence: "Hebdomadaire", notes: "3 cellules actives dans l'église.", ordre_du_jour: "", decisions: "" },
    { id: uid(), titre: "Réunion Conseil Local — Mars 2026", type: "Conseil local", date: "2026-03-28", heure: "17:00", lieu: "Bureau pastoral AEECI Niangon-Attié", responsable: "Pasteur Marcel IRIÉ BI DOHOU", effectif: 8, theme: "Bilan T1 et planification T2", texte: "", statut: "Planifié", recurrence: "Mensuel", notes: "", ordre_du_jour: "1. Bilan T1 finances\n2. Avancement 13 objectifs\n3. Planification T2\n4. Divers", decisions: "" },
    { id: uid(), titre: "Réunion Conseil Régional — Janvier 2026", type: "Conseil régional", date: "2026-01-15", heure: "09:00", lieu: "AEECI Yopougon SIDECI", responsable: "Président Conseil Régional", effectif: 25, theme: "Bilan 2025 et perspectives 2026", texte: "", statut: "Réalisé", recurrence: "Mensuel", notes: "Délégués Niangon-Attié : Pasteur Marcel + 1 Ancien.", ordre_du_jour: "", decisions: "Budget régional adopté. Prochaine réunion : 15 fév." },
    { id: uid(), titre: "Pastorale Nationale — Daoukro 2026", type: "Pastorale nationale", date: "2026-01-22", heure: "08:00", lieu: "AEECI Daoukro", responsable: "Conseil National AEECI", effectif: 200, theme: "Pasteurs : gardez le troupeau", texte: "1 Pierre 5:1-4", statut: "Réalisé", recurrence: "Annuel", notes: "Participation de Pasteur Marcel. Thème très enrichissant.", ordre_du_jour: "", decisions: "" },
    { id: uid(), titre: "Assemblée Générale Nationale — Jan 2026", type: "Assemblée Générale", date: "2026-01-07", heure: "08:00", lieu: "Siège AEECI Nationale", responsable: "Conseil National AEECI", effectif: 350, theme: "Bilan annuel 2025 et vision 2026", texte: "", statut: "Réalisé", recurrence: "Annuel", notes: "AG ordinaire. Adoption du budget national 2026.", ordre_du_jour: "", decisions: "Budget 280M adopté. Plan évangélisation nationale validé." },
    { id: uid(), titre: "Séminaire Couples Chrétiens — Fév 2026", type: "Séminaire", date: "2026-02-07", heure: "09:00", lieu: "AEECI Niangon-Attié", responsable: "Pasteur Marcel IRIÉ BI DOHOU", effectif: 28, theme: "Bâtir un foyer selon Dieu", texte: "Éphésiens 5:22-33", statut: "Réalisé", recurrence: "Ponctuel", notes: "14 couples présents. Très bon retour.", ordre_du_jour: "", decisions: "" },
  ],
  formations: [
    { id: uid(), titre: "Cours de Base — Promotion 2026", type: "Cours de Base", dateDebut: "2026-01-15", dateFin: "2026-04-15", responsable: "Pasteur Marcel IRIÉ BI DOHOU", lieu: "AEECI Niangon-Attié", statut: "En cours", description: "Formation fondamentale pour nouveaux convertis (12 semaines).", nbInscrits: 8, nbPresentsMoyen: 6, modules: "1. La Nouvelle Naissance\n2. La Prière\n3. La Bible\n4. La Dîme & Offrandes\n5. Le Baptême\n6. La Sainte Cène\n7. L'Église locale\n8. L'Évangélisation\n9. La Vie en famille\n10. Les Dons spirituels\n11. L'Autorité & soumission\n12. La Vision de l'AEECI", notes: "Ouverture officielle le 15 jan. 2026." },
    { id: uid(), titre: "Formation Anciens, Diacres & Diaconesses — 2026", type: "Formation de responsables", dateDebut: "2026-03-15", dateFin: "2026-06-14", responsable: "Pasteur Marcel IRIÉ BI DOHOU", lieu: "AEECI Niangon-Attié", statut: "En cours", description: "Formation des responsables selon les statuts AEECI (RI art. 51). Calendrier 12 semaines.", nbInscrits: 12, nbPresentsMoyen: 10, modules: "1. La vocation du responsable\n2. Le statut de l'AEECI\n3. Le RI de l'AEECI\n4. La doctrine AEECI\n5. Administration locale\n6. Gestion financière\n7. Encadrement des membres\n8. La prière pastorale\n9. Résolution de conflits\n10. Évangélisation & mission\n11. Communication & leadership\n12. Examen de validation", notes: "Lancée le 15 mars 2026. Diplômation prévue en juin." },
    { id: uid(), titre: "Séminaire Couples Chrétiens", type: "Séminaire", dateDebut: "2026-02-07", dateFin: "2026-02-07", responsable: "Pasteur Marcel IRIÉ BI DOHOU", lieu: "AEECI Niangon-Attié", statut: "Terminé", description: "Bâtir un foyer selon Dieu — Éph. 5:22-33", nbInscrits: 14, nbPresentsMoyen: 14, modules: "1. Fondements du mariage chrétien\n2. La communication dans le couple\n3. La sexualité selon Dieu\n4. Finances et couple\n5. L'éducation des enfants", notes: "14 couples présents. Très bon retour." },
  ],
  candidatsFormation: [
    { id: uid(), nom: "BAMBA Aminata Grâce", formation: "Cours de Base — Promotion 2026", dateInscription: "2026-01-10", statut: "En cours", presence: 75, moduleActuel: "Module 5 — Le Baptême", notes: "Très assidue. Baptême prévu en avril.", evaluation: "" },
    { id: uid(), nom: "KOUASSI Yao Théodore", formation: "Formation Anciens, Diacres & Diaconesses — 2026", dateInscription: "2026-03-10", statut: "En cours", presence: 90, moduleActuel: "Module 3 — RI de l'AEECI", notes: "Très engagé. Candidat sérieux pour le diaconat.", evaluation: "" },
    { id: uid(), nom: "DIALLO Mamadou Sékou", formation: "Formation Anciens, Diacres & Diaconesses — 2026", dateInscription: "2026-03-10", statut: "En cours", presence: 85, moduleActuel: "Module 3 — RI de l'AEECI", notes: "Déjà Ancien en exercice. Mise à niveau.", evaluation: "Bien" },
  ],
  cellules: [
    { id: uid(), nom: "Cellule Niangon Nord", quartier: "Niangon-Attié Nord", responsable: "KOUASSI Yao Théodore", tel: "+225 07 12 34 56 78", jourReunion: "Mardi", heure: "19:00", lieu: "Domicile KOUASSI", nbMembres: 12, statut: "Active", dateCreation: "2023-06-01", objectifMembres: 15, notes: "Cellule la plus active de l'église. Bon suivi." },
    { id: uid(), nom: "Cellule Niangon Sud", quartier: "Niangon Sud", responsable: "N'GUESSAN Adjoua Marie", tel: "+225 05 11 22 33 44", jourReunion: "Jeudi", heure: "18:30", lieu: "Domicile N'GUESSAN", nbMembres: 9, statut: "Active", dateCreation: "2024-01-10", objectifMembres: 15, notes: "Progression régulière." },
    { id: uid(), nom: "Cellule Selmer", quartier: "Yopougon Selmer", responsable: "DIALLO Mamadou Sékou", tel: "+225 01 23 45 67 89", jourReunion: "Vendredi", heure: "19:00", lieu: "Domicile DIALLO", nbMembres: 7, statut: "Active", dateCreation: "2025-03-05", objectifMembres: 12, notes: "Nouvelle cellule. En phase de consolidation." },
    { id: uid(), nom: "Cellule Eben-Ézer", quartier: "Yopougon Koweit", responsable: "À désigner", tel: "", jourReunion: "Mercredi", heure: "19:00", lieu: "À définir", nbMembres: 0, statut: "En création", dateCreation: "2026-03-01", objectifMembres: 10, notes: "Implantation en cours dans le quartier Koweit." },
  ],
  reunionsCellules: [
    { id: uid(), cellule: "Cellule Niangon Nord", date: "2026-03-17", theme: "Prière pour les familles", texte: "Matthieu 18:19-20", effectif: 10, offrande: 3500, statut: "Réalisé", decisions: "Prochaine rencontre : 24 mars. Préparation visite pastorale.", notes: "Bonne atmosphère. 2 nouveaux contacts." },
    { id: uid(), cellule: "Cellule Niangon Sud", date: "2026-03-19", theme: "La foi qui agit", texte: "Jacques 2:14-26", effectif: 8, offrande: 2000, statut: "Réalisé", decisions: "Inviter un voisin la prochaine fois.", notes: "" },
    { id: uid(), cellule: "Cellule Selmer", date: "2026-03-20", theme: "Le baptême du Saint-Esprit", texte: "Actes 2:1-4", effectif: 6, offrande: 1500, statut: "Réalisé", decisions: "", notes: "1 nouveau membre ce soir." },
  ],
  objectifs: [
    { id: uid(), numero: 1, domaine: "Évangélisation", objectif: "50 convertis intégrés", avancement: 30, t1: "🟡", t2: "", t3: "", t4: "" },
    { id: uid(), numero: 2, domaine: "Encadrement", objectif: "Nouveaux affermis en cours de base", avancement: 40, t1: "🟡", t2: "", t3: "", t4: "" },
    { id: uid(), numero: 3, domaine: "Formation", objectif: "Tous niveaux formés", avancement: 80, t1: "🟢", t2: "", t3: "", t4: "" },
    { id: uid(), numero: 4, domaine: "Éveil spirituel", objectif: "Jeûnes + veillées réalisés", avancement: 90, t1: "🟢", t2: "", t3: "", t4: "" },
    { id: uid(), numero: 5, domaine: "Finances", objectif: "Budget 13 687 120 FCFA réalisé", avancement: 62, t1: "🟡", t2: "", t3: "", t4: "" },
    { id: uid(), numero: 6, domaine: "Administration", objectif: "Rapports trimestriels produits", avancement: 60, t1: "🟡", t2: "", t3: "", t4: "" },
    { id: uid(), numero: 7, domaine: "Projets/Travaux", objectif: "Presbytère + bureau construits", avancement: 0, t1: "🔴", t2: "", t3: "", t4: "" },
    { id: uid(), numero: 8, domaine: "Communication", objectif: "DECOM créé + responsable", avancement: 30, t1: "🟡", t2: "", t3: "", t4: "" },
  ],
};

// ═══════════════════════════════════════════════════════════════
// GLOBAL STYLES
// ═══════════════════════════════════════════════════════════════
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Nunito:wght@300;400;600;700;800&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');

:root {
  --g: #1A7A1A; --gl: #ADF2AB; --gd: #0c3a0c; --gm: #2a9d2a;
  --gold: #C9A84C; --goldd: #8a6e2a; --goldl: #F0D080;
  --bg: #070e07; --bg2: #0d160d; --bg3: #111f11;
  --card: #0f1c0f; --cardh: #152215;
  --bdr: #1c331c; --bdr2: #244024;
  --tx: #e2f0e2; --txm: #7aaa7a; --txd: #4a6a4a;
  --red: #e05252; --orange: #d4843a; --blue: #4a9fd4;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { height: 100%; overflow: hidden; }

.app {
  display: flex; height: 100vh; overflow: hidden;
  background: var(--bg);
  font-family: 'Nunito', sans-serif;
  color: var(--tx);
}

/* ── SIDEBAR ── */
.sidebar {
  width: 220px; flex-shrink: 0;
  background: var(--bg2);
  border-right: 1px solid var(--bdr);
  display: flex; flex-direction: column;
  overflow: hidden;
}

.sidebar-logo {
  padding: 18px 16px 14px;
  border-bottom: 1px solid var(--bdr);
}

.logo-shield {
  display: flex; align-items: center; gap: 10px;
}

.shield-icon {
  width: 32px; height: 36px;
  background: linear-gradient(160deg, var(--gl), var(--g));
  clip-path: polygon(0 0, 100% 0, 100% 70%, 50% 100%, 0 70%);
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; color: #fff; font-weight: 900; flex-shrink: 0;
}

.logo-text h2 {
  font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700;
  color: var(--gl); letter-spacing: 1px; line-height: 1.2;
}

.logo-text p {
  font-size: 9px; color: var(--txm); margin-top: 1px; letter-spacing: 0.5px;
}

.sidebar-nav {
  flex: 1; overflow-y: auto; padding: 10px 0;
  scrollbar-width: none;
}

.nav-section { margin-bottom: 4px; }

.nav-section-label {
  font-size: 9px; font-weight: 800; color: var(--txd);
  text-transform: uppercase; letter-spacing: 1.5px;
  padding: 8px 16px 4px;
}

.nav-item {
  display: flex; align-items: center; gap: 9px;
  padding: 8px 16px; cursor: pointer;
  font-size: 12px; font-weight: 600; color: var(--txm);
  border-left: 2px solid transparent;
  transition: all 0.15s; border-radius: 0 6px 6px 0; margin-right: 8px;
}

.nav-item:hover { color: var(--tx); background: rgba(26,122,26,0.08); }

.nav-item.active {
  color: var(--gl); background: rgba(26,122,26,0.15);
  border-left-color: var(--g);
}

.nav-item .icon { font-size: 15px; flex-shrink: 0; }

.sidebar-bottom {
  padding: 12px 16px;
  border-top: 1px solid var(--bdr);
  font-size: 10px; color: var(--txd); line-height: 1.5;
}

/* ── MAIN ── */
.main {
  flex: 1; display: flex; flex-direction: column; overflow: hidden;
}

.topbar {
  height: 52px; flex-shrink: 0;
  background: var(--bg2); border-bottom: 1px solid var(--bdr);
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 24px;
}

.topbar-title {
  font-family: 'Cinzel', serif; font-size: 15px; font-weight: 600;
  color: var(--gl);
}

.topbar-right { display: flex; align-items: center; gap: 12px; }

.topbar-date {
  font-size: 11px; color: var(--txm);
  background: rgba(26,122,26,0.1); border: 1px solid var(--bdr);
  padding: 4px 10px; border-radius: 20px;
}

.content {
  flex: 1; overflow-y: auto; padding: 20px 24px;
  scrollbar-width: thin; scrollbar-color: var(--bdr) transparent;
}

/* ── CARDS & GRID ── */
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 14px; margin-bottom: 20px;
}

.stat-card {
  background: var(--card); border: 1px solid var(--bdr);
  border-radius: 12px; padding: 16px;
  position: relative; overflow: hidden;
  transition: all 0.2s; cursor: default;
}

.stat-card::before {
  content: ''; position: absolute;
  top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, var(--g), var(--gl));
}

.stat-card:hover {
  border-color: var(--gm); transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26,122,26,0.12);
}

.stat-icon { font-size: 22px; margin-bottom: 8px; }
.stat-val {
  font-family: 'Cinzel', serif; font-size: 22px; font-weight: 700;
  color: var(--gl); line-height: 1; margin-bottom: 3px;
}
.stat-lbl { font-size: 10px; color: var(--txm); font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; }
.stat-sub { font-size: 10px; color: var(--txd); margin-top: 2px; font-style: italic; }

.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.grid3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }

.card {
  background: var(--card); border: 1px solid var(--bdr);
  border-radius: 12px; overflow: hidden; margin-bottom: 16px;
}

.card-head {
  padding: 12px 16px; border-bottom: 1px solid var(--bdr);
  display: flex; align-items: center; justify-content: space-between;
  background: linear-gradient(90deg, rgba(26,122,26,0.08), transparent);
}

.card-title {
  font-family: 'Cinzel', serif; font-size: 12px; font-weight: 600;
  color: var(--gl); display: flex; align-items: center; gap: 7px;
}

.card-body { padding: 14px 16px; }

/* ── BUTTONS ── */
.btn {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 7px 14px; border-radius: 7px; border: none;
  cursor: pointer; font-family: 'Nunito', sans-serif;
  font-size: 12px; font-weight: 700; transition: all 0.15s;
}
.btn-primary {
  background: linear-gradient(135deg, var(--g), var(--gm));
  color: #fff;
  box-shadow: 0 2px 8px rgba(26,122,26,0.3);
}
.btn-primary:hover {
  box-shadow: 0 4px 14px rgba(26,122,26,0.45); transform: translateY(-1px);
}
.btn-ghost {
  background: rgba(173,242,171,0.08); color: var(--gl);
  border: 1px solid var(--bdr);
}
.btn-ghost:hover { background: rgba(173,242,171,0.16); border-color: var(--g); }
.btn-danger { background: rgba(224,82,82,0.15); color: var(--red); border: 1px solid rgba(224,82,82,0.3); }
.btn-danger:hover { background: rgba(224,82,82,0.25); }
.btn-gold { background: linear-gradient(135deg, var(--goldd), var(--gold)); color: #1a0f00; }
.btn-gold:hover { box-shadow: 0 4px 14px rgba(201,168,76,0.4); transform: translateY(-1px); }
.btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none !important; }

/* ── FORMS ── */
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
.form-full { grid-column: 1 / -1; }
.form-group { display: flex; flex-direction: column; gap: 4px; }
.form-label { font-size: 10px; font-weight: 800; color: var(--txm); text-transform: uppercase; letter-spacing: 0.8px; }
.form-input, .form-select, .form-textarea {
  background: rgba(0,0,0,0.3); border: 1px solid var(--bdr);
  border-radius: 7px; padding: 7px 10px; color: var(--tx);
  font-family: 'Nunito', sans-serif; font-size: 12px;
  transition: border-color 0.15s; width: 100%;
}
.form-input:focus, .form-select:focus, .form-textarea:focus {
  outline: none; border-color: var(--g); box-shadow: 0 0 0 3px rgba(26,122,26,0.12);
}
.form-select option { background: #111f11; }
.form-textarea { resize: vertical; min-height: 68px; }

/* ── TABLE ── */
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 12px; }
thead tr { background: rgba(26,122,26,0.1); }
th { padding: 8px 12px; text-align: left; font-size: 10px; font-weight: 800; color: var(--txm); text-transform: uppercase; letter-spacing: 0.8px; border-bottom: 1px solid var(--bdr); white-space: nowrap; }
td { padding: 9px 12px; border-bottom: 1px solid rgba(255,255,255,0.03); color: var(--tx); }
tbody tr:hover { background: rgba(26,122,26,0.05); }
tbody tr:last-child td { border-bottom: none; }

/* ── BADGES ── */
.badge {
  display: inline-flex; align-items: center; padding: 2px 8px;
  border-radius: 10px; font-size: 10px; font-weight: 700;
}
.badge-green { background: rgba(26,122,26,0.2); color: var(--gl); border: 1px solid rgba(26,122,26,0.3); }
.badge-gold { background: rgba(201,168,76,0.2); color: var(--goldl); border: 1px solid rgba(201,168,76,0.3); }
.badge-red { background: rgba(224,82,82,0.2); color: #ff9090; border: 1px solid rgba(224,82,82,0.3); }
.badge-blue { background: rgba(74,159,212,0.2); color: #90ccff; border: 1px solid rgba(74,159,212,0.3); }
.badge-gray { background: rgba(255,255,255,0.05); color: var(--txm); border: 1px solid var(--bdr); }

/* ── MODAL ── */
.modal-bg {
  position: fixed; inset: 0; background: rgba(0,0,0,0.7);
  display: flex; align-items: center; justify-content: center;
  z-index: 100; backdrop-filter: blur(4px);
  animation: fadeIn 0.15s ease;
}
.modal {
  background: var(--bg3); border: 1px solid var(--bdr2);
  border-radius: 14px; width: 92%; max-width: 540px;
  max-height: 88vh; overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0,0,0,0.6);
  animation: slideUp 0.2s ease;
}
.modal-head {
  padding: 16px 20px; border-bottom: 1px solid var(--bdr);
  display: flex; align-items: center; justify-content: space-between;
  position: sticky; top: 0; background: var(--bg3); z-index: 1;
}
.modal-title {
  font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600; color: var(--gl);
}
.modal-body { padding: 16px 20px; }
.modal-close {
  width: 28px; height: 28px; border-radius: 7px; border: 1px solid var(--bdr);
  background: transparent; color: var(--txm); cursor: pointer; font-size: 16px;
  display: flex; align-items: center; justify-content: center;
  transition: all 0.15s;
}
.modal-close:hover { background: rgba(255,255,255,0.08); color: var(--tx); }

/* ── PROGRESS ── */
.progress { height: 5px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden; }
.progress-fill { height: 100%; border-radius: 3px; transition: width 0.6s ease; }
.pg-green { background: linear-gradient(90deg, var(--g), var(--gl)); }
.pg-gold { background: linear-gradient(90deg, var(--goldd), var(--gold)); }
.pg-red { background: linear-gradient(90deg, #a02020, var(--red)); }

/* ── MISC ── */
.section-title {
  font-family: 'Cinzel', serif; font-size: 16px; font-weight: 600; color: var(--gl);
  margin-bottom: 18px; display: flex; align-items: center; gap: 10px;
}
.section-title::after {
  content: ''; flex: 1; height: 1px;
  background: linear-gradient(90deg, var(--bdr), transparent);
}

.empty { text-align: center; padding: 32px 16px; color: var(--txd); font-size: 13px; }
.empty-icon { font-size: 32px; margin-bottom: 8px; }

.list-item {
  padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.03);
  display: flex; align-items: flex-start; gap: 10px;
}
.list-item:last-child { border-bottom: none; }
.li-icon {
  width: 30px; height: 30px; border-radius: 7px;
  background: rgba(26,122,26,0.12); border: 1px solid var(--bdr);
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; flex-shrink: 0;
}
.li-content { flex: 1; min-width: 0; }
.li-title { font-weight: 700; font-size: 12px; color: var(--tx); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.li-sub { font-size: 11px; color: var(--txm); margin-top: 1px; }

.divider { border: none; border-top: 1px solid var(--bdr); margin: 14px 0; }

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideUp { from { transform: translateY(12px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

.toast {
  position: fixed; bottom: 20px; right: 20px; z-index: 200;
  background: linear-gradient(135deg, var(--g), var(--gm));
  color: #fff; padding: 11px 18px; border-radius: 9px; font-size: 13px; font-weight: 700;
  box-shadow: 0 6px 20px rgba(26,122,26,0.5);
  animation: slideUp 0.25s ease, fadeOut 0.3s ease 2.5s forwards;
}
@keyframes fadeOut { to { opacity: 0; } }

.tab-bar {
  display: flex; gap: 4px;
  background: rgba(0,0,0,0.2); padding: 4px; border-radius: 10px;
  margin-bottom: 16px; border: 1px solid var(--bdr);
  width: fit-content;
}
.tab {
  padding: 6px 14px; border-radius: 7px; border: none;
  background: transparent; color: var(--txm);
  font-family: 'Nunito', sans-serif; font-size: 12px; font-weight: 700;
  cursor: pointer; transition: all 0.15s;
}
.tab:hover { color: var(--tx); background: rgba(255,255,255,0.05); }
.tab.active {
  background: linear-gradient(135deg, var(--g), var(--gm));
  color: #fff; box-shadow: 0 2px 8px rgba(26,122,26,0.3);
}

.chart-bar-row {
  display: flex; align-items: center; gap: 10px; margin-bottom: 8px;
}
.chart-bar-label { font-size: 11px; color: var(--txm); width: 80px; flex-shrink: 0; text-align: right; }
.chart-bar-track { flex: 1; height: 18px; background: rgba(255,255,255,0.04); border-radius: 4px; overflow: hidden; }
.chart-bar-fill { height: 100%; border-radius: 4px; display: flex; align-items: center; padding-left: 6px; font-size: 10px; font-weight: 700; color: #fff; transition: width 0.8s ease; }
.chart-bar-val { font-size: 11px; color: var(--txm); width: 80px; flex-shrink: 0; font-weight: 700; }
`;

// ═══════════════════════════════════════════════════════════════
// HELPERS UI
// ═══════════════════════════════════════════════════════════════
const Badge = ({ v, type }) => {
  const m = {
    "Réalisé": "badge-green", "Effectuée": "badge-green", "Prêchée": "badge-green",
    "Payé": "badge-green", "Recette": "badge-green", "Membre actif": "badge-green",
    "En cours": "badge-gold", "Planifié": "badge-blue", "Suivi en cours": "badge-gold",
    "Nouveau converti": "badge-gold", "Dépense": "badge-red", "Annulée": "badge-red",
    "Ancien/Diacre/Diaconesse": "badge-blue", "Responsable de mouvement": "badge-blue",
    "Absent": "badge-red",
  };
  return <span className={`badge ${m[v] || "badge-gray"}`}>{v}</span>;
};

const Modal = ({ title, onClose, children }) => (
  <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
    <div className="modal">
      <div className="modal-head">
        <span className="modal-title">{title}</span>
        <button className="modal-close" onClick={onClose}>×</button>
      </div>
      <div className="modal-body">{children}</div>
    </div>
  </div>
);

const ProgressBar = ({ val, max, color = "green" }) => {
  const pct = Math.min(100, Math.round((val / max) * 100));
  return (
    <div className="progress">
      <div className={`progress-fill pg-${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════
const Dashboard = ({ membres, finances, predications, visites, activites, objectifs, actes, rencontres, formations, cellules }) => {
  const totalR = finances.filter(f => f.type === "Recette").reduce((s, f) => s + Number(f.montant), 0);
  const totalD = finances.filter(f => f.type === "Dépense").reduce((s, f) => s + Number(f.montant), 0);
  const solde = totalR - totalD;
  const membresActifs = membres.filter(m => m.statut === "Membre actif").length;
  const activitesRealisees = activites.filter(a => a.statut === "Réalisé").length;
  const visitesQ3 = visites.filter(v => v.statut === "Effectuée").length;
  const actesAnnee = actes.filter(a => a.date?.startsWith("2026")).length;
  const rencontresRealisees = rencontres.filter(r => r.statut === "Réalisé").length;
  const cellulesActives = cellules.filter(c => c.statut === "Active").length;
  const candidatsEnCours = formations ? formations.filter(f => f.statut === "En cours").length : 0;
  const budgetT1 = 2607000;

  const recMois = [
    { label: "Janvier", val: 460175 },
    { label: "Février", val: 599325 },
    { label: "Mars", val: 561125 },
  ];
  const maxR = Math.max(...recMois.map(r => r.val));

  const prochaines = activites
    .filter(a => a.statut === "Planifié" && a.date >= today())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  const visRecentes = visites.slice(-3).reverse();

  return (
    <div>
      <div className="section-title">🏠 Vue d'ensemble — AEECI Niangon-Attié 2026</div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-val">{membres.length}</div>
          <div className="stat-lbl">Membres enregistrés</div>
          <div className="stat-sub">{membresActifs} actifs</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📖</div>
          <div className="stat-val">{predications.length}</div>
          <div className="stat-lbl">Prédications T1</div>
          <div className="stat-sub">Jan → Mars 2026</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏠</div>
          <div className="stat-val">{visitesQ3}</div>
          <div className="stat-lbl">Visites effectuées</div>
          <div className="stat-sub">Ce trimestre</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📜</div>
          <div className="stat-val">{actesAnnee}</div>
          <div className="stat-lbl">Actes pastoraux</div>
          <div className="stat-sub">{actes.filter(a=>a.type==="Baptême").length} baptêmes · {actes.filter(a=>a.type==="Mariage").length} mariages</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🤝</div>
          <div className="stat-val">{rencontresRealisees}</div>
          <div className="stat-lbl">Rencontres tenues</div>
          <div className="stat-sub">{rencontres.filter(r=>r.type==="Conseil local").length} conseils · {rencontres.filter(r=>r.type==="Veillée de prière").length} veillées</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎓</div>
          <div className="stat-val">{candidatsEnCours}</div>
          <div className="stat-lbl">Formations actives</div>
          <div className="stat-sub">{formations ? formations.filter(f=>f.statut==="En cours").length : 0} cours en cours</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏘️</div>
          <div className="stat-val">{cellulesActives}</div>
          <div className="stat-lbl">Cellules actives</div>
          <div className="stat-sub">{cellules.reduce((s,c)=>s+Number(c.nbMembres),0)} membres en cellules</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-val">{activitesRealisees}/{activites.length}</div>
          <div className="stat-lbl">Activités T1</div>
          <div className="stat-sub">{Math.round((activitesRealisees / activites.length) * 100)}% réalisées</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-val" style={{ fontSize: 16 }}>{fmt(Math.round(totalR / 1000))}K</div>
          <div className="stat-lbl">Recettes FCFA</div>
          <div className="stat-sub" style={{ color: solde >= 0 ? "#7aaa7a" : "#e05252" }}>
            Solde: {solde >= 0 ? "+" : ""}{fmt(solde)} FCFA
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-val">{Math.round((totalR / budgetT1) * 100)}%</div>
          <div className="stat-lbl">Budget T1</div>
          <div className="stat-sub">{fmt(budgetT1)} prévu</div>
        </div>
      </div>

      <div className="grid2">
        <div className="card">
          <div className="card-head">
            <span className="card-title">📊 Recettes par mois (T1)</span>
          </div>
          <div className="card-body">
            {recMois.map(r => (
              <div key={r.label} className="chart-bar-row">
                <span className="chart-bar-label">{r.label}</span>
                <div className="chart-bar-track">
                  <div className="chart-bar-fill pg-green" style={{ width: `${Math.round((r.val / maxR) * 100)}%` }} />
                </div>
                <span className="chart-bar-val">{fmt(Math.round(r.val / 1000))}K</span>
              </div>
            ))}
            <hr className="divider" />
            <div className="chart-bar-row">
              <span className="chart-bar-label" style={{ fontWeight: 800, color: "var(--tx)" }}>TOTAL</span>
              <div className="chart-bar-track">
                <div className="chart-bar-fill pg-gold" style={{ width: `${Math.round((totalR / budgetT1) * 100)}%` }} />
              </div>
              <span className="chart-bar-val" style={{ color: "var(--goldl)" }}>{fmt(Math.round(totalR / 1000))}K</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <span className="card-title">🎯 13 Objectifs — T1</span>
          </div>
          <div className="card-body">
            {objectifs.slice(0, 6).map(o => (
              <div key={o.id} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3, fontSize: 11 }}>
                  <span>{o.t1} {o.domaine}</span>
                  <span style={{ color: "var(--txm)" }}>{o.avancement}%</span>
                </div>
                <ProgressBar val={o.avancement} max={100} color={o.avancement >= 80 ? "green" : o.avancement >= 50 ? "gold" : "red"} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid2">
        <div className="card">
          <div className="card-head">
            <span className="card-title">📅 Prochaines activités</span>
          </div>
          <div className="card-body">
            {prochaines.length === 0 ? <div className="empty"><div className="empty-icon">📭</div>Aucune activité planifiée</div> :
              prochaines.map(a => (
                <div key={a.id} className="list-item">
                  <div className="li-icon">📅</div>
                  <div className="li-content">
                    <div className="li-title">{a.titre}</div>
                    <div className="li-sub">{a.date} · {a.type}</div>
                  </div>
                  <Badge v={a.statut} />
                </div>
              ))
            }
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <span className="card-title">🏠 Visites récentes</span>
          </div>
          <div className="card-body">
            {visRecentes.length === 0 ? <div className="empty"><div className="empty-icon">🏡</div>Aucune visite enregistrée</div> :
              visRecentes.map(v => (
                <div key={v.id} className="list-item">
                  <div className="li-icon">👤</div>
                  <div className="li-content">
                    <div className="li-title">{v.membre}</div>
                    <div className="li-sub">{v.date} · {v.motif}</div>
                  </div>
                  <Badge v={v.statut} />
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// MEMBRES
// ═══════════════════════════════════════════════════════════════
const defaultMembre = () => ({ id: null, nom: "", tel: "", sexe: "Homme", situation: "Célibataire", quartier: "", statut: "Nouveau converti", integration: today(), mouvement: "", depotFoi: false, baptise: false, notes: "" });

const Membres = ({ data, setData, toast }) => {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(defaultMembre());
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Tous");

  const filtered = data.filter(m => {
    const q = search.toLowerCase();
    const match = m.nom.toLowerCase().includes(q) || m.quartier.toLowerCase().includes(q);
    const sf = filter === "Tous" || m.statut === filter;
    return match && sf;
  });

  const save = () => {
    if (!form.nom.trim()) return;
    if (form.id) {
      setData(d => d.map(m => m.id === form.id ? form : m));
      toast("Membre mis à jour ✅");
    } else {
      setData(d => [...d, { ...form, id: uid() }]);
      toast("Membre ajouté ✅");
    }
    setModal(null);
  };

  const del = (id) => {
    if (confirm("Supprimer ce membre ?")) {
      setData(d => d.filter(m => m.id !== id));
      toast("Membre supprimé");
    }
  };

  const STATUTS = ["Tous", "Membre actif", "Nouveau converti", "Membre en formation", "Ancien/Diacre/Diaconesse", "Absent"];

  return (
    <div>
      <div className="section-title">👥 Registre des Membres</div>

      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        <input className="form-input" style={{ width: 220 }} placeholder="🔍 Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="form-select" style={{ width: 200 }} value={filter} onChange={e => setFilter(e.target.value)}>
          {STATUTS.map(s => <option key={s}>{s}</option>)}
        </select>
        <button className="btn btn-primary" onClick={() => { setForm(defaultMembre()); setModal("form"); }}>➕ Nouveau membre</button>
        <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--txm)", alignSelf: "center" }}>{filtered.length} membre(s)</span>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th>Nom complet</th><th>Téléphone</th><th>Quartier</th>
              <th>Mouvement</th><th>Statut</th><th>Intégration</th><th>Baptisé</th><th></th>
            </tr></thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan={8}><div className="empty"><div className="empty-icon">👥</div>Aucun membre trouvé</div></td></tr>}
              {filtered.map(m => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 700 }}>{m.nom}</td>
                  <td style={{ color: "var(--txm)" }}>{m.tel}</td>
                  <td>{m.quartier}</td>
                  <td>{m.mouvement ? <span className="badge badge-blue">{m.mouvement}</span> : "—"}</td>
                  <td><Badge v={m.statut} /></td>
                  <td style={{ color: "var(--txm)" }}>{m.integration}</td>
                  <td>{m.baptise ? "✅" : "⏳"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => { setForm({ ...m }); setModal("form"); }}>✏️</button>
                      <button className="btn btn-danger" style={{ padding: "4px 8px" }} onClick={() => del(m.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal === "form" && (
        <Modal title={form.id ? "Modifier le membre" : "Nouveau membre"} onClose={() => setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Nom complet *</label><input className="form-input" value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} placeholder="NOM Prénom(s)" /></div>
            <div className="form-group"><label className="form-label">Téléphone</label><input className="form-input" value={form.tel} onChange={e => setForm(f => ({ ...f, tel: e.target.value }))} placeholder="+225 07..." /></div>
            <div className="form-group"><label className="form-label">Sexe</label><select className="form-select" value={form.sexe} onChange={e => setForm(f => ({ ...f, sexe: e.target.value }))}><option>Homme</option><option>Femme</option></select></div>
            <div className="form-group"><label className="form-label">Situation</label><select className="form-select" value={form.situation} onChange={e => setForm(f => ({ ...f, situation: e.target.value }))}><option>Célibataire</option><option>Marié(e)</option><option>Veuf/Veuve</option><option>Divorcé(e)</option></select></div>
            <div className="form-group"><label className="form-label">Quartier</label><input className="form-input" value={form.quartier} onChange={e => setForm(f => ({ ...f, quartier: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={form.statut} onChange={e => setForm(f => ({ ...f, statut: e.target.value }))}>{["Nouveau converti","Membre actif","Membre en formation","Ancien/Diacre/Diaconesse","Responsable de mouvement","Absent"].map(s => <option key={s}>{s}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Date d'intégration</label><input type="date" className="form-input" value={form.integration} onChange={e => setForm(f => ({ ...f, integration: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Mouvement</label><select className="form-select" value={form.mouvement} onChange={e => setForm(f => ({ ...f, mouvement: e.target.value }))}><option value="">— Aucun —</option>{["J-AEECI","UF-AEECI","ME-AEECI","CFL-AEECI","EB-AEECI"].map(s => <option key={s}>{s}</option>)}</select></div>
            <div className="form-group form-full"><label className="form-label">Notes pastorales</label><textarea className="form-textarea" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></div>
            <div style={{ display: "flex", gap: 16, padding: "4px 0" }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, cursor: "pointer" }}>
                <input type="checkbox" checked={form.depotFoi} onChange={e => setForm(f => ({ ...f, depotFoi: e.target.checked }))} />
                Dépôt de foi
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, cursor: "pointer" }}>
                <input type="checkbox" checked={form.baptise} onChange={e => setForm(f => ({ ...f, baptise: e.target.checked }))} />
                Baptisé(e)
              </label>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={save}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// FINANCES
// ═══════════════════════════════════════════════════════════════
const defaultFin = () => ({ id: null, libelle: "", type: "Recette", categorie: "Offrandes", montant: "", date: today(), trimestre: "T1 - Jan/Mars", mode: "Espèces", statut: "Payé", notes: "" });

const Finances = ({ data, setData, toast }) => {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(defaultFin());
  const [tab, setTab] = useState("tout");

  const filtered = tab === "tout" ? data : data.filter(f => f.type === (tab === "recettes" ? "Recette" : "Dépense"));
  const totalR = data.filter(f => f.type === "Recette").reduce((s, f) => s + Number(f.montant), 0);
  const totalD = data.filter(f => f.type === "Dépense").reduce((s, f) => s + Number(f.montant), 0);
  const solde = totalR - totalD;

  const save = () => {
    if (!form.libelle.trim() || !form.montant) return;
    if (form.id) {
      setData(d => d.map(f => f.id === form.id ? form : f));
      toast("Transaction mise à jour ✅");
    } else {
      setData(d => [...d, { ...form, id: uid(), montant: Number(form.montant) }]);
      toast("Transaction enregistrée ✅");
    }
    setModal(null);
  };

  const del = (id) => {
    if (confirm("Supprimer cette transaction ?")) {
      setData(d => d.filter(f => f.id !== id));
      toast("Supprimée");
    }
  };

  const catRecettes = ["Dîmes", "Offrandes", "Offrandes spéciales", "Contribution nationale", "Deniers de culte", "Don", "Autres recettes"];
  const catDepenses = ["Charges Pasteur", "Charges Église", "Contribution nationale", "Solidarité régionale", "Frais d'activité", "Construction", "Divers"];

  return (
    <div>
      <div className="section-title">💰 Gestion Financière</div>

      <div className="stats-row" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-val" style={{ color: "var(--gl)", fontSize: 17 }}>{fmt(totalR)}</div>
          <div className="stat-lbl">Total Recettes</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📉</div>
          <div className="stat-val" style={{ color: "var(--red)", fontSize: 17 }}>{fmt(totalD)}</div>
          <div className="stat-lbl">Total Dépenses</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">{solde >= 0 ? "✅" : "⚠️"}</div>
          <div className="stat-val" style={{ color: solde >= 0 ? "var(--gl)" : "var(--red)", fontSize: 17 }}>{solde >= 0 ? "+" : ""}{fmt(solde)}</div>
          <div className="stat-lbl">Solde FCFA</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 14, alignItems: "center" }}>
        <div className="tab-bar">
          {[["tout","Tout"],["recettes","Recettes"],["depenses","Dépenses"]].map(([v,l]) => (
            <button key={v} className={`tab ${tab === v ? "active" : ""}`} onClick={() => setTab(v)}>{l}</button>
          ))}
        </div>
        <button className="btn btn-primary" style={{ marginLeft: "auto" }} onClick={() => { setForm(defaultFin()); setModal("form"); }}>➕ Nouvelle transaction</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Libellé</th><th>Type</th><th>Catégorie</th><th>Montant (FCFA)</th><th>Date</th><th>Trimestre</th><th>Mode</th><th>Statut</th><th></th></tr></thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan={9}><div className="empty"><div className="empty-icon">💸</div>Aucune transaction</div></td></tr>}
              {filtered.map(f => (
                <tr key={f.id}>
                  <td style={{ fontWeight: 700, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.libelle}</td>
                  <td><Badge v={f.type} /></td>
                  <td style={{ color: "var(--txm)", fontSize: 11 }}>{f.categorie}</td>
                  <td style={{ fontFamily: "Cinzel, serif", fontWeight: 700, color: f.type === "Recette" ? "var(--gl)" : "var(--red)" }}>{fmt(f.montant)}</td>
                  <td style={{ color: "var(--txm)" }}>{f.date}</td>
                  <td><span className="badge badge-gray" style={{ fontSize: 10 }}>{f.trimestre}</span></td>
                  <td style={{ color: "var(--txm)", fontSize: 11 }}>{f.mode}</td>
                  <td><Badge v={f.statut} /></td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => { setForm({ ...f }); setModal("form"); }}>✏️</button>
                      <button className="btn btn-danger" style={{ padding: "4px 8px" }} onClick={() => del(f.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal === "form" && (
        <Modal title={form.id ? "Modifier la transaction" : "Nouvelle transaction"} onClose={() => setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Libellé *</label><input className="form-input" value={form.libelle} onChange={e => setForm(f => ({ ...f, libelle: e.target.value }))} placeholder="Ex: Dîmes dim. 29 mars 2026" /></div>
            <div className="form-group"><label className="form-label">Type</label><select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}><option>Recette</option><option>Dépense</option><option>Don</option><option>Transfert</option></select></div>
            <div className="form-group"><label className="form-label">Catégorie</label><select className="form-select" value={form.categorie} onChange={e => setForm(f => ({ ...f, categorie: e.target.value }))}>{[...catRecettes, ...catDepenses].filter((v, i, a) => a.indexOf(v) === i).map(c => <option key={c}>{c}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Montant (FCFA) *</label><input type="number" className="form-input" value={form.montant} onChange={e => setForm(f => ({ ...f, montant: e.target.value }))} placeholder="Ex: 75000" /></div>
            <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Trimestre</label><select className="form-select" value={form.trimestre} onChange={e => setForm(f => ({ ...f, trimestre: e.target.value }))}><option>T1 - Jan/Mars</option><option>T2 - Avr/Juin</option><option>T3 - Juil/Sept</option><option>T4 - Oct/Déc</option></select></div>
            <div className="form-group"><label className="form-label">Mode</label><select className="form-select" value={form.mode} onChange={e => setForm(f => ({ ...f, mode: e.target.value }))}><option>Espèces</option><option>Mobile Money</option><option>Virement</option><option>Chèque</option></select></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={form.statut} onChange={e => setForm(f => ({ ...f, statut: e.target.value }))}><option>Payé</option><option>En attente</option><option>Partiel</option><option>Annulé</option></select></div>
            <div className="form-group form-full"><label className="form-label">Notes</label><input className="form-input" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={save}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// ACTIVITÉS
// ═══════════════════════════════════════════════════════════════
const defaultAct = () => ({ id: null, titre: "", type: "Culte spécial", date: today(), statut: "Planifié", responsable: "", participants: 0, budget: 0, notes: "" });

const Activites = ({ data, setData, toast }) => {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(defaultAct());

  const save = () => {
    if (!form.titre.trim()) return;
    if (form.id) { setData(d => d.map(a => a.id === form.id ? form : a)); toast("Activité mise à jour ✅"); }
    else { setData(d => [...d, { ...form, id: uid() }]); toast("Activité ajoutée ✅"); }
    setModal(null);
  };
  const del = (id) => { if (confirm("Supprimer ?")) { setData(d => d.filter(a => a.id !== id)); toast("Supprimée"); } };

  const TYPES = ["Culte spécial", "Évangélisation", "Formation", "Congrès", "AG", "Retraite spirituelle", "Séminaire", "Action sociale", "Jeûne/Prière", "Autre"];

  return (
    <div>
      <div className="section-title">📅 Activités de l'Église</div>

      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <button className="btn btn-primary" onClick={() => { setForm(defaultAct()); setModal("form"); }}>➕ Nouvelle activité</button>
        <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--txm)", alignSelf: "center" }}>
          {data.filter(a => a.statut === "Réalisé").length} réalisées · {data.filter(a => a.statut === "En cours").length} en cours · {data.filter(a => a.statut === "Planifié").length} planifiées
        </span>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Titre</th><th>Type</th><th>Date</th><th>Responsable</th><th>Participants</th><th>Budget FCFA</th><th>Statut</th><th></th></tr></thead>
            <tbody>
              {data.length === 0 && <tr><td colSpan={8}><div className="empty"><div className="empty-icon">📅</div>Aucune activité</div></td></tr>}
              {data.map(a => (
                <tr key={a.id}>
                  <td style={{ fontWeight: 700 }}>{a.titre}</td>
                  <td><span className="badge badge-blue">{a.type}</span></td>
                  <td style={{ color: "var(--txm)" }}>{a.date}</td>
                  <td style={{ color: "var(--txm)", fontSize: 11 }}>{a.responsable}</td>
                  <td style={{ textAlign: "right" }}>{a.participants > 0 ? a.participants : "—"}</td>
                  <td style={{ textAlign: "right", color: a.budget > 0 ? "var(--goldl)" : "var(--txd)" }}>{a.budget > 0 ? fmt(a.budget) : "—"}</td>
                  <td><Badge v={a.statut} /></td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => { setForm({ ...a }); setModal("form"); }}>✏️</button>
                      <button className="btn btn-danger" style={{ padding: "4px 8px" }} onClick={() => del(a.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal === "form" && (
        <Modal title={form.id ? "Modifier l'activité" : "Nouvelle activité"} onClose={() => setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Titre *</label><input className="form-input" value={form.titre} onChange={e => setForm(f => ({ ...f, titre: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Type</label><select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Responsable</label><input className="form-input" value={form.responsable} onChange={e => setForm(f => ({ ...f, responsable: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={form.statut} onChange={e => setForm(f => ({ ...f, statut: e.target.value }))}><option>Planifié</option><option>En cours</option><option>Réalisé</option><option>Annulé</option></select></div>
            <div className="form-group"><label className="form-label">Participants</label><input type="number" className="form-input" value={form.participants} onChange={e => setForm(f => ({ ...f, participants: Number(e.target.value) }))} /></div>
            <div className="form-group"><label className="form-label">Budget (FCFA)</label><input type="number" className="form-input" value={form.budget} onChange={e => setForm(f => ({ ...f, budget: Number(e.target.value) }))} /></div>
            <div className="form-group form-full"><label className="form-label">Notes</label><textarea className="form-textarea" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={save}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// PRÉDICATIONS
// ═══════════════════════════════════════════════════════════════
const defaultPred = () => ({ id: null, titre: "", date: today(), texte: "", theme: "", proposition: "", orateur: "Pasteur Marcel IRIÉ BI DOHOU", typeculte: "Culte dominical", effectif: "", duree: "", statut: "À préparer", serie: "" });

const Predications = ({ data, setData, toast }) => {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(defaultPred());

  const save = () => {
    if (!form.titre.trim()) return;
    if (form.id) { setData(d => d.map(p => p.id === form.id ? form : p)); toast("Prédication mise à jour ✅"); }
    else { setData(d => [...d, { ...form, id: uid() }]); toast("Prédication enregistrée ✅"); }
    setModal(null);
  };
  const del = (id) => { if (confirm("Supprimer ?")) { setData(d => d.filter(p => p.id !== id)); toast("Supprimée"); } };

  return (
    <div>
      <div className="section-title">📖 Prédications & Homélies</div>

      <div style={{ display: "flex", gap: 8, marginBottom: 14, alignItems: "center" }}>
        <button className="btn btn-primary" onClick={() => { setForm(defaultPred()); setModal("form"); }}>➕ Nouvelle prédication</button>
        <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--txm)" }}>
          {data.filter(p => p.statut === "Prêchée").length} prêchées · {data.filter(p => p.statut === "À préparer").length} à préparer
        </span>
      </div>

      <div className="grid2">
        {data.length === 0 && <div className="card" style={{ gridColumn: "1/-1" }}><div className="card-body"><div className="empty"><div className="empty-icon">📖</div>Aucune prédication enregistrée</div></div></div>}
        {data.map(p => (
          <div key={p.id} className="card">
            <div className="card-head">
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--tx)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.titre}</span>
              <div style={{ display: "flex", gap: 4, flex_shrink: 0 }}>
                <button className="btn btn-ghost" style={{ padding: "3px 7px" }} onClick={() => { setForm({ ...p }); setModal("form"); }}>✏️</button>
                <button className="btn btn-danger" style={{ padding: "3px 7px" }} onClick={() => del(p.id)}>🗑️</button>
              </div>
            </div>
            <div className="card-body">
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                <Badge v={p.statut} />
                <span className="badge badge-gray">{p.date}</span>
                {p.typeculte && <span className="badge badge-blue">{p.typeculte}</span>}
              </div>
              <div style={{ fontSize: 12, color: "var(--txm)", marginBottom: 4 }}>📜 {p.texte || "—"}</div>
              {p.proposition && <div style={{ fontSize: 11, color: "var(--txd)", fontStyle: "italic", marginBottom: 4, borderLeft: "2px solid var(--g)", paddingLeft: 8 }}>{p.proposition}</div>}
              <div style={{ display: "flex", gap: 12, fontSize: 11, color: "var(--txm)", marginTop: 6 }}>
                {p.effectif && <span>👥 {p.effectif} présents</span>}
                {p.duree && <span>⏱️ {p.duree} min</span>}
                {p.orateur && <span>🎤 {p.orateur.split(" ")[0]} {p.orateur.split(" ")[1]}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {modal === "form" && (
        <Modal title={form.id ? "Modifier la prédication" : "Nouvelle prédication"} onClose={() => setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Titre *</label><input className="form-input" value={form.titre} onChange={e => setForm(f => ({ ...f, titre: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Type de culte</label><select className="form-select" value={form.typeculte} onChange={e => setForm(f => ({ ...f, typeculte: e.target.value }))}>{["Culte dominical","Étude biblique","Veillée de prière","Séminaire","Événement spécial","Semaine d'accentuation"].map(t => <option key={t}>{t}</option>)}</select></div>
            <div className="form-group form-full"><label className="form-label">Textes bibliques</label><input className="form-input" value={form.texte} onChange={e => setForm(f => ({ ...f, texte: e.target.value }))} placeholder="Ex: Jean 15:5 / Hébreux 11:1" /></div>
            <div className="form-group form-full"><label className="form-label">Thème</label><input className="form-input" value={form.theme} onChange={e => setForm(f => ({ ...f, theme: e.target.value }))} /></div>
            <div className="form-group form-full"><label className="form-label">Proposition homilétique (IPH)</label><input className="form-input" value={form.proposition} onChange={e => setForm(f => ({ ...f, proposition: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Orateur</label><input className="form-input" value={form.orateur} onChange={e => setForm(f => ({ ...f, orateur: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Série</label><input className="form-input" value={form.serie} onChange={e => setForm(f => ({ ...f, serie: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Effectif présent</label><input type="number" className="form-input" value={form.effectif} onChange={e => setForm(f => ({ ...f, effectif: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Durée (min)</label><input type="number" className="form-input" value={form.duree} onChange={e => setForm(f => ({ ...f, duree: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={form.statut} onChange={e => setForm(f => ({ ...f, statut: e.target.value }))}><option>À préparer</option><option>En préparation</option><option>Prête</option><option>Prêchée</option></select></div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={save}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// VISITES PASTORALES
// ═══════════════════════════════════════════════════════════════
const defaultVisite = () => ({ id: null, objet: "", membre: "", date: today(), type: "Visite à domicile", motif: "Encouragement", lieu: "", duree: 45, prier: true, statut: "Planifiée", compte_rendu: "", actions: "", prochain: "" });

const Visites = ({ data, setData, membres, toast }) => {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(defaultVisite());

  const save = () => {
    if (!form.membre.trim()) return;
    if (form.id) { setData(d => d.map(v => v.id === form.id ? form : v)); toast("Visite mise à jour ✅"); }
    else { setData(d => [...d, { ...form, id: uid() }]); toast("Visite enregistrée ✅"); }
    setModal(null);
  };
  const del = (id) => { if (confirm("Supprimer ?")) { setData(d => d.filter(v => v.id !== id)); toast("Supprimée"); } };

  return (
    <div>
      <div className="section-title">🏠 Visites Pastorales</div>

      <div style={{ display: "flex", gap: 8, marginBottom: 14, alignItems: "center" }}>
        <button className="btn btn-primary" onClick={() => { setForm(defaultVisite()); setModal("form"); }}>➕ Nouvelle visite</button>
        <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--txm)" }}>
          {data.filter(v => v.statut === "Effectuée").length} effectuées · {data.filter(v => v.prochain && v.prochain >= today()).length} à relancer
        </span>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Objet</th><th>Membre</th><th>Date</th><th>Type</th><th>Motif</th><th>Durée</th><th>Prière</th><th>Statut</th><th>Prochain contact</th><th></th></tr></thead>
            <tbody>
              {data.length === 0 && <tr><td colSpan={10}><div className="empty"><div className="empty-icon">🏡</div>Aucune visite enregistrée</div></td></tr>}
              {data.map(v => (
                <tr key={v.id}>
                  <td style={{ fontWeight: 700, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.objet || v.membre}</td>
                  <td>{v.membre}</td>
                  <td style={{ color: "var(--txm)" }}>{v.date}</td>
                  <td style={{ fontSize: 11 }}>{v.type}</td>
                  <td><span className="badge badge-gray" style={{ fontSize: 10 }}>{v.motif}</span></td>
                  <td style={{ color: "var(--txm)" }}>{v.duree ? `${v.duree}min` : "—"}</td>
                  <td>{v.prier ? "🙏" : "—"}</td>
                  <td><Badge v={v.statut} /></td>
                  <td style={{ color: v.prochain && v.prochain <= today() ? "var(--orange)" : "var(--txm)", fontSize: 11 }}>{v.prochain || "—"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => { setForm({ ...v }); setModal("form"); }}>✏️</button>
                      <button className="btn btn-danger" style={{ padding: "4px 8px" }} onClick={() => del(v.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal === "form" && (
        <Modal title={form.id ? "Modifier la visite" : "Nouvelle visite pastorale"} onClose={() => setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Membre visité *</label>
              <input className="form-input" list="membres-list" value={form.membre} onChange={e => setForm(f => ({ ...f, membre: e.target.value }))} placeholder="Nom du membre" />
              <datalist id="membres-list">{membres.map(m => <option key={m.id} value={m.nom} />)}</datalist>
            </div>
            <div className="form-group form-full"><label className="form-label">Objet de la visite</label><input className="form-input" value={form.objet} onChange={e => setForm(f => ({ ...f, objet: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Type de visite</label><select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>{["Visite à domicile","Visite à l'hôpital","Visite de deuil","Visite de counseling","Visite d'encouragement"].map(t => <option key={t}>{t}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Motif</label><select className="form-select" value={form.motif} onChange={e => setForm(f => ({ ...f, motif: e.target.value }))}>{["Maladie","Deuil","Problème conjugal","Problème familial","Encouragement","Suivi spirituel","Discipline"].map(t => <option key={t}>{t}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Lieu</label><input className="form-input" value={form.lieu} onChange={e => setForm(f => ({ ...f, lieu: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Durée (min)</label><input type="number" className="form-input" value={form.duree} onChange={e => setForm(f => ({ ...f, duree: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={form.statut} onChange={e => setForm(f => ({ ...f, statut: e.target.value }))}><option>Planifiée</option><option>Effectuée</option><option>Annulée</option><option>À reprogrammer</option></select></div>
            <div className="form-group"><label className="form-label">Prochain contact</label><input type="date" className="form-input" value={form.prochain} onChange={e => setForm(f => ({ ...f, prochain: e.target.value }))} /></div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
              <input type="checkbox" id="prier" checked={form.prier} onChange={e => setForm(f => ({ ...f, prier: e.target.checked }))} />
              <label htmlFor="prier">Prière effectuée</label>
            </div>
            <div className="form-group form-full"><label className="form-label">Compte rendu</label><textarea className="form-textarea" value={form.compte_rendu} onChange={e => setForm(f => ({ ...f, compte_rendu: e.target.value }))} /></div>
            <div className="form-group form-full"><label className="form-label">Actions de suivi</label><input className="form-input" value={form.actions} onChange={e => setForm(f => ({ ...f, actions: e.target.value }))} /></div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={save}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// COUNSELING
// ═══════════════════════════════════════════════════════════════
const defaultCoun = () => ({ id: null, membre: "", date: today(), type: "Pastoral", objet: "", statut: "Suivi en cours", confidentialite: true, notes: "" });

const Counseling = ({ data, setData, membres, toast }) => {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(defaultCoun());

  const save = () => {
    if (!form.membre.trim()) return;
    if (form.id) { setData(d => d.map(c => c.id === form.id ? form : c)); toast("Séance mise à jour ✅"); }
    else { setData(d => [...d, { ...form, id: uid() }]); toast("Séance enregistrée ✅"); }
    setModal(null);
  };
  const del = (id) => { if (confirm("Supprimer ?")) { setData(d => d.filter(c => c.id !== id)); toast("Supprimée"); } };

  return (
    <div>
      <div className="section-title">🤝 Counseling & Accompagnement</div>
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <button className="btn btn-primary" onClick={() => { setForm(defaultCoun()); setModal("form"); }}>➕ Nouvelle séance</button>
        <span style={{ fontSize: 11, color: "var(--txd)", alignSelf: "center", marginLeft: "auto" }}>🔒 Les données confidentielles sont protégées</span>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Membre</th><th>Date</th><th>Type</th><th>Objet</th><th>Statut</th><th>Confidentiel</th><th></th></tr></thead>
            <tbody>
              {data.length === 0 && <tr><td colSpan={7}><div className="empty"><div className="empty-icon">🤝</div>Aucune séance enregistrée</div></td></tr>}
              {data.map(c => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 700 }}>{c.membre}</td>
                  <td style={{ color: "var(--txm)" }}>{c.date}</td>
                  <td><span className="badge badge-blue">{c.type}</span></td>
                  <td style={{ color: "var(--txm)", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.confidentialite ? "🔒 Confidentiel" : c.objet}</td>
                  <td><Badge v={c.statut} /></td>
                  <td>{c.confidentialite ? "🔒 Oui" : "Non"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => { setForm({ ...c }); setModal("form"); }}>✏️</button>
                      <button className="btn btn-danger" style={{ padding: "4px 8px" }} onClick={() => del(c.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal === "form" && (
        <Modal title="Séance de counseling" onClose={() => setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full">
              <label className="form-label">Membre *</label>
              <input className="form-input" list="membres-c" value={form.membre} onChange={e => setForm(f => ({ ...f, membre: e.target.value }))} />
              <datalist id="membres-c">{membres.map(m => <option key={m.id} value={m.nom} />)}</datalist>
            </div>
            <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Type</label><select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}><option>Pastoral</option><option>Conjugal</option><option>Familial</option><option>Spirituel</option><option>Disciplinaire</option></select></div>
            <div className="form-group form-full"><label className="form-label">Objet (résumé)</label><input className="form-input" value={form.objet} onChange={e => setForm(f => ({ ...f, objet: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={form.statut} onChange={e => setForm(f => ({ ...f, statut: e.target.value }))}><option>Suivi en cours</option><option>Résolu</option><option>Référé</option><option>Abandonné</option></select></div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, padding: "8px 0" }}>
              <input type="checkbox" id="conf" checked={form.confidentialite} onChange={e => setForm(f => ({ ...f, confidentialite: e.target.checked }))} />
              <label htmlFor="conf">🔒 Données confidentielles</label>
            </div>
            <div className="form-group form-full"><label className="form-label">Notes pastorales {form.confidentialite && "(confidentielles)"}</label><textarea className="form-textarea" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={save}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// OBJECTIFS
// ═══════════════════════════════════════════════════════════════
const Objectifs = ({ data, setData, toast }) => {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(null);

  const save = () => {
    setData(d => d.map(o => o.id === form.id ? form : o));
    toast("Objectif mis à jour ✅");
    setModal(null);
  };

  const getColor = (v) => v >= 80 ? "var(--gl)" : v >= 50 ? "var(--goldl)" : "var(--red)";

  return (
    <div>
      <div className="section-title">🎯 Plan d'Action 2026 — 13 Objectifs</div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>N°</th><th>Domaine</th><th>Objectif clé</th><th>Avancement</th><th>T1</th><th>T2</th><th>T3</th><th>T4</th><th></th></tr></thead>
            <tbody>
              {data.map(o => (
                <tr key={o.id}>
                  <td style={{ fontFamily: "Cinzel", fontWeight: 700, color: "var(--txm)" }}>{o.numero}</td>
                  <td style={{ fontWeight: 700 }}>{o.domaine}</td>
                  <td style={{ color: "var(--txm)", fontSize: 11 }}>{o.objectif}</td>
                  <td style={{ minWidth: 120 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ flex: 1 }}><ProgressBar val={o.avancement} max={100} color={o.avancement >= 80 ? "green" : o.avancement >= 50 ? "gold" : "red"} /></div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: getColor(o.avancement), width: 30 }}>{o.avancement}%</span>
                    </div>
                  </td>
                  <td style={{ textAlign: "center", fontSize: 16 }}>{o.t1 || "—"}</td>
                  <td style={{ textAlign: "center", fontSize: 16 }}>{o.t2 || "—"}</td>
                  <td style={{ textAlign: "center", fontSize: 16 }}>{o.t3 || "—"}</td>
                  <td style={{ textAlign: "center", fontSize: 16 }}>{o.t4 || "—"}</td>
                  <td>
                    <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => { setForm({ ...o }); setModal("form"); }}>✏️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal === "form" && form && (
        <Modal title={`Objectif ${form.numero} — ${form.domaine}`} onClose={() => setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Objectif clé</label><input className="form-input" value={form.objectif} onChange={e => setForm(f => ({ ...f, objectif: e.target.value }))} /></div>
            <div className="form-group form-full">
              <label className="form-label">Avancement global : {form.avancement}%</label>
              <input type="range" min={0} max={100} value={form.avancement} onChange={e => setForm(f => ({ ...f, avancement: Number(e.target.value) }))} style={{ width: "100%", accentColor: "var(--g)" }} />
            </div>
            {[["t1","T1 — Jan/Mars"],["t2","T2 — Avr/Juin"],["t3","T3 — Juil/Sept"],["t4","T4 — Oct/Déc"]].map(([k, label]) => (
              <div key={k} className="form-group">
                <label className="form-label">{label}</label>
                <select className="form-select" value={form[k] || ""} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}>
                  <option value="">—</option><option>🟢</option><option>🟡</option><option>🔴</option><option>⏳</option>
                </select>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={save}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// RAPPORTS
// ═══════════════════════════════════════════════════════════════
const Rapports = ({ membres, finances, predications, visites, activites }) => {
  const totalR = finances.filter(f => f.type === "Recette").reduce((s, f) => s + Number(f.montant), 0);
  const totalD = finances.filter(f => f.type === "Dépense").reduce((s, f) => s + Number(f.montant), 0);

  const dimeTotal = finances.filter(f => f.categorie === "Dîmes").reduce((s, f) => s + Number(f.montant), 0);
  const offTotal = finances.filter(f => f.categorie === "Offrandes").reduce((s, f) => s + Number(f.montant), 0);
  const chargesPasteur = finances.filter(f => f.categorie === "Charges Pasteur").reduce((s, f) => s + Number(f.montant), 0);

  const actRealisees = activites.filter(a => a.statut === "Réalisé").length;
  const visitesEff = visites.filter(v => v.statut === "Effectuée").length;
  const budgetT1 = 2607000;

  const stats = [
    { label: "Dîmes", val: dimeTotal, max: 1000000, color: "green" },
    { label: "Offrandes", val: offTotal, max: 500000, color: "green" },
    { label: "Charges pasteur", val: chargesPasteur, max: totalD || 1, color: "gold" },
  ];

  return (
    <div>
      <div className="section-title">📊 Rapports & Statistiques</div>

      <div className="grid2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-head"><span className="card-title">💰 Synthèse Financière T1</span></div>
          <div className="card-body">
            {[
              { label: "Recettes totales", val: fmt(totalR) + " FCFA", color: "var(--gl)" },
              { label: "Dépenses totales", val: fmt(totalD) + " FCFA", color: "var(--red)" },
              { label: "Solde", val: (totalR - totalD >= 0 ? "+" : "") + fmt(totalR - totalD) + " FCFA", color: totalR - totalD >= 0 ? "var(--gl)" : "var(--red)" },
              { label: "Budget T1 prévu", val: fmt(budgetT1) + " FCFA", color: "var(--txm)" },
              { label: "Taux réalisation", val: Math.round((totalR / budgetT1) * 100) + "%", color: "var(--goldl)" },
            ].map(item => (
              <div key={item.label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.03)", fontSize: 12 }}>
                <span style={{ color: "var(--txm)" }}>{item.label}</span>
                <span style={{ fontWeight: 700, color: item.color }}>{item.val}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-head"><span className="card-title">📈 Répartition des recettes</span></div>
          <div className="card-body">
            {stats.map(s => (
              <div key={s.label} className="chart-bar-row">
                <span className="chart-bar-label">{s.label}</span>
                <div className="chart-bar-track">
                  <div className={`chart-bar-fill pg-${s.color}`} style={{ width: `${Math.min(100, Math.round((s.val / (s.max || 1)) * 100))}%` }} />
                </div>
                <span className="chart-bar-val">{fmt(Math.round(s.val / 1000))}K</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid3">
        {[
          { title: "👥 Membres", items: [["Total", membres.length], ["Actifs", membres.filter(m => m.statut === "Membre actif").length], ["Nouveaux convertis", membres.filter(m => m.statut === "Nouveau converti").length], ["Baptisés", membres.filter(m => m.baptise).length], ["Anciens/Diacres", membres.filter(m => m.statut === "Ancien/Diacre/Diaconesse").length]] },
          { title: "📅 Activités", items: [["Total", activites.length], ["Réalisées", actRealisees], ["En cours", activites.filter(a => a.statut === "En cours").length], ["Planifiées", activites.filter(a => a.statut === "Planifié").length], ["Taux", Math.round(actRealisees / activites.length * 100) + "%"]] },
          { title: "🏠 Pastoral", items: [["Visites totales", visites.length], ["Effectuées", visitesEff], ["Prédications", predications.length], ["Prêchées", predications.filter(p => p.statut === "Prêchée").length], ["Effectif moyen", Math.round(predications.filter(p => p.effectif).reduce((s, p) => s + Number(p.effectif), 0) / (predications.filter(p => p.effectif).length || 1))]] },
        ].map(section => (
          <div key={section.title} className="card">
            <div className="card-head"><span className="card-title">{section.title}</span></div>
            <div className="card-body">
              {section.items.map(([label, val]) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid rgba(255,255,255,0.03)", fontSize: 12 }}>
                  <span style={{ color: "var(--txm)" }}>{label}</span>
                  <span style={{ fontWeight: 700, color: "var(--gl)" }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// FORMATION CATÉCHÉTIQUE
// ═══════════════════════════════════════════════════════════════
const TYPES_FORMATION = [
  "Cours de Base", "Formation de responsables", "Séminaire",
  "Formation biblique", "École du dimanche", "Formation couples",
  "Formation jeunesse", "Formation diacres", "Autre formation"
];

const defaultFormation = () => ({
  id: null, titre: "", type: "Cours de Base",
  dateDebut: today(), dateFin: "", responsable: "Pasteur Marcel IRIÉ BI DOHOU",
  lieu: "AEECI Niangon-Attié", statut: "Planifié",
  description: "", nbInscrits: 0, nbPresentsMoyen: 0,
  modules: "", notes: ""
});

const defaultCandidat = () => ({
  id: null, nom: "", formation: "", dateInscription: today(),
  statut: "En cours", presence: 0, moduleActuel: "", notes: "", evaluation: ""
});

const FormationCatechetique = ({ formations, setFormations, candidats, setCandidats, membres, toast }) => {
  const [tab, setTab] = useState("formations");
  const [modal, setModal] = useState(null);
  const [formF, setFormF] = useState(defaultFormation());
  const [formC, setFormC] = useState(defaultCandidat());
  const [detailId, setDetailId] = useState(null);

  const saveFormation = () => {
    if (!formF.titre.trim()) return;
    if (formF.id) { setFormations(d => d.map(f => f.id === formF.id ? formF : f)); toast("Formation mise à jour ✅"); }
    else { setFormations(d => [...d, { ...formF, id: uid() }]); toast("Formation créée ✅"); }
    setModal(null);
  };
  const delFormation = (id) => { if (confirm("Supprimer ?")) { setFormations(d => d.filter(f => f.id !== id)); toast("Supprimée"); } };

  const saveCandidat = () => {
    if (!formC.nom.trim()) return;
    if (formC.id) { setCandidats(d => d.map(c => c.id === formC.id ? formC : c)); toast("Candidat mis à jour ✅"); }
    else { setCandidats(d => [...d, { ...formC, id: uid() }]); toast("Candidat ajouté ✅"); }
    setModal(null);
  };
  const delCandidat = (id) => { if (confirm("Supprimer ?")) { setCandidats(d => d.filter(c => c.id !== id)); toast("Supprimé"); } };

  const detail = formations.find(f => f.id === detailId);
  const tauxPresence = (c) => Math.min(100, Number(c.presence) || 0);
  const getStatutColor = (s) => s === "Terminé" ? "var(--gl)" : s === "En cours" ? "var(--goldl)" : s === "Planifié" ? "#90ccff" : "var(--txm)";

  return (
    <div>
      <div className="section-title">🎓 Formation Catéchétique</div>

      {/* Stats */}
      <div className="stats-row" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", marginBottom: 16 }}>
        {[
          { icon: "📚", val: formations.length, lbl: "Formations", sub: `${formations.filter(f=>f.statut==="En cours").length} en cours` },
          { icon: "✅", val: formations.filter(f=>f.statut==="Terminé").length, lbl: "Terminées", sub: "" },
          { icon: "👤", val: candidats.length, lbl: "Candidats", sub: `${candidats.filter(c=>c.statut==="En cours").length} actifs` },
          { icon: "🏅", val: candidats.filter(c=>c.statut==="Diplômé").length, lbl: "Diplômés", sub: "" },
          { icon: "📊", val: candidats.length > 0 ? Math.round(candidats.reduce((s,c)=>s+tauxPresence(c),0)/candidats.length)+"%" : "—", lbl: "Présence moy.", sub: "" },
        ].map(s => (
          <div key={s.lbl} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-val">{s.val}</div>
            <div className="stat-lbl">{s.lbl}</div>
            {s.sub && <div className="stat-sub">{s.sub}</div>}
          </div>
        ))}
      </div>

      {/* Onglets */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14, alignItems: "center" }}>
        <div className="tab-bar">
          <button className={`tab ${tab==="formations"?"active":""}`} onClick={()=>setTab("formations")}>📚 Formations ({formations.length})</button>
          <button className={`tab ${tab==="candidats"?"active":""}`} onClick={()=>setTab("candidats")}>👤 Candidats ({candidats.length})</button>
        </div>
        <button className="btn btn-primary" style={{marginLeft:"auto"}} onClick={()=>{ if(tab==="formations"){setFormF(defaultFormation());setModal("formation");}else{setFormC(defaultCandidat());setModal("candidat");} }}>
          ➕ {tab==="formations"?"Nouvelle formation":"Nouveau candidat"}
        </button>
      </div>

      {/* Liste formations */}
      {tab === "formations" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(340px,1fr))", gap: 14 }}>
          {formations.length === 0 && <div className="card" style={{gridColumn:"1/-1"}}><div className="card-body"><div className="empty"><div className="empty-icon">📚</div>Aucune formation</div></div></div>}
          {formations.map(f => {
            const cands = candidats.filter(c => c.formation === f.titre);
            return (
              <div key={f.id} className="card">
                <div className="card-head">
                  <span className="card-title" style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{f.titre}</span>
                  <Badge v={f.statut} />
                </div>
                <div style={{padding:"12px 14px"}}>
                  <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:8}}>
                    <span className="badge badge-blue">{f.type}</span>
                    <span className="badge badge-gray">📅 {f.dateDebut}{f.dateFin?" → "+f.dateFin:""}</span>
                  </div>
                  <div style={{fontSize:12,color:"var(--txm)",marginBottom:6}}>{f.description}</div>
                  <div style={{display:"flex",gap:16,fontSize:11,color:"var(--txm)",marginBottom:10}}>
                    <span>📍 {f.lieu}</span>
                    <span>👤 {cands.length} inscrits</span>
                    {f.nbPresentsMoyen > 0 && <span>📊 {f.nbPresentsMoyen} présents/séance</span>}
                  </div>
                  {/* Modules aperçu */}
                  {f.modules && (
                    <div style={{background:"rgba(0,0,0,0.2)",borderRadius:6,padding:"6px 10px",fontSize:10,color:"var(--txm)",marginBottom:10,maxHeight:60,overflow:"hidden",borderLeft:"2px solid var(--g)"}}>
                      {f.modules.split("\n").slice(0,4).join(" · ")}{f.modules.split("\n").length>4?" ...":""}
                    </div>
                  )}
                  <div style={{display:"flex",gap:6,justifyContent:"flex-end"}}>
                    <button className="btn btn-ghost" style={{padding:"4px 8px",fontSize:11}} onClick={()=>{setDetailId(f.id);setModal("detail");}}>👁️ Détail</button>
                    <button className="btn btn-ghost" style={{padding:"4px 8px",fontSize:11}} onClick={()=>{setFormF({...f});setModal("formation");}}>✏️</button>
                    <button className="btn btn-danger" style={{padding:"4px 8px",fontSize:11}} onClick={()=>delFormation(f.id)}>🗑️</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Liste candidats */}
      {tab === "candidats" && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Candidat</th><th>Formation</th><th>Inscription</th><th>Module actuel</th><th>Présence</th><th>Statut</th><th>Évaluation</th><th></th></tr></thead>
              <tbody>
                {candidats.length === 0 && <tr><td colSpan={8}><div className="empty"><div className="empty-icon">👤</div>Aucun candidat inscrit</div></td></tr>}
                {candidats.map(c => (
                  <tr key={c.id}>
                    <td style={{fontWeight:700}}>{c.nom}</td>
                    <td style={{fontSize:11,color:"var(--txm)",maxWidth:180,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.formation}</td>
                    <td style={{color:"var(--txm)",fontSize:11}}>{c.dateInscription}</td>
                    <td style={{fontSize:11,maxWidth:160,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.moduleActuel||"—"}</td>
                    <td style={{minWidth:100}}>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <div style={{flex:1}}><ProgressBar val={tauxPresence(c)} max={100} color={tauxPresence(c)>=75?"green":tauxPresence(c)>=50?"gold":"red"} /></div>
                        <span style={{fontSize:11,fontWeight:700,color:tauxPresence(c)>=75?"var(--gl)":tauxPresence(c)>=50?"var(--goldl)":"var(--red)",width:30}}>{tauxPresence(c)}%</span>
                      </div>
                    </td>
                    <td><Badge v={c.statut} /></td>
                    <td style={{fontSize:11,color:"var(--txm)"}}>{c.evaluation||"—"}</td>
                    <td>
                      <div style={{display:"flex",gap:4}}>
                        <button className="btn btn-ghost" style={{padding:"4px 8px"}} onClick={()=>{setFormC({...c});setModal("candidat");}}>✏️</button>
                        <button className="btn btn-danger" style={{padding:"4px 8px"}} onClick={()=>delCandidat(c.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal détail formation */}
      {modal === "detail" && detail && (
        <Modal title={`📚 ${detail.titre}`} onClose={()=>setModal(null)}>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:12}}>
            <Badge v={detail.statut} />
            <span className="badge badge-blue">{detail.type}</span>
          </div>
          {[["Période",`${detail.dateDebut}${detail.dateFin?" → "+detail.dateFin:""}`],["Responsable",detail.responsable],["Lieu",detail.lieu],["Inscrits",detail.nbInscrits],["Présence moy.",detail.nbPresentsMoyen]].map(([l,v])=>(
            <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:"1px solid rgba(255,255,255,0.03)",fontSize:12}}>
              <span style={{color:"var(--txm)"}}>{l}</span><span style={{fontWeight:700}}>{v||"—"}</span>
            </div>
          ))}
          {detail.description && <div style={{marginTop:12,fontSize:12,color:"var(--txm)",fontStyle:"italic"}}>{detail.description}</div>}
          {detail.modules && (
            <div style={{marginTop:12}}>
              <div style={{fontSize:10,fontWeight:800,color:"var(--gl)",textTransform:"uppercase",marginBottom:6}}>📋 Modules</div>
              <div style={{background:"rgba(0,0,0,0.2)",borderRadius:6,padding:"8px 12px",fontSize:11,whiteSpace:"pre-wrap",color:"var(--tx)",lineHeight:1.7,borderLeft:"2px solid var(--g)"}}>{detail.modules}</div>
            </div>
          )}
          {detail.notes && <div style={{marginTop:12,fontSize:11,color:"var(--txd)",fontStyle:"italic"}}>📝 {detail.notes}</div>}
          <div style={{marginTop:14,borderTop:"1px solid var(--bdr)",paddingTop:12}}>
            <div style={{fontSize:10,fontWeight:800,color:"var(--txm)",textTransform:"uppercase",marginBottom:8}}>👤 Candidats inscrits ({candidats.filter(c=>c.formation===detail.titre).length})</div>
            {candidats.filter(c=>c.formation===detail.titre).map(c=>(
              <div key={c.id} className="list-item">
                <div className="li-icon">👤</div>
                <div className="li-content">
                  <div className="li-title">{c.nom}</div>
                  <div className="li-sub">{c.moduleActuel||"Module non précisé"} · Présence : {c.presence}%</div>
                </div>
                <Badge v={c.statut} />
              </div>
            ))}
            {candidats.filter(c=>c.formation===detail.titre).length===0 && <div style={{fontSize:12,color:"var(--txd)"}}>Aucun candidat inscrit.</div>}
          </div>
          <div style={{display:"flex",gap:8,justifyContent:"flex-end",marginTop:14}}>
            <button className="btn btn-ghost" onClick={()=>{setFormF({...detail});setModal("formation");}}>✏️ Modifier</button>
            <button className="btn btn-primary" onClick={()=>setModal(null)}>Fermer</button>
          </div>
        </Modal>
      )}

      {/* Modal formation */}
      {modal === "formation" && (
        <Modal title={formF.id?"Modifier la formation":"Nouvelle formation"} onClose={()=>setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Titre *</label><input className="form-input" value={formF.titre} onChange={e=>setFormF(f=>({...f,titre:e.target.value}))} placeholder="Ex: Cours de Base — Promotion 2026" /></div>
            <div className="form-group"><label className="form-label">Type</label><select className="form-select" value={formF.type} onChange={e=>setFormF(f=>({...f,type:e.target.value}))}>{TYPES_FORMATION.map(t=><option key={t}>{t}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={formF.statut} onChange={e=>setFormF(f=>({...f,statut:e.target.value}))}><option>Planifié</option><option>En cours</option><option>Terminé</option><option>Suspendu</option></select></div>
            <div className="form-group"><label className="form-label">Date début</label><input type="date" className="form-input" value={formF.dateDebut} onChange={e=>setFormF(f=>({...f,dateDebut:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Date fin</label><input type="date" className="form-input" value={formF.dateFin} onChange={e=>setFormF(f=>({...f,dateFin:e.target.value}))} /></div>
            <div className="form-group form-full"><label className="form-label">Responsable</label><input className="form-input" value={formF.responsable} onChange={e=>setFormF(f=>({...f,responsable:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Lieu</label><input className="form-input" value={formF.lieu} onChange={e=>setFormF(f=>({...f,lieu:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Nb inscrits</label><input type="number" className="form-input" value={formF.nbInscrits} onChange={e=>setFormF(f=>({...f,nbInscrits:Number(e.target.value)}))} /></div>
            <div className="form-group form-full"><label className="form-label">Description</label><textarea className="form-textarea" value={formF.description} onChange={e=>setFormF(f=>({...f,description:e.target.value}))} style={{minHeight:60}} /></div>
            <div className="form-group form-full"><label className="form-label">📋 Modules (un par ligne)</label><textarea className="form-textarea" value={formF.modules} onChange={e=>setFormF(f=>({...f,modules:e.target.value}))} placeholder="1. Module 1&#10;2. Module 2&#10;..." style={{minHeight:100}} /></div>
            <div className="form-group form-full"><label className="form-label">Notes</label><textarea className="form-textarea" value={formF.notes} onChange={e=>setFormF(f=>({...f,notes:e.target.value}))} style={{minHeight:50}} /></div>
          </div>
          <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
            <button className="btn btn-ghost" onClick={()=>setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={saveFormation}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}

      {/* Modal candidat */}
      {modal === "candidat" && (
        <Modal title={formC.id?"Modifier le candidat":"Nouveau candidat"} onClose={()=>setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Nom complet *</label>
              <input className="form-input" list="membres-form" value={formC.nom} onChange={e=>setFormC(f=>({...f,nom:e.target.value}))} />
              <datalist id="membres-form">{membres.map(m=><option key={m.id} value={m.nom}/>)}</datalist>
            </div>
            <div className="form-group form-full"><label className="form-label">Formation</label>
              <select className="form-select" value={formC.formation} onChange={e=>setFormC(f=>({...f,formation:e.target.value}))}>
                <option value="">— Sélectionner —</option>
                {formations.map(f=><option key={f.id} value={f.titre}>{f.titre}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Date d'inscription</label><input type="date" className="form-input" value={formC.dateInscription} onChange={e=>setFormC(f=>({...f,dateInscription:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={formC.statut} onChange={e=>setFormC(f=>({...f,statut:e.target.value}))}><option>En cours</option><option>Diplômé</option><option>Abandonné</option><option>Suspendu</option></select></div>
            <div className="form-group form-full"><label className="form-label">Module actuel</label><input className="form-input" value={formC.moduleActuel} onChange={e=>setFormC(f=>({...f,moduleActuel:e.target.value}))} placeholder="Ex: Module 5 — Le Baptême" /></div>
            <div className="form-group form-full">
              <label className="form-label">Taux de présence : {formC.presence}%</label>
              <input type="range" min={0} max={100} value={formC.presence} onChange={e=>setFormC(f=>({...f,presence:Number(e.target.value)}))} style={{width:"100%",accentColor:"var(--g)"}} />
            </div>
            <div className="form-group"><label className="form-label">Évaluation</label><select className="form-select" value={formC.evaluation} onChange={e=>setFormC(f=>({...f,evaluation:e.target.value}))}><option value="">—</option><option>Excellent</option><option>Bien</option><option>Assez bien</option><option>Insuffisant</option><option>Échec</option></select></div>
            <div className="form-group form-full"><label className="form-label">Notes pastorales</label><textarea className="form-textarea" value={formC.notes} onChange={e=>setFormC(f=>({...f,notes:e.target.value}))} /></div>
          </div>
          <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
            <button className="btn btn-ghost" onClick={()=>setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={saveCandidat}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// SUIVI DES CELLULES
// ═══════════════════════════════════════════════════════════════
const defaultCellule = () => ({
  id: null, nom: "", quartier: "", responsable: "", tel: "",
  jourReunion: "Mardi", heure: "19:00", lieu: "",
  nbMembres: 0, objectifMembres: 10, statut: "Active",
  dateCreation: today(), notes: ""
});

const defaultReunionCellule = () => ({
  id: null, cellule: "", date: today(), theme: "", texte: "",
  effectif: 0, offrande: 0, statut: "Réalisé", decisions: "", notes: ""
});

const JOURS = ["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];

const SuiviCellules = ({ cellules, setCellules, reunions, setReunions, toast }) => {
  const [tab, setTab] = useState("cellules");
  const [modal, setModal] = useState(null);
  const [formC, setFormC] = useState(defaultCellule());
  const [formR, setFormR] = useState(defaultReunionCellule());
  const [selectedCellule, setSelectedCellule] = useState(null);

  const saveCellule = () => {
    if (!formC.nom.trim()) return;
    if (formC.id) { setCellules(d=>d.map(c=>c.id===formC.id?formC:c)); toast("Cellule mise à jour ✅"); }
    else { setCellules(d=>[...d,{...formC,id:uid()}]); toast("Cellule créée ✅"); }
    setModal(null);
  };
  const delCellule = (id) => { if (confirm("Supprimer cette cellule ?")) { setCellules(d=>d.filter(c=>c.id!==id)); toast("Supprimée"); } };

  const saveReunion = () => {
    if (!formR.cellule) return;
    if (formR.id) { setReunions(d=>d.map(r=>r.id===formR.id?formR:r)); toast("Réunion mise à jour ✅"); }
    else { setReunions(d=>[...d,{...formR,id:uid(),offrande:Number(formR.offrande)}]); toast("Réunion enregistrée ✅"); }
    setModal(null);
  };
  const delReunion = (id) => { if (confirm("Supprimer ?")) { setReunions(d=>d.filter(r=>r.id!==id)); toast("Supprimée"); } };

  const totalMembres = cellules.filter(c=>c.statut==="Active").reduce((s,c)=>s+Number(c.nbMembres),0);
  const totalOffrandes = reunions.reduce((s,r)=>s+Number(r.offrande),0);
  const effMoyen = reunions.filter(r=>r.effectif>0).length > 0
    ? Math.round(reunions.filter(r=>r.effectif>0).reduce((s,r)=>s+Number(r.effectif),0)/reunions.filter(r=>r.effectif>0).length)
    : 0;

  const reunionsFiltrees = selectedCellule ? reunions.filter(r=>r.cellule===selectedCellule) : reunions;

  return (
    <div>
      <div className="section-title">🏘️ Suivi des Cellules</div>

      {/* Stats */}
      <div className="stats-row" style={{gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",marginBottom:16}}>
        {[
          {icon:"🏘️",val:cellules.filter(c=>c.statut==="Active").length,lbl:"Cellules actives",sub:`${cellules.length} total`},
          {icon:"👥",val:totalMembres,lbl:"Membres en cellules",sub:""},
          {icon:"📅",val:reunions.filter(r=>r.statut==="Réalisé").length,lbl:"Réunions tenues",sub:""},
          {icon:"👤",val:effMoyen||"—",lbl:"Effectif moyen",sub:"par réunion"},
          {icon:"💰",val:fmt(totalOffrandes),lbl:"Offrandes cellules",sub:"FCFA"},
        ].map(s=>(
          <div key={s.lbl} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-val" style={{fontSize:s.val.toString().length>6?14:22}}>{s.val}</div>
            <div className="stat-lbl">{s.lbl}</div>
            {s.sub&&<div className="stat-sub">{s.sub}</div>}
          </div>
        ))}
      </div>

      {/* Onglets */}
      <div style={{display:"flex",gap:8,marginBottom:14,alignItems:"center",flexWrap:"wrap"}}>
        <div className="tab-bar">
          <button className={`tab ${tab==="cellules"?"active":""}`} onClick={()=>setTab("cellules")}>🏘️ Cellules ({cellules.length})</button>
          <button className={`tab ${tab==="reunions"?"active":""}`} onClick={()=>setTab("reunions")}>📅 Réunions ({reunions.length})</button>
        </div>
        {tab==="reunions" && (
          <select className="form-select" style={{width:220}} value={selectedCellule||""} onChange={e=>setSelectedCellule(e.target.value||null)}>
            <option value="">Toutes les cellules</option>
            {cellules.map(c=><option key={c.id} value={c.nom}>{c.nom}</option>)}
          </select>
        )}
        <button className="btn btn-primary" style={{marginLeft:"auto"}} onClick={()=>{
          if(tab==="cellules"){setFormC(defaultCellule());setModal("cellule");}
          else{setFormR(defaultReunionCellule());setModal("reunion");}
        }}>
          ➕ {tab==="cellules"?"Nouvelle cellule":"Nouvelle réunion"}
        </button>
      </div>

      {/* Grille Cellules */}
      {tab === "cellules" && (
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:14}}>
          {cellules.length===0 && <div className="card" style={{gridColumn:"1/-1"}}><div className="card-body"><div className="empty"><div className="empty-icon">🏘️</div>Aucune cellule</div></div></div>}
          {cellules.map(c=>{
            const cReunions = reunions.filter(r=>r.cellule===c.nom);
            const derniere = cReunions.sort((a,b)=>b.date.localeCompare(a.date))[0];
            const pct = Math.min(100, Math.round((Number(c.nbMembres)/Number(c.objectifMembres||1))*100));
            return (
              <div key={c.id} className="card">
                <div className="card-head">
                  <span className="card-title" style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>🏘️ {c.nom}</span>
                  <Badge v={c.statut} />
                </div>
                <div style={{padding:"12px 14px"}}>
                  <div style={{fontSize:12,color:"var(--txm)",marginBottom:8}}>
                    📍 {c.quartier} · 🗓️ {c.jourReunion} {c.heure}
                  </div>
                  <div style={{fontSize:12,color:"var(--tx)",marginBottom:6,fontWeight:700}}>🎤 {c.responsable}</div>
                  {c.tel && <div style={{fontSize:11,color:"var(--txm)",marginBottom:8}}>📞 {c.tel}</div>}
                  <div style={{fontSize:11,color:"var(--txm)",marginBottom:4,display:"flex",justifyContent:"space-between"}}>
                    <span>👥 Membres</span>
                    <span style={{fontWeight:700,color:"var(--gl)"}}>{c.nbMembres} / {c.objectifMembres}</span>
                  </div>
                  <ProgressBar val={c.nbMembres} max={c.objectifMembres||1} color={pct>=80?"green":pct>=50?"gold":"red"} />
                  <div style={{display:"flex",gap:10,fontSize:11,color:"var(--txm)",marginTop:8,marginBottom:8}}>
                    <span>📅 {cReunions.length} réunions</span>
                    {derniere && <span>Dernière : {derniere.date}</span>}
                  </div>
                  {c.notes && <div style={{fontSize:11,color:"var(--txd)",fontStyle:"italic",marginBottom:8}}>{c.notes}</div>}
                  <div style={{display:"flex",gap:6,justifyContent:"flex-end"}}>
                    <button className="btn btn-ghost" style={{padding:"4px 8px",fontSize:11}} onClick={()=>{setSelectedCellule(c.nom);setTab("reunions");}}>📅 Réunions</button>
                    <button className="btn btn-ghost" style={{padding:"4px 8px",fontSize:11}} onClick={()=>{setFormC({...c});setModal("cellule");}}>✏️</button>
                    <button className="btn btn-danger" style={{padding:"4px 8px",fontSize:11}} onClick={()=>delCellule(c.id)}>🗑️</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table Réunions */}
      {tab === "reunions" && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Cellule</th><th>Date</th><th>Thème</th><th>Texte</th><th>Effectif</th><th>Offrande</th><th>Statut</th><th>Décisions</th><th></th></tr></thead>
              <tbody>
                {reunionsFiltrees.length===0 && <tr><td colSpan={9}><div className="empty"><div className="empty-icon">📅</div>Aucune réunion</div></td></tr>}
                {reunionsFiltrees.sort((a,b)=>b.date.localeCompare(a.date)).map(r=>(
                  <tr key={r.id}>
                    <td style={{fontWeight:700,whiteSpace:"nowrap"}}>{r.cellule}</td>
                    <td style={{color:"var(--txm)",whiteSpace:"nowrap"}}>{r.date}</td>
                    <td style={{maxWidth:160,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.theme||"—"}</td>
                    <td style={{fontSize:11,color:"var(--txm)"}}>{r.texte||"—"}</td>
                    <td style={{textAlign:"right",fontWeight:700}}>{r.effectif||"—"}</td>
                    <td style={{textAlign:"right",color:"var(--goldl)",fontWeight:700}}>{r.offrande>0?fmt(r.offrande)+" FCFA":"—"}</td>
                    <td><Badge v={r.statut} /></td>
                    <td style={{fontSize:11,color:"var(--txm)",maxWidth:140,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.decisions||"—"}</td>
                    <td>
                      <div style={{display:"flex",gap:4}}>
                        <button className="btn btn-ghost" style={{padding:"4px 8px"}} onClick={()=>{setFormR({...r});setModal("reunion");}}>✏️</button>
                        <button className="btn btn-danger" style={{padding:"4px 8px"}} onClick={()=>delReunion(r.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Cellule */}
      {modal==="cellule" && (
        <Modal title={formC.id?"Modifier la cellule":"Nouvelle cellule"} onClose={()=>setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Nom de la cellule *</label><input className="form-input" value={formC.nom} onChange={e=>setFormC(f=>({...f,nom:e.target.value}))} placeholder="Ex: Cellule Niangon Nord" /></div>
            <div className="form-group"><label className="form-label">Quartier</label><input className="form-input" value={formC.quartier} onChange={e=>setFormC(f=>({...f,quartier:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={formC.statut} onChange={e=>setFormC(f=>({...f,statut:e.target.value}))}><option>Active</option><option>En création</option><option>Suspendue</option><option>Fermée</option></select></div>
            <div className="form-group form-full"><label className="form-label">Responsable</label><input className="form-input" value={formC.responsable} onChange={e=>setFormC(f=>({...f,responsable:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Téléphone</label><input className="form-input" value={formC.tel} onChange={e=>setFormC(f=>({...f,tel:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Jour de réunion</label><select className="form-select" value={formC.jourReunion} onChange={e=>setFormC(f=>({...f,jourReunion:e.target.value}))}>{JOURS.map(j=><option key={j}>{j}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Heure</label><input type="time" className="form-input" value={formC.heure} onChange={e=>setFormC(f=>({...f,heure:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Lieu de réunion</label><input className="form-input" value={formC.lieu} onChange={e=>setFormC(f=>({...f,lieu:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Nb membres actuels</label><input type="number" className="form-input" value={formC.nbMembres} onChange={e=>setFormC(f=>({...f,nbMembres:Number(e.target.value)}))} /></div>
            <div className="form-group"><label className="form-label">Objectif membres</label><input type="number" className="form-input" value={formC.objectifMembres} onChange={e=>setFormC(f=>({...f,objectifMembres:Number(e.target.value)}))} /></div>
            <div className="form-group"><label className="form-label">Date de création</label><input type="date" className="form-input" value={formC.dateCreation} onChange={e=>setFormC(f=>({...f,dateCreation:e.target.value}))} /></div>
            <div className="form-group form-full"><label className="form-label">Notes</label><textarea className="form-textarea" value={formC.notes} onChange={e=>setFormC(f=>({...f,notes:e.target.value}))} /></div>
          </div>
          <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
            <button className="btn btn-ghost" onClick={()=>setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={saveCellule}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}

      {/* Modal Réunion */}
      {modal==="reunion" && (
        <Modal title={formR.id?"Modifier la réunion":"Nouvelle réunion de cellule"} onClose={()=>setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Cellule *</label>
              <select className="form-select" value={formR.cellule} onChange={e=>setFormR(f=>({...f,cellule:e.target.value}))}>
                <option value="">— Sélectionner une cellule —</option>
                {cellules.map(c=><option key={c.id} value={c.nom}>{c.nom}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={formR.date} onChange={e=>setFormR(f=>({...f,date:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={formR.statut} onChange={e=>setFormR(f=>({...f,statut:e.target.value}))}><option>Planifié</option><option>Réalisé</option><option>Annulé</option><option>Reporté</option></select></div>
            <div className="form-group form-full"><label className="form-label">Thème</label><input className="form-input" value={formR.theme} onChange={e=>setFormR(f=>({...f,theme:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Texte biblique</label><input className="form-input" value={formR.texte} onChange={e=>setFormR(f=>({...f,texte:e.target.value}))} placeholder="Ex: Jean 15:1-8" /></div>
            <div className="form-group"><label className="form-label">Effectif présent</label><input type="number" className="form-input" value={formR.effectif} onChange={e=>setFormR(f=>({...f,effectif:Number(e.target.value)}))} /></div>
            <div className="form-group form-full"><label className="form-label">Offrande collectée (FCFA)</label><input type="number" className="form-input" value={formR.offrande} onChange={e=>setFormR(f=>({...f,offrande:e.target.value}))} /></div>
            <div className="form-group form-full"><label className="form-label">Décisions / Actions</label><textarea className="form-textarea" value={formR.decisions} onChange={e=>setFormR(f=>({...f,decisions:e.target.value}))} style={{minHeight:60}} /></div>
            <div className="form-group form-full"><label className="form-label">Notes</label><textarea className="form-textarea" value={formR.notes} onChange={e=>setFormR(f=>({...f,notes:e.target.value}))} style={{minHeight:50}} /></div>
          </div>
          <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
            <button className="btn btn-ghost" onClick={()=>setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={saveReunion}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// RENCONTRES
// ═══════════════════════════════════════════════════════════════
const TYPES_RENCONTRES = [
  "Culte du soir", "Semaine d'accentuation", "Séminaire",
  "Cellule de prière", "Veillée de prière",
  "Conseil local", "Conseil régional", "Pastorale nationale",
  "Assemblée Générale", "Congrès", "Retraite spirituelle",
  "Jeûne collectif", "Étude biblique", "Autre rencontre"
];

const ICONES_RENCONTRES = {
  "Culte du soir": "🌙", "Semaine d'accentuation": "🔥", "Séminaire": "🎓",
  "Cellule de prière": "🏘️", "Veillée de prière": "🕯️",
  "Conseil local": "🏛️", "Conseil régional": "🏢", "Pastorale nationale": "🇨🇮",
  "Assemblée Générale": "📋", "Congrès": "🏟️", "Retraite spirituelle": "⛺",
  "Jeûne collectif": "🙏", "Étude biblique": "📖", "Autre rencontre": "📌"
};

const RECURRENCES = ["Hebdomadaire", "Bimensuel", "Mensuel", "Trimestriel", "Semestriel", "Annuel", "Ponctuel"];

const defaultRencontre = () => ({
  id: null, titre: "", type: "Culte du soir", date: today(), heure: "18:30",
  lieu: "AEECI Niangon-Attié", responsable: "Pasteur Marcel IRIÉ BI DOHOU",
  effectif: 0, theme: "", texte: "", statut: "Planifié",
  recurrence: "Hebdomadaire", notes: "", ordre_du_jour: "", decisions: ""
});

const Rencontres = ({ data, setData, toast }) => {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(defaultRencontre());
  const [filter, setFilter] = useState("Tous");
  const [search, setSearch] = useState("");
  const [detailId, setDetailId] = useState(null);

  const filtered = data.filter(r => {
    const q = search.toLowerCase();
    const matchQ = r.titre.toLowerCase().includes(q) ||
      r.type.toLowerCase().includes(q) ||
      r.theme.toLowerCase().includes(q) ||
      r.responsable.toLowerCase().includes(q);
    const matchF = filter === "Tous" || r.type === filter;
    return matchQ && matchF;
  });

  const save = () => {
    if (!form.titre.trim()) return;
    if (form.id) {
      setData(d => d.map(r => r.id === form.id ? form : r));
      toast("Rencontre mise à jour ✅");
    } else {
      setData(d => [...d, { ...form, id: uid() }]);
      toast("Rencontre enregistrée ✅");
    }
    setModal(null);
  };

  const del = (id) => {
    if (confirm("Supprimer cette rencontre ?")) {
      setData(d => d.filter(r => r.id !== id));
      toast("Supprimée");
    }
  };

  // Stats par type
  const statsTypes = TYPES_RENCONTRES.map(t => ({
    t, count: data.filter(r => r.type === t).length, icon: ICONES_RENCONTRES[t]
  })).filter(s => s.count > 0);

  const detailItem = data.find(r => r.id === detailId);

  return (
    <div>
      <div className="section-title">🤝 Rencontres & Réunions</div>

      {/* Compteurs par type */}
      <div className="stats-row" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", marginBottom: 16 }}>
        <div className="stat-card">
          <div className="stat-icon">🤝</div>
          <div className="stat-val">{data.length}</div>
          <div className="stat-lbl">Total</div>
          <div className="stat-sub">{data.filter(r => r.statut === "Réalisé").length} réalisées</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🌙</div>
          <div className="stat-val">{data.filter(r => r.type === "Culte du soir").length}</div>
          <div className="stat-lbl">Cultes du soir</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🕯️</div>
          <div className="stat-val">{data.filter(r => r.type === "Veillée de prière").length}</div>
          <div className="stat-lbl">Veillées</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏘️</div>
          <div className="stat-val">{data.filter(r => r.type === "Cellule de prière").length}</div>
          <div className="stat-lbl">Cellules</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏛️</div>
          <div className="stat-val">{data.filter(r => ["Conseil local","Conseil régional","Pastorale nationale","Assemblée Générale"].includes(r.type)).length}</div>
          <div className="stat-lbl">Instances officielles</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-val">{data.filter(r=>r.effectif>0).length > 0 ? Math.round(data.filter(r=>r.effectif>0).reduce((s,r)=>s+Number(r.effectif),0)/data.filter(r=>r.effectif>0).length) : "—"}</div>
          <div className="stat-lbl">Effectif moyen</div>
        </div>
      </div>

      {/* Filtres */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        <input className="form-input" style={{ width: 220 }} placeholder="🔍 Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="form-select" style={{ width: 210 }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="Tous">Tous les types</option>
          {TYPES_RENCONTRES.map(t => <option key={t}>{t}</option>)}
        </select>
        <button className="btn btn-primary" style={{ marginLeft: "auto" }} onClick={() => { setForm(defaultRencontre()); setModal("form"); }}>
          ➕ Nouvelle rencontre
        </button>
      </div>

      {/* Grille de cartes */}
      {filtered.length === 0 && (
        <div className="card"><div className="card-body"><div className="empty"><div className="empty-icon">🤝</div>Aucune rencontre trouvée</div></div></div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
        {filtered.map(r => (
          <div key={r.id} className="card" style={{ cursor: "pointer" }}>
            {/* En-tête couleur selon type */}
            <div style={{
              padding: "10px 14px",
              background: r.statut === "Réalisé" ? "linear-gradient(90deg, rgba(26,122,26,0.15), transparent)" :
                          r.statut === "En cours" ? "linear-gradient(90deg, rgba(201,168,76,0.15), transparent)" :
                          "linear-gradient(90deg, rgba(74,159,212,0.1), transparent)",
              borderBottom: "1px solid var(--bdr)",
              display: "flex", justifyContent: "space-between", alignItems: "flex-start"
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                  <span style={{ fontSize: 16 }}>{ICONES_RENCONTRES[r.type] || "📌"}</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "var(--txm)", textTransform: "uppercase", letterSpacing: 0.8 }}>{r.type}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 12, color: "var(--tx)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.titre}</div>
              </div>
              <div style={{ display: "flex", gap: 4, marginLeft: 8, flexShrink: 0 }}>
                <Badge v={r.statut} />
              </div>
            </div>

            <div style={{ padding: "10px 14px" }}>
              {/* Infos rapides */}
              <div style={{ display: "flex", gap: 12, fontSize: 11, color: "var(--txm)", marginBottom: 8, flexWrap: "wrap" }}>
                <span>📅 {r.date}</span>
                {r.heure && <span>⏰ {r.heure}</span>}
                {r.effectif > 0 && <span>👥 {r.effectif}</span>}
                {r.recurrence && <span className="badge badge-gray" style={{ fontSize: 9 }}>{r.recurrence}</span>}
              </div>

              {/* Lieu */}
              {r.lieu && <div style={{ fontSize: 11, color: "var(--txm)", marginBottom: 4 }}>📍 {r.lieu}</div>}

              {/* Thème */}
              {r.theme && (
                <div style={{ fontSize: 12, borderLeft: "2px solid var(--g)", paddingLeft: 8, marginBottom: 6, color: "var(--tx)" }}>
                  {r.theme}
                  {r.texte && <span style={{ color: "var(--txm)" }}> — {r.texte}</span>}
                </div>
              )}

              {/* Responsable */}
              <div style={{ fontSize: 11, color: "var(--txd)", marginBottom: 8 }}>🎤 {r.responsable}</div>

              {/* Décisions (si présentes) */}
              {r.decisions && (
                <div style={{ background: "rgba(26,122,26,0.06)", border: "1px solid var(--bdr)", borderRadius: 6, padding: "6px 8px", fontSize: 11, marginBottom: 8 }}>
                  <span style={{ fontWeight: 800, color: "var(--gl)", fontSize: 10 }}>DÉCISIONS : </span>
                  <span style={{ color: "var(--txm)" }}>{r.decisions.substring(0, 80)}{r.decisions.length > 80 ? "..." : ""}</span>
                </div>
              )}

              {/* Actions */}
              <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                <button className="btn btn-ghost" style={{ padding: "4px 8px", fontSize: 11 }} onClick={() => { setDetailId(r.id); setModal("detail"); }}>👁️ Détail</button>
                <button className="btn btn-ghost" style={{ padding: "4px 8px", fontSize: 11 }} onClick={() => { setForm({ ...r }); setModal("form"); }}>✏️</button>
                <button className="btn btn-danger" style={{ padding: "4px 8px", fontSize: 11 }} onClick={() => del(r.id)}>🗑️</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Détail */}
      {modal === "detail" && detailItem && (
        <Modal title={`${ICONES_RENCONTRES[detailItem.type] || "📌"} ${detailItem.titre}`} onClose={() => setModal(null)}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
            {[
              ["Type", detailItem.type], ["Date", detailItem.date],
              ["Heure", detailItem.heure || "—"], ["Lieu", detailItem.lieu],
              ["Responsable", detailItem.responsable], ["Effectif", detailItem.effectif || "—"],
              ["Statut", detailItem.statut], ["Récurrence", detailItem.recurrence],
            ].map(([label, val]) => (
              <div key={label}>
                <div style={{ fontSize: 10, fontWeight: 800, color: "var(--txm)", textTransform: "uppercase", marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: 12, color: "var(--tx)", fontWeight: 600 }}>{val}</div>
              </div>
            ))}
          </div>

          {detailItem.theme && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "var(--txm)", textTransform: "uppercase", marginBottom: 4 }}>Thème / Texte</div>
              <div style={{ fontSize: 12, borderLeft: "2px solid var(--g)", paddingLeft: 8 }}>
                {detailItem.theme}{detailItem.texte && ` — ${detailItem.texte}`}
              </div>
            </div>
          )}

          {detailItem.ordre_du_jour && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "var(--txm)", textTransform: "uppercase", marginBottom: 4 }}>Ordre du jour</div>
              <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: 6, padding: 10, fontSize: 12, whiteSpace: "pre-wrap", color: "var(--tx)" }}>{detailItem.ordre_du_jour}</div>
            </div>
          )}

          {detailItem.decisions && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "var(--gl)", textTransform: "uppercase", marginBottom: 4 }}>✅ Décisions prises</div>
              <div style={{ background: "rgba(26,122,26,0.08)", border: "1px solid var(--bdr)", borderRadius: 6, padding: 10, fontSize: 12, whiteSpace: "pre-wrap", color: "var(--tx)" }}>{detailItem.decisions}</div>
            </div>
          )}

          {detailItem.notes && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "var(--txm)", textTransform: "uppercase", marginBottom: 4 }}>Notes</div>
              <div style={{ fontSize: 12, color: "var(--txm)", fontStyle: "italic" }}>{detailItem.notes}</div>
            </div>
          )}

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button className="btn btn-ghost" onClick={() => { setForm({ ...detailItem }); setModal("form"); }}>✏️ Modifier</button>
            <button className="btn btn-primary" onClick={() => setModal(null)}>Fermer</button>
          </div>
        </Modal>
      )}

      {/* Modal Formulaire */}
      {modal === "form" && (
        <Modal title={form.id ? "Modifier la rencontre" : "Nouvelle rencontre"} onClose={() => setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full">
              <label className="form-label">Titre *</label>
              <input className="form-input" value={form.titre} onChange={e => setForm(f => ({ ...f, titre: e.target.value }))} placeholder="Ex: Culte du soir — Mercredi 29 mars 2026" />
            </div>

            <div className="form-group">
              <label className="form-label">Type de rencontre *</label>
              <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {TYPES_RENCONTRES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Récurrence</label>
              <select className="form-select" value={form.recurrence} onChange={e => setForm(f => ({ ...f, recurrence: e.target.value }))}>
                {RECURRENCES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Date *</label>
              <input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>

            <div className="form-group">
              <label className="form-label">Heure</label>
              <input type="time" className="form-input" value={form.heure} onChange={e => setForm(f => ({ ...f, heure: e.target.value }))} />
            </div>

            <div className="form-group form-full">
              <label className="form-label">Lieu</label>
              <input className="form-input" value={form.lieu} onChange={e => setForm(f => ({ ...f, lieu: e.target.value }))} />
            </div>

            <div className="form-group form-full">
              <label className="form-label">Responsable / Animateur</label>
              <input className="form-input" value={form.responsable} onChange={e => setForm(f => ({ ...f, responsable: e.target.value }))} />
            </div>

            <div className="form-group">
              <label className="form-label">Thème</label>
              <input className="form-input" value={form.theme} onChange={e => setForm(f => ({ ...f, theme: e.target.value }))} placeholder="Thème principal" />
            </div>

            <div className="form-group">
              <label className="form-label">Texte biblique</label>
              <input className="form-input" value={form.texte} onChange={e => setForm(f => ({ ...f, texte: e.target.value }))} placeholder="Ex: Jean 14:6" />
            </div>

            <div className="form-group">
              <label className="form-label">Effectif présent</label>
              <input type="number" className="form-input" value={form.effectif} onChange={e => setForm(f => ({ ...f, effectif: Number(e.target.value) }))} />
            </div>

            <div className="form-group">
              <label className="form-label">Statut</label>
              <select className="form-select" value={form.statut} onChange={e => setForm(f => ({ ...f, statut: e.target.value }))}>
                <option>Planifié</option><option>En cours</option><option>Réalisé</option><option>Annulé</option><option>Reporté</option>
              </select>
            </div>

            <div className="form-group form-full">
              <label className="form-label">📋 Ordre du jour</label>
              <textarea className="form-textarea" value={form.ordre_du_jour} onChange={e => setForm(f => ({ ...f, ordre_du_jour: e.target.value }))} placeholder="1. Point 1&#10;2. Point 2&#10;3. Divers" style={{ minHeight: 80 }} />
            </div>

            <div className="form-group form-full">
              <label className="form-label">✅ Décisions prises / PV résumé</label>
              <textarea className="form-textarea" value={form.decisions} onChange={e => setForm(f => ({ ...f, decisions: e.target.value }))} placeholder="Résumé des décisions prises lors de la rencontre..." style={{ minHeight: 70 }} />
            </div>

            <div className="form-group form-full">
              <label className="form-label">Notes pastorales</label>
              <textarea className="form-textarea" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} style={{ minHeight: 60 }} />
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={save}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// ACTES PASTORAUX
// ═══════════════════════════════════════════════════════════════
const TYPES_ACTES = [
  "Baptême", "Mariage", "Funérailles / Deuil", "Dédicace d'enfant",
  "Sainte Cène", "Renouvellement de vœux", "Confirmation de foi",
  "Discipline ecclésiastique", "Restauration / Réconciliation",
  "Ordination / Consécration", "Installation de responsable", "Autre"
];

const ICONES_ACTES = {
  "Baptême": "💧", "Mariage": "💍", "Funérailles / Deuil": "🕊️",
  "Dédicace d'enfant": "👶", "Sainte Cène": "🍞",
  "Renouvellement de vœux": "🔄", "Confirmation de foi": "✝️",
  "Discipline ecclésiastique": "⚖️", "Restauration / Réconciliation": "🤝",
  "Ordination / Consécration": "🙌", "Installation de responsable": "👑", "Autre": "📌"
};

const defaultActe = () => ({
  id: null, type: "Baptême", date: today(),
  beneficiaire: "", conjoint: "", temoin1: "", temoin2: "",
  lieu: "AEECI Niangon-Attié", officiant: "Pasteur Marcel IRIÉ BI DOHOU",
  numeroRegistre: "", notes: "", statut: "Réalisé", documents: false
});

const ActesPastoraux = ({ data, setData, membres, toast }) => {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(defaultActe());
  const [filter, setFilter] = useState("Tous");
  const [search, setSearch] = useState("");

  const filtered = data.filter(a => {
    const q = search.toLowerCase();
    const matchQ = a.beneficiaire.toLowerCase().includes(q) || a.type.toLowerCase().includes(q) || a.numeroRegistre.toLowerCase().includes(q);
    const matchF = filter === "Tous" || a.type === filter;
    return matchQ && matchF;
  });

  const save = () => {
    if (!form.beneficiaire.trim()) return;
    if (!form.numeroRegistre.trim()) {
      const prefix = form.type.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, "X");
      const count = data.filter(a => a.type === form.type).length + 1;
      form.numeroRegistre = `${prefix}-2026-${String(count).padStart(3, "0")}`;
    }
    if (form.id) {
      setData(d => d.map(a => a.id === form.id ? form : a));
      toast("Acte pastoral mis à jour ✅");
    } else {
      setData(d => [...d, { ...form, id: uid() }]);
      toast("Acte pastoral enregistré ✅");
    }
    setModal(null);
  };

  const del = (id) => {
    if (confirm("Supprimer cet acte du registre ?")) {
      setData(d => d.filter(a => a.id !== id));
      toast("Acte supprimé");
    }
  };

  // Stats par type
  const statsParType = TYPES_ACTES.map(t => ({
    type: t, count: data.filter(a => a.type === t).length, icon: ICONES_ACTES[t]
  })).filter(s => s.count > 0);

  const needsConjoint = ["Mariage", "Renouvellement de vœux"].includes(form.type);
  const needsTemoins = ["Baptême", "Mariage", "Ordination / Consécration"].includes(form.type);

  return (
    <div>
      <div className="section-title">📜 Registre des Actes Pastoraux</div>

      {/* Stats rapides */}
      <div className="stats-row" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", marginBottom: 16 }}>
        <div className="stat-card">
          <div className="stat-icon">📜</div>
          <div className="stat-val">{data.length}</div>
          <div className="stat-lbl">Total actes</div>
        </div>
        {statsParType.slice(0, 4).map(s => (
          <div key={s.type} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-val">{s.count}</div>
            <div className="stat-lbl">{s.type}</div>
          </div>
        ))}
      </div>

      {/* Filtres + bouton */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        <input className="form-input" style={{ width: 220 }} placeholder="🔍 Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="form-select" style={{ width: 200 }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="Tous">Tous les types</option>
          {TYPES_ACTES.map(t => <option key={t}>{t}</option>)}
        </select>
        <button className="btn btn-primary" style={{ marginLeft: "auto" }} onClick={() => { setForm(defaultActe()); setModal("form"); }}>
          ➕ Nouvel acte
        </button>
        <span style={{ fontSize: 11, color: "var(--txm)" }}>{filtered.length} acte(s)</span>
      </div>

      {/* Tableau */}
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>N° Registre</th>
                <th>Type</th>
                <th>Bénéficiaire</th>
                <th>Date</th>
                <th>Lieu</th>
                <th>Officiant</th>
                <th>Statut</th>
                <th>Docs</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={9}>
                  <div className="empty"><div className="empty-icon">📜</div>Aucun acte enregistré</div>
                </td></tr>
              )}
              {filtered.map(a => (
                <tr key={a.id}>
                  <td style={{ fontFamily: "Cinzel, serif", fontSize: 11, color: "var(--gold)", fontWeight: 700 }}>
                    {a.numeroRegistre || "—"}
                  </td>
                  <td>
                    <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12 }}>
                      <span>{ICONES_ACTES[a.type] || "📌"}</span>
                      <span style={{ fontWeight: 700 }}>{a.type}</span>
                    </span>
                  </td>
                  <td style={{ fontWeight: 700 }}>
                    {a.beneficiaire}
                    {a.conjoint && <div style={{ fontSize: 10, color: "var(--txm)", fontWeight: 400 }}>& {a.conjoint}</div>}
                  </td>
                  <td style={{ color: "var(--txm)", fontSize: 11 }}>{a.date}</td>
                  <td style={{ fontSize: 11, color: "var(--txm)" }}>{a.lieu}</td>
                  <td style={{ fontSize: 11, color: "var(--txm)", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.officiant}</td>
                  <td><Badge v={a.statut} /></td>
                  <td style={{ textAlign: "center" }}>{a.documents ? "✅" : "⏳"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => { setForm({ ...a }); setModal("form"); }}>✏️</button>
                      <button className="btn btn-danger" style={{ padding: "4px 8px" }} onClick={() => del(a.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal formulaire */}
      {modal === "form" && (
        <Modal title={form.id ? `Modifier — ${form.type}` : "Nouvel acte pastoral"} onClose={() => setModal(null)}>
          <div className="form-grid">
            {/* Type */}
            <div className="form-group form-full">
              <label className="form-label">Type d'acte *</label>
              <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {TYPES_ACTES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>

            {/* Bénéficiaire */}
            <div className="form-group form-full">
              <label className="form-label">
                {needsConjoint ? "Époux / Bénéficiaire *" : "Bénéficiaire principal *"}
              </label>
              <input className="form-input" list="membres-acte"
                value={form.beneficiaire}
                onChange={e => setForm(f => ({ ...f, beneficiaire: e.target.value }))}
                placeholder="Nom complet" />
              <datalist id="membres-acte">{membres.map(m => <option key={m.id} value={m.nom} />)}</datalist>
            </div>

            {/* Conjoint (si mariage/renouvellement) */}
            {needsConjoint && (
              <div className="form-group form-full">
                <label className="form-label">Épouse / 2e bénéficiaire</label>
                <input className="form-input" list="membres-acte2"
                  value={form.conjoint}
                  onChange={e => setForm(f => ({ ...f, conjoint: e.target.value }))}
                  placeholder="Nom complet du conjoint" />
                <datalist id="membres-acte2">{membres.map(m => <option key={m.id} value={m.nom} />)}</datalist>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Date *</label>
              <input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>

            <div className="form-group">
              <label className="form-label">N° Registre</label>
              <input className="form-input" value={form.numeroRegistre}
                onChange={e => setForm(f => ({ ...f, numeroRegistre: e.target.value }))}
                placeholder="Auto-généré si vide" />
            </div>

            <div className="form-group form-full">
              <label className="form-label">Lieu</label>
              <input className="form-input" value={form.lieu} onChange={e => setForm(f => ({ ...f, lieu: e.target.value }))} />
            </div>

            <div className="form-group form-full">
              <label className="form-label">Officiant</label>
              <input className="form-input" value={form.officiant} onChange={e => setForm(f => ({ ...f, officiant: e.target.value }))} />
            </div>

            {/* Témoins */}
            {needsTemoins && (<>
              <div className="form-group">
                <label className="form-label">Témoin 1</label>
                <input className="form-input" list="membres-t1"
                  value={form.temoin1} onChange={e => setForm(f => ({ ...f, temoin1: e.target.value }))} />
                <datalist id="membres-t1">{membres.map(m => <option key={m.id} value={m.nom} />)}</datalist>
              </div>
              <div className="form-group">
                <label className="form-label">Témoin 2</label>
                <input className="form-input" list="membres-t2"
                  value={form.temoin2} onChange={e => setForm(f => ({ ...f, temoin2: e.target.value }))} />
                <datalist id="membres-t2">{membres.map(m => <option key={m.id} value={m.nom} />)}</datalist>
              </div>
            </>)}

            <div className="form-group">
              <label className="form-label">Statut</label>
              <select className="form-select" value={form.statut} onChange={e => setForm(f => ({ ...f, statut: e.target.value }))}>
                <option>Réalisé</option>
                <option>Planifié</option>
                <option>Reporté</option>
                <option>Annulé</option>
              </select>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, padding: "8px 0" }}>
              <input type="checkbox" id="docs" checked={form.documents}
                onChange={e => setForm(f => ({ ...f, documents: e.target.checked }))} />
              <label htmlFor="docs">📄 Documents remis au bénéficiaire</label>
            </div>

            <div className="form-group form-full">
              <label className="form-label">Notes pastorales</label>
              <textarea className="form-textarea" value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="Observations, contexte, préparation effectuée..." />
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={save}>💾 Enregistrer</button>
          </div>
        </Modal>
      )}
    </div>
  );
};


const NAV = [
  { section: "Principal", items: [
    { id: "dashboard", icon: "🏠", label: "Tableau de bord" },
    { id: "rapports", icon: "📊", label: "Rapports & Stats" },
  ]},
  { section: "Gestion Pastorale", items: [
    { id: "membres", icon: "👥", label: "Membres" },
    { id: "actes", icon: "📜", label: "Actes Pastoraux" },
    { id: "visites", icon: "🏡", label: "Visites pastorales" },
    { id: "counseling", icon: "🤝", label: "Counseling" },
    { id: "predications", icon: "📖", label: "Prédications" },
    { id: "rencontres", icon: "🌙", label: "Rencontres" },
    { id: "formation", icon: "🎓", label: "Formation" },
    { id: "cellules", icon: "🏘️", label: "Cellules" },
  ]},
  { section: "Administration", items: [
    { id: "finances", icon: "💰", label: "Finances" },
    { id: "activites", icon: "📅", label: "Activités" },
    { id: "objectifs", icon: "🎯", label: "Plan d'Action" },
  ]},
];

const PAGE_TITLES = {
  dashboard: "🏠 Tableau de bord", rapports: "📊 Rapports & Statistiques",
  membres: "👥 Registre des Membres", actes: "📜 Registre des Actes Pastoraux",
  visites: "🏡 Visites Pastorales", counseling: "🤝 Counseling",
  predications: "📖 Prédications & Homélies", rencontres: "🌙 Rencontres & Réunions",
  formation: "🎓 Formation Catéchétique", cellules: "🏘️ Suivi des Cellules",
  finances: "💰 Gestion Financière", activites: "📅 Activités",
  objectifs: "🎯 Plan d'Action 2026",
};

// ═══════════════════════════════════════════════════════════════
// APP ROOT
// ═══════════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [membres, setMembres] = useStore("pm_membres", SEED.membres);
  const [finances, setFinances] = useStore("pm_finances", SEED.finances);
  const [predications, setPredications] = useStore("pm_predications", SEED.predications);
  const [visites, setVisites] = useStore("pm_visites", SEED.visites);
  const [activites, setActivites] = useStore("pm_activites", SEED.activites);
  const [counselings, setCounselings] = useStore("pm_counselings", SEED.counselings);
  const [actes, setActes] = useStore("pm_actes", SEED.actes);
  const [rencontres, setRencontres] = useStore("pm_rencontres", SEED.rencontres);
  const [formations, setFormations] = useStore("pm_formations", SEED.formations);
  const [candidatsFormation, setCandidatsFormation] = useStore("pm_candidats_formation", SEED.candidatsFormation);
  const [cellules, setCellules] = useStore("pm_cellules", SEED.cellules);
  const [reunionsCellules, setReunionsCellules] = useStore("pm_reunions_cellules", SEED.reunionsCellules);
  const [objectifs, setObjectifs] = useStore("pm_objectifs", SEED.objectifs);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const dateStr = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        {/* ── SIDEBAR ── */}
        <aside className="sidebar">
          <div className="sidebar-logo">
            <div className="logo-shield">
              <div className="shield-icon">✟</div>
              <div className="logo-text">
                <h2>PASTORAL MANAGER</h2>
                <p>AEECI Niangon-Attié</p>
              </div>
            </div>
          </div>

          <nav className="sidebar-nav">
            {NAV.map(section => (
              <div key={section.section} className="nav-section">
                <div className="nav-section-label">{section.section}</div>
                {section.items.map(item => (
                  <div key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => setPage(item.id)}>
                    <span className="icon">{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <div style={{ fontFamily: "Cinzel", fontSize: 10, color: "var(--g)", fontWeight: 700, marginBottom: 3 }}>Pasteur Marcel IRIÉ BI DOHOU</div>
            <div>Thème 2026 :</div>
            <div style={{ fontStyle: "italic", color: "var(--gold)" }}>« Manifester la sagesse Divine »</div>
            <div style={{ color: "var(--g)" }}>Proverbes 24:3</div>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <div className="main">
          <div className="topbar">
            <span className="topbar-title">{PAGE_TITLES[page]}</span>
            <div className="topbar-right">
              <span className="topbar-date">📅 {dateStr}</span>
            </div>
          </div>

          <div className="content">
            {page === "dashboard" && <Dashboard membres={membres} finances={finances} predications={predications} visites={visites} activites={activites} objectifs={objectifs} actes={actes} rencontres={rencontres} formations={formations} cellules={cellules} />}
            {page === "rapports" && <Rapports membres={membres} finances={finances} predications={predications} visites={visites} activites={activites} />}
            {page === "membres" && <Membres data={membres} setData={setMembres} toast={showToast} />}
            {page === "finances" && <Finances data={finances} setData={setFinances} toast={showToast} />}
            {page === "predications" && <Predications data={predications} setData={setPredications} toast={showToast} />}
            {page === "visites" && <Visites data={visites} setData={setVisites} membres={membres} toast={showToast} />}
            {page === "actes" && <ActesPastoraux data={actes} setData={setActes} membres={membres} toast={showToast} />}
            {page === "rencontres" && <Rencontres data={rencontres} setData={setRencontres} toast={showToast} />}
            {page === "formation" && <FormationCatechetique formations={formations} setFormations={setFormations} candidats={candidatsFormation} setCandidats={setCandidatsFormation} membres={membres} toast={showToast} />}
            {page === "cellules" && <SuiviCellules cellules={cellules} setCellules={setCellules} reunions={reunionsCellules} setReunions={setReunionsCellules} toast={showToast} />}
            {page === "counseling" && <Counseling data={counselings} setData={setCounselings} membres={membres} toast={showToast} />}
            {page === "activites" && <Activites data={activites} setData={setActivites} toast={showToast} />}
            {page === "objectifs" && <Objectifs data={objectifs} setData={setObjectifs} toast={showToast} />}
          </div>
        </div>

        {toast && <div className="toast">✅ {toast}</div>}
      </div>
    </>
  );
}
