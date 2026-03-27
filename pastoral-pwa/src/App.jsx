import { useState, useEffect, useCallback, useRef } from "react";
import {
  DB, testConnection,
  fetchMembres, createMembre, updateMembre,
  fetchFinances, createFinance, updateFinance,
  fetchPredications, createPredication,
  fetchVisites, createVisite, updateVisite,
  deletePage
} from "./notionApi.js";

// ═══════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const fmt = (n) => Number(n || 0).toLocaleString("fr-FR");
const today = () => new Date().toISOString().split("T")[0];
const dateStr = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

// ─── LocalStorage fallback pour les modules sans base Notion encore ───
const useLocalStore = (key, init) => {
  const [data, setData] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; }
    catch { return init; }
  });
  const save = useCallback((v) => {
    const val = typeof v === "function" ? v(data) : v;
    setData(val);
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }, [key, data]);
  return [data, save];
};

// ═══════════════════════════════════════════════════════════════
// STYLES CSS
// ═══════════════════════════════════════════════════════════════
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Nunito:wght@300;400;600;700;800&display=swap');
:root{--g:#1A7A1A;--gl:#ADF2AB;--gd:#0c3a0c;--gm:#2a9d2a;--gold:#C9A84C;--goldl:#F0D080;--bg:#070e07;--bg2:#0d160d;--bg3:#111f11;--card:#0f1c0f;--cardh:#152215;--bdr:#1c331c;--bdr2:#244024;--tx:#e2f0e2;--txm:#7aaa7a;--txd:#4a6a4a;--red:#e05252;--orange:#d4843a;}
*{box-sizing:border-box;margin:0;padding:0;}
html,body{height:100%;overflow:hidden;-webkit-tap-highlight-color:transparent;}
.app{display:flex;height:100dvh;overflow:hidden;background:var(--bg);font-family:'Nunito',sans-serif;color:var(--tx);flex-direction:column;}

/* ── TOPBAR ── */
.topbar{height:56px;flex-shrink:0;background:var(--bg2);border-bottom:1px solid var(--bdr);display:flex;align-items:center;justify-content:space-between;padding:0 16px;gap:12px;}
.topbar-logo{display:flex;align-items:center;gap:9px;}
.shield{width:28px;height:32px;background:linear-gradient(160deg,var(--gl),var(--g));clip-path:polygon(0 0,100% 0,100% 70%,50% 100%,0 70%);display:flex;align-items:center;justify-content:center;font-size:12px;color:#fff;font-weight:900;flex-shrink:0;}
.topbar-title{font-family:'Cinzel',serif;font-size:13px;font-weight:700;color:var(--gl);line-height:1.2;}
.topbar-sub{font-size:9px;color:var(--txm);}
.topbar-right{display:flex;align-items:center;gap:8px;}
.conn-badge{font-size:10px;padding:3px 8px;border-radius:10px;font-weight:700;border:1px solid;}
.conn-ok{background:rgba(26,122,26,0.15);color:var(--gl);border-color:var(--bdr);}
.conn-err{background:rgba(224,82,82,0.15);color:#ff9090;border-color:rgba(224,82,82,0.3);}
.conn-loading{background:rgba(201,168,76,0.15);color:var(--goldl);border-color:rgba(201,168,76,0.3);}

/* ── CONTENU PRINCIPAL ── */
.main{flex:1;display:flex;overflow:hidden;}

/* ── SIDEBAR (desktop) ── */
.sidebar{width:200px;flex-shrink:0;background:var(--bg2);border-right:1px solid var(--bdr);display:flex;flex-direction:column;overflow-y:auto;scrollbar-width:none;}
@media(max-width:700px){.sidebar{display:none;}}
.nav-section-label{font-size:9px;font-weight:800;color:var(--txd);text-transform:uppercase;letter-spacing:1.5px;padding:10px 14px 4px;}
.nav-item{display:flex;align-items:center;gap:8px;padding:8px 14px;cursor:pointer;font-size:12px;font-weight:600;color:var(--txm);border-left:2px solid transparent;transition:all 0.15s;margin-right:6px;border-radius:0 6px 6px 0;}
.nav-item:hover{color:var(--tx);background:rgba(26,122,26,0.08);}
.nav-item.active{color:var(--gl);background:rgba(26,122,26,0.15);border-left-color:var(--g);}
.nav-icon{font-size:14px;flex-shrink:0;}

/* ── CONTENU PAGE ── */
.content{flex:1;overflow-y:auto;padding:16px;scrollbar-width:thin;scrollbar-color:var(--bdr) transparent;}

/* ── BOTTOM NAV (mobile) ── */
.bottom-nav{display:none;height:60px;flex-shrink:0;background:var(--bg2);border-top:1px solid var(--bdr);padding:0 4px;padding-bottom:env(safe-area-inset-bottom);}
@media(max-width:700px){.bottom-nav{display:flex;align-items:center;justify-content:space-around;}}
.bnav-item{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 8px;cursor:pointer;border-radius:8px;transition:all 0.15s;font-size:10px;font-weight:700;color:var(--txm);min-width:44px;}
.bnav-item.active{color:var(--gl);background:rgba(26,122,26,0.12);}
.bnav-icon{font-size:20px;}

/* ── CARDS ── */
.stats-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:16px;}
.stat-card{background:var(--card);border:1px solid var(--bdr);border-radius:12px;padding:14px;position:relative;overflow:hidden;transition:all 0.2s;}
.stat-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--g),var(--gl));}
.stat-icon{font-size:20px;margin-bottom:6px;}
.stat-val{font-family:'Cinzel',serif;font-size:20px;font-weight:700;color:var(--gl);line-height:1;margin-bottom:2px;}
.stat-lbl{font-size:10px;color:var(--txm);font-weight:700;text-transform:uppercase;letter-spacing:0.8px;}
.stat-sub{font-size:10px;color:var(--txd);margin-top:2px;font-style:italic;}
.card{background:var(--card);border:1px solid var(--bdr);border-radius:12px;overflow:hidden;margin-bottom:14px;}
.card-head{padding:11px 14px;border-bottom:1px solid var(--bdr);display:flex;align-items:center;justify-content:space-between;background:linear-gradient(90deg,rgba(26,122,26,0.08),transparent);}
.card-title{font-family:'Cinzel',serif;font-size:12px;font-weight:600;color:var(--gl);display:flex;align-items:center;gap:6px;}
.card-body{padding:12px 14px;}

/* ── BUTTONS ── */
.btn{display:inline-flex;align-items:center;gap:5px;padding:7px 13px;border-radius:7px;border:none;cursor:pointer;font-family:'Nunito',sans-serif;font-size:12px;font-weight:700;transition:all 0.15s;}
.btn-primary{background:linear-gradient(135deg,var(--g),var(--gm));color:#fff;box-shadow:0 2px 8px rgba(26,122,26,0.3);}
.btn-primary:hover{box-shadow:0 4px 14px rgba(26,122,26,0.45);transform:translateY(-1px);}
.btn-primary:disabled{opacity:0.5;cursor:not-allowed;transform:none;}
.btn-ghost{background:rgba(173,242,171,0.08);color:var(--gl);border:1px solid var(--bdr);}
.btn-ghost:hover{background:rgba(173,242,171,0.16);border-color:var(--g);}
.btn-danger{background:rgba(224,82,82,0.15);color:var(--red);border:1px solid rgba(224,82,82,0.3);}
.btn-sm{padding:4px 8px;font-size:11px;}

/* ── FORMS ── */
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;}
.form-full{grid-column:1/-1;}
.form-group{display:flex;flex-direction:column;gap:4px;}
.form-label{font-size:10px;font-weight:800;color:var(--txm);text-transform:uppercase;letter-spacing:0.8px;}
.form-input,.form-select,.form-textarea{background:rgba(0,0,0,0.3);border:1px solid var(--bdr);border-radius:7px;padding:7px 10px;color:var(--tx);font-family:'Nunito',sans-serif;font-size:13px;transition:border-color 0.15s;width:100%;}
.form-input:focus,.form-select:focus,.form-textarea:focus{outline:none;border-color:var(--g);box-shadow:0 0 0 3px rgba(26,122,26,0.12);}
.form-select option{background:#111f11;}
.form-textarea{resize:vertical;min-height:70px;}
@media(max-width:600px){.form-grid{grid-template-columns:1fr;}}

/* ── TABLE ── */
.table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;}
table{width:100%;border-collapse:collapse;font-size:12px;}
thead tr{background:rgba(26,122,26,0.1);}
th{padding:8px 10px;text-align:left;font-size:10px;font-weight:800;color:var(--txm);text-transform:uppercase;letter-spacing:0.8px;border-bottom:1px solid var(--bdr);white-space:nowrap;}
td{padding:8px 10px;border-bottom:1px solid rgba(255,255,255,0.03);color:var(--tx);}
tbody tr:hover{background:rgba(26,122,26,0.05);}
tbody tr:last-child td{border-bottom:none;}

/* ── BADGES ── */
.badge{display:inline-flex;align-items:center;padding:2px 7px;border-radius:10px;font-size:10px;font-weight:700;}
.bg{background:rgba(26,122,26,0.2);color:var(--gl);border:1px solid rgba(26,122,26,0.3);}
.bo{background:rgba(201,168,76,0.2);color:var(--goldl);border:1px solid rgba(201,168,76,0.3);}
.br{background:rgba(224,82,82,0.2);color:#ff9090;border:1px solid rgba(224,82,82,0.3);}
.bb{background:rgba(74,159,212,0.2);color:#90ccff;border:1px solid rgba(74,159,212,0.3);}
.bw{background:rgba(255,255,255,0.05);color:var(--txm);border:1px solid var(--bdr);}

/* ── MODAL ── */
.modal-bg{position:fixed;inset:0;background:rgba(0,0,0,0.75);display:flex;align-items:flex-end;justify-content:center;z-index:100;backdrop-filter:blur(4px);}
@media(min-width:600px){.modal-bg{align-items:center;}}
.modal{background:var(--bg3);border:1px solid var(--bdr2);border-radius:16px 16px 0 0;width:100%;max-width:540px;max-height:90dvh;overflow-y:auto;box-shadow:0 -8px 40px rgba(0,0,0,0.6);}
@media(min-width:600px){.modal{border-radius:14px;}}
.modal-head{padding:14px 18px;border-bottom:1px solid var(--bdr);display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;background:var(--bg3);z-index:1;}
.modal-title{font-family:'Cinzel',serif;font-size:13px;font-weight:600;color:var(--gl);}
.modal-close{width:28px;height:28px;border-radius:7px;border:1px solid var(--bdr);background:transparent;color:var(--txm);cursor:pointer;font-size:18px;display:flex;align-items:center;justify-content:center;}
.modal-body{padding:14px 18px;}

/* ── MISC ── */
.section-title{font-family:'Cinzel',serif;font-size:15px;font-weight:600;color:var(--gl);margin-bottom:16px;display:flex;align-items:center;gap:8px;}
.section-title::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,var(--bdr),transparent);}
.empty{text-align:center;padding:28px 16px;color:var(--txd);font-size:13px;}
.empty-icon{font-size:30px;margin-bottom:8px;}
.progress{height:5px;background:rgba(255,255,255,0.05);border-radius:3px;overflow:hidden;}
.progress-fill{height:100%;border-radius:3px;transition:width 0.6s ease;}
.pg-g{background:linear-gradient(90deg,var(--g),var(--gl));}
.pg-o{background:linear-gradient(90deg,var(--goldd,#8a6e2a),var(--gold));}
.pg-r{background:linear-gradient(90deg,#a02020,var(--red));}
.divider{border:none;border-top:1px solid var(--bdr);margin:12px 0;}
.spinner{display:inline-block;width:16px;height:16px;border:2px solid var(--bdr);border-top-color:var(--g);border-radius:50%;animation:spin 0.7s linear infinite;}
@keyframes spin{to{transform:rotate(360deg);}}
.toast{position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,var(--g),var(--gm));color:#fff;padding:10px 18px;border-radius:10px;font-size:13px;font-weight:700;box-shadow:0 4px 20px rgba(26,122,26,0.5);z-index:200;white-space:nowrap;animation:fadeUp 0.25s ease;}
@media(min-width:700px){.toast{bottom:20px;}}
@keyframes fadeUp{from{opacity:0;transform:translateX(-50%) translateY(10px);}to{opacity:1;transform:translateX(-50%) translateY(0);}}
.loading-screen{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100dvh;gap:16px;background:var(--bg);}
.loading-screen .shield{width:48px;height:54px;font-size:20px;}
.sync-btn{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--txm);cursor:pointer;background:none;border:none;font-family:'Nunito',sans-serif;}
.sync-btn:hover{color:var(--gl);}
`;

// ═══════════════════════════════════════════════════════════════
// BADGE COMPONENT
// ═══════════════════════════════════════════════════════════════
const BADGE_MAP = {
  "Réalisé":"bg","Effectuée":"bg","Prêchée":"bg","Payé":"bg","Recette":"bg","Membre actif":"bg","Active":"bg","Diplômé":"bg","Terminé":"bg",
  "En cours":"bo","Planifié":"bb","Suivi en cours":"bo","Nouveau converti":"bo","En création":"bo",
  "Dépense":"br","Annulée":"br","Absent":"br","Abandonné":"br",
  "Ancien/Diacre/Diaconesse":"bb","Responsable de mouvement":"bb",
};
const Badge = ({ v }) => <span className={`badge ${BADGE_MAP[v]||"bw"}`}>{v}</span>;

// ═══════════════════════════════════════════════════════════════
// MODAL COMPONENT
// ═══════════════════════════════════════════════════════════════
const Modal = ({ title, onClose, children }) => (
  <div className="modal-bg" onClick={e => e.target===e.currentTarget&&onClose()}>
    <div className="modal">
      <div className="modal-head">
        <span className="modal-title">{title}</span>
        <button className="modal-close" onClick={onClose}>×</button>
      </div>
      <div className="modal-body">{children}</div>
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════
// PROGRESS BAR
// ═══════════════════════════════════════════════════════════════
const PBar = ({ val, max, color="g" }) => (
  <div className="progress">
    <div className={`progress-fill pg-${color}`} style={{width:`${Math.min(100,Math.round((val/Math.max(max,1))*100))}%`}}/>
  </div>
);

// ═══════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════
const Dashboard = ({ membres, finances, predications, visites, activites, actes, rencontres }) => {
  const totalR = finances.filter(f=>f.type==="Recette").reduce((s,f)=>s+Number(f.montant),0);
  const totalD = finances.filter(f=>f.type==="Dépense").reduce((s,f)=>s+Number(f.montant),0);
  const solde = totalR - totalD;
  const budgetT1 = 2607000;

  return (
    <div>
      <div className="section-title">🏠 Vue d'ensemble 2026</div>
      <div className="stats-row">
        {[
          {icon:"👥",val:membres.length,lbl:"Membres",sub:`${membres.filter(m=>m.statut==="Membre actif").length} actifs`},
          {icon:"📖",val:predications.length,lbl:"Prédications",sub:"T1 2026"},
          {icon:"🏡",val:visites.filter(v=>v.statut==="Effectuée").length,lbl:"Visites",sub:"Effectuées"},
          {icon:"📜",val:actes.length,lbl:"Actes pastoraux",sub:""},
          {icon:"💰",val:`${fmt(Math.round(totalR/1000))}K`,lbl:"Recettes FCFA",sub:`Solde: ${solde>=0?"+":""}${fmt(solde)}`},
          {icon:"🎯",val:`${Math.round((totalR/budgetT1)*100)}%`,lbl:"Budget T1",sub:fmt(budgetT1)+" prévu"},
        ].map(s=>(
          <div key={s.lbl} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-val">{s.val}</div>
            <div className="stat-lbl">{s.lbl}</div>
            {s.sub&&<div className="stat-sub">{s.sub}</div>}
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
        <div className="card">
          <div className="card-head"><span className="card-title">📅 Activités récentes</span></div>
          <div className="card-body">
            {activites.slice(-4).reverse().map(a=>(
              <div key={a.id||a._id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:"1px solid rgba(255,255,255,0.03)",fontSize:12}}>
                <span style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{a.titre}</span>
                <Badge v={a.statut}/>
              </div>
            ))}
            {activites.length===0&&<div className="empty"><div className="empty-icon">📅</div>Aucune activité</div>}
          </div>
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">🏡 Visites récentes</span></div>
          <div className="card-body">
            {visites.slice(-4).reverse().map(v=>(
              <div key={v.id||v._id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:"1px solid rgba(255,255,255,0.03)",fontSize:12}}>
                <span style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{v.membre}</span>
                <span style={{fontSize:10,color:"var(--txm)"}}>{v.date}</span>
              </div>
            ))}
            {visites.length===0&&<div className="empty"><div className="empty-icon">🏡</div>Aucune visite</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// MEMBRES
// ═══════════════════════════════════════════════════════════════
const defMembre = () => ({_id:null,nom:"",tel:"",sexe:"Homme",situation:"Célibataire",quartier:"",statut:"Nouveau converti",integration:today(),mouvement:"",depotFoi:false,baptise:false,notes:""});

const Membres = ({ data, setData, loading, onSync, toast }) => {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(defMembre());
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = data.filter(m => m.nom?.toLowerCase().includes(search.toLowerCase()) || m.quartier?.toLowerCase().includes(search.toLowerCase()));

  const save = async () => {
    if (!form.nom.trim()) return;
    setSaving(true);
    try {
      if (form._id) {
        await updateMembre(form._id, form);
        setData(d => d.map(m => m._id===form._id ? form : m));
        toast("Membre mis à jour ✅ (Notion)");
      } else {
        const res = await createMembre(form);
        setData(d => [...d, {...form, _id: res.id}]);
        toast("Membre ajouté ✅ (Notion)");
      }
      setModal(null);
    } catch(e) {
      toast("❌ Erreur : "+e.message);
    }
    setSaving(false);
  };

  const del = async (m) => {
    if (!confirm(`Supprimer ${m.nom} ?`)) return;
    try {
      if (m._id) await deletePage(m._id);
      setData(d => d.filter(x => x._id!==m._id));
      toast("Supprimé");
    } catch(e) { toast("❌ "+e.message); }
  };

  return (
    <div>
      <div className="section-title">👥 Registre des Membres</div>
      <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
        <input className="form-input" style={{flex:1,minWidth:160}} placeholder="🔍 Rechercher..." value={search} onChange={e=>setSearch(e.target.value)}/>
        <button className="btn btn-ghost btn-sm" onClick={onSync} disabled={loading}>{loading?<span className="spinner"/>:"🔄"} Sync</button>
        <button className="btn btn-primary btn-sm" onClick={()=>{setForm(defMembre());setModal("form");}}>➕ Ajouter</button>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Nom</th><th>Téléphone</th><th>Quartier</th><th>Statut</th><th>Baptisé</th><th></th></tr></thead>
            <tbody>
              {loading&&<tr><td colSpan={6}><div className="empty"><span className="spinner"/></div></td></tr>}
              {!loading&&filtered.length===0&&<tr><td colSpan={6}><div className="empty"><div className="empty-icon">👥</div>Aucun membre</div></td></tr>}
              {filtered.map(m=>(
                <tr key={m._id||m.nom}>
                  <td style={{fontWeight:700}}>{m.nom}</td>
                  <td style={{color:"var(--txm)",fontSize:11}}>{m.tel}</td>
                  <td style={{fontSize:11}}>{m.quartier}</td>
                  <td><Badge v={m.statut}/></td>
                  <td>{m.baptise?"✅":"⏳"}</td>
                  <td>
                    <div style={{display:"flex",gap:4}}>
                      <button className="btn btn-ghost btn-sm" onClick={()=>{setForm({...m});setModal("form");}}>✏️</button>
                      <button className="btn btn-danger btn-sm" onClick={()=>del(m)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal==="form"&&(
        <Modal title={form._id?"Modifier le membre":"Nouveau membre"} onClose={()=>setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Nom complet *</label><input className="form-input" value={form.nom} onChange={e=>setForm(f=>({...f,nom:e.target.value}))} placeholder="NOM Prénom(s)"/></div>
            <div className="form-group"><label className="form-label">Téléphone</label><input className="form-input" value={form.tel} onChange={e=>setForm(f=>({...f,tel:e.target.value}))} placeholder="+225 07..."/></div>
            <div className="form-group"><label className="form-label">Sexe</label><select className="form-select" value={form.sexe} onChange={e=>setForm(f=>({...f,sexe:e.target.value}))}><option>Homme</option><option>Femme</option></select></div>
            <div className="form-group"><label className="form-label">Situation</label><select className="form-select" value={form.situation} onChange={e=>setForm(f=>({...f,situation:e.target.value}))}><option>Célibataire</option><option>Marié(e)</option><option>Veuf/Veuve</option><option>Divorcé(e)</option></select></div>
            <div className="form-group"><label className="form-label">Quartier</label><input className="form-input" value={form.quartier} onChange={e=>setForm(f=>({...f,quartier:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={form.statut} onChange={e=>setForm(f=>({...f,statut:e.target.value}))}>{["Nouveau converti","Membre actif","Membre en formation","Ancien/Diacre/Diaconesse","Responsable de mouvement","Absent"].map(s=><option key={s}>{s}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Date d'intégration</label><input type="date" className="form-input" value={form.integration} onChange={e=>setForm(f=>({...f,integration:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Mouvement</label><select className="form-select" value={form.mouvement} onChange={e=>setForm(f=>({...f,mouvement:e.target.value}))}><option value="">— Aucun —</option>{["J-AEECI","UF-AEECI","ME-AEECI","CFL-AEECI","EB-AEECI"].map(s=><option key={s}>{s}</option>)}</select></div>
            <div className="form-group form-full"><label className="form-label">Notes pastorales</label><textarea className="form-textarea" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/></div>
            <div style={{display:"flex",gap:16,padding:"4px 0",fontSize:13}}>
              <label style={{display:"flex",alignItems:"center",gap:6,cursor:"pointer"}}><input type="checkbox" checked={form.depotFoi} onChange={e=>setForm(f=>({...f,depotFoi:e.target.checked}))}/>Dépôt de foi</label>
              <label style={{display:"flex",alignItems:"center",gap:6,cursor:"pointer"}}><input type="checkbox" checked={form.baptise} onChange={e=>setForm(f=>({...f,baptise:e.target.checked}))}/>Baptisé(e)</label>
            </div>
          </div>
          <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
            <button className="btn btn-ghost" onClick={()=>setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving?<><span className="spinner"/> Envoi Notion...</>:"💾 Enregistrer → Notion"}</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// FINANCES
// ═══════════════════════════════════════════════════════════════
const defFin = () => ({_id:null,libelle:"",type:"Recette",categorie:"Offrandes",montant:"",date:today(),trimestre:"T1 - Jan/Mars",mode:"Espèces",statut:"Payé",responsable:"Trésorier AEECI Niangon-Attié",notes:""});

const Finances = ({ data, setData, loading, onSync, toast }) => {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(defFin());
  const [tab, setTab] = useState("tout");
  const [saving, setSaving] = useState(false);

  const filtered = tab==="tout" ? data : data.filter(f=>f.type===(tab==="recettes"?"Recette":"Dépense"));
  const totalR = data.filter(f=>f.type==="Recette").reduce((s,f)=>s+Number(f.montant),0);
  const totalD = data.filter(f=>f.type==="Dépense").reduce((s,f)=>s+Number(f.montant),0);

  const save = async () => {
    if (!form.libelle.trim()||!form.montant) return;
    setSaving(true);
    try {
      const fData = {...form, montant: Number(form.montant)};
      if (form._id) {
        await updateFinance(form._id, fData);
        setData(d=>d.map(x=>x._id===form._id?fData:x));
        toast("Transaction mise à jour ✅ (Notion)");
      } else {
        const res = await createFinance(fData);
        setData(d=>[...d,{...fData,_id:res.id}]);
        toast("Transaction enregistrée ✅ (Notion)");
      }
      setModal(null);
    } catch(e) { toast("❌ "+e.message); }
    setSaving(false);
  };

  const del = async (f) => {
    if (!confirm("Supprimer cette transaction ?")) return;
    try {
      if (f._id) await deletePage(f._id);
      setData(d=>d.filter(x=>x._id!==f._id));
      toast("Supprimée");
    } catch(e) { toast("❌ "+e.message); }
  };

  return (
    <div>
      <div className="section-title">💰 Gestion Financière</div>
      <div className="stats-row" style={{gridTemplateColumns:"1fr 1fr 1fr"}}>
        <div className="stat-card"><div className="stat-icon">📈</div><div className="stat-val" style={{fontSize:16}}>{fmt(totalR)}</div><div className="stat-lbl">Recettes FCFA</div></div>
        <div className="stat-card"><div className="stat-icon">📉</div><div className="stat-val" style={{fontSize:16,color:"var(--red)"}}>{fmt(totalD)}</div><div className="stat-lbl">Dépenses FCFA</div></div>
        <div className="stat-card"><div className="stat-icon">{totalR-totalD>=0?"✅":"⚠️"}</div><div className="stat-val" style={{fontSize:16,color:totalR-totalD>=0?"var(--gl)":"var(--red)"}}>{totalR-totalD>=0?"+":""}{fmt(totalR-totalD)}</div><div className="stat-lbl">Solde FCFA</div></div>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap",alignItems:"center"}}>
        <div style={{display:"flex",gap:4,background:"rgba(0,0,0,0.2)",padding:4,borderRadius:8,border:"1px solid var(--bdr)"}}>
          {[["tout","Tout"],["recettes","Recettes"],["depenses","Dépenses"]].map(([v,l])=>(
            <button key={v} className="btn btn-sm" style={{background:tab===v?"linear-gradient(135deg,var(--g),var(--gm))":"transparent",color:tab===v?"#fff":"var(--txm)"}} onClick={()=>setTab(v)}>{l}</button>
          ))}
        </div>
        <button className="btn btn-ghost btn-sm" onClick={onSync} disabled={loading}>{loading?<span className="spinner"/>:"🔄"} Sync</button>
        <button className="btn btn-primary btn-sm" style={{marginLeft:"auto"}} onClick={()=>{setForm(defFin());setModal("form");}}>➕ Nouvelle</button>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Libellé</th><th>Type</th><th>Montant</th><th>Date</th><th>Mode</th><th>Statut</th><th></th></tr></thead>
            <tbody>
              {loading&&<tr><td colSpan={7}><div className="empty"><span className="spinner"/></div></td></tr>}
              {!loading&&filtered.length===0&&<tr><td colSpan={7}><div className="empty"><div className="empty-icon">💸</div>Aucune transaction</div></td></tr>}
              {filtered.map(f=>(
                <tr key={f._id||f.libelle}>
                  <td style={{fontWeight:700,maxWidth:160,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{f.libelle}</td>
                  <td><Badge v={f.type}/></td>
                  <td style={{fontWeight:700,color:f.type==="Recette"?"var(--gl)":"var(--red)"}}>{fmt(f.montant)}</td>
                  <td style={{color:"var(--txm)",fontSize:11}}>{f.date}</td>
                  <td style={{fontSize:11}}>{f.mode}</td>
                  <td><Badge v={f.statut}/></td>
                  <td>
                    <div style={{display:"flex",gap:4}}>
                      <button className="btn btn-ghost btn-sm" onClick={()=>{setForm({...f});setModal("form");}}>✏️</button>
                      <button className="btn btn-danger btn-sm" onClick={()=>del(f)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {modal==="form"&&(
        <Modal title={form._id?"Modifier":"Nouvelle transaction"} onClose={()=>setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Libellé *</label><input className="form-input" value={form.libelle} onChange={e=>setForm(f=>({...f,libelle:e.target.value}))} placeholder="Ex: Dîmes dim. 29 mars 2026"/></div>
            <div className="form-group"><label className="form-label">Type</label><select className="form-select" value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}><option>Recette</option><option>Dépense</option><option>Don</option></select></div>
            <div className="form-group"><label className="form-label">Catégorie</label><select className="form-select" value={form.categorie} onChange={e=>setForm(f=>({...f,categorie:e.target.value}))}>{["Dîmes","Offrandes","Offrandes spéciales","Contribution nationale","Charges Pasteur","Charges Église","Frais d'activité","Solidarité régionale","Construction","Divers"].map(c=><option key={c}>{c}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Montant (FCFA) *</label><input type="number" className="form-input" value={form.montant} onChange={e=>setForm(f=>({...f,montant:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Trimestre</label><select className="form-select" value={form.trimestre} onChange={e=>setForm(f=>({...f,trimestre:e.target.value}))}><option>T1 - Jan/Mars</option><option>T2 - Avr/Juin</option><option>T3 - Juil/Sept</option><option>T4 - Oct/Déc</option></select></div>
            <div className="form-group"><label className="form-label">Mode</label><select className="form-select" value={form.mode} onChange={e=>setForm(f=>({...f,mode:e.target.value}))}><option>Espèces</option><option>Mobile Money</option><option>Virement</option><option>Chèque</option></select></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={form.statut} onChange={e=>setForm(f=>({...f,statut:e.target.value}))}><option>Payé</option><option>En attente</option><option>Partiel</option><option>Annulé</option></select></div>
            <div className="form-group form-full"><label className="form-label">Notes</label><input className="form-input" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/></div>
          </div>
          <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
            <button className="btn btn-ghost" onClick={()=>setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving?<><span className="spinner"/> Notion...</>:"💾 → Notion"}</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// VISITES
// ═══════════════════════════════════════════════════════════════
const defVisite = () => ({_id:null,objet:"",membre:"",date:today(),type:"Visite à domicile",motif:"Encouragement",lieu:"",duree:45,prier:true,statut:"Planifiée",compte_rendu:"",actions:"",prochain:""});

const Visites = ({ data, setData, membres, loading, onSync, toast }) => {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(defVisite());
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!form.membre.trim()) return;
    setSaving(true);
    try {
      if (form._id) {
        await updateVisite(form._id, form);
        setData(d=>d.map(v=>v._id===form._id?form:v));
        toast("Visite mise à jour ✅ (Notion)");
      } else {
        const res = await createVisite(form);
        setData(d=>[...d,{...form,_id:res.id}]);
        toast("Visite enregistrée ✅ (Notion)");
      }
      setModal(null);
    } catch(e) { toast("❌ "+e.message); }
    setSaving(false);
  };

  const del = async (v) => {
    if (!confirm("Supprimer ?")) return;
    try {
      if (v._id) await deletePage(v._id);
      setData(d=>d.filter(x=>x._id!==v._id));
      toast("Supprimée");
    } catch(e) { toast("❌ "+e.message); }
  };

  return (
    <div>
      <div className="section-title">🏡 Visites Pastorales</div>
      <div style={{display:"flex",gap:8,marginBottom:12}}>
        <button className="btn btn-ghost btn-sm" onClick={onSync} disabled={loading}>{loading?<span className="spinner"/>:"🔄"} Sync</button>
        <button className="btn btn-primary btn-sm" style={{marginLeft:"auto"}} onClick={()=>{setForm(defVisite());setModal("form");}}>➕ Nouvelle visite</button>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Membre</th><th>Date</th><th>Type</th><th>Motif</th><th>Statut</th><th>Prochain</th><th></th></tr></thead>
            <tbody>
              {loading&&<tr><td colSpan={7}><div className="empty"><span className="spinner"/></div></td></tr>}
              {!loading&&data.length===0&&<tr><td colSpan={7}><div className="empty"><div className="empty-icon">🏡</div>Aucune visite</div></td></tr>}
              {data.map(v=>(
                <tr key={v._id||v.membre}>
                  <td style={{fontWeight:700}}>{v.membre}</td>
                  <td style={{color:"var(--txm)",fontSize:11}}>{v.date}</td>
                  <td style={{fontSize:11}}>{v.type}</td>
                  <td><span className="badge bw">{v.motif}</span></td>
                  <td><Badge v={v.statut}/></td>
                  <td style={{color:v.prochain&&v.prochain<=today()?"var(--orange)":"var(--txm)",fontSize:11}}>{v.prochain||"—"}</td>
                  <td>
                    <div style={{display:"flex",gap:4}}>
                      <button className="btn btn-ghost btn-sm" onClick={()=>{setForm({...v});setModal("form");}}>✏️</button>
                      <button className="btn btn-danger btn-sm" onClick={()=>del(v)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {modal==="form"&&(
        <Modal title={form._id?"Modifier la visite":"Nouvelle visite"} onClose={()=>setModal(null)}>
          <div className="form-grid">
            <div className="form-group form-full"><label className="form-label">Membre visité *</label>
              <input className="form-input" list="mbr-list" value={form.membre} onChange={e=>setForm(f=>({...f,membre:e.target.value}))} placeholder="Nom du membre"/>
              <datalist id="mbr-list">{membres.map(m=><option key={m._id||m.nom} value={m.nom}/>)}</datalist>
            </div>
            <div className="form-group form-full"><label className="form-label">Objet</label><input className="form-input" value={form.objet} onChange={e=>setForm(f=>({...f,objet:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-input" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Type</label><select className="form-select" value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>{["Visite à domicile","Visite à l'hôpital","Visite de deuil","Visite de counseling","Visite d'encouragement"].map(t=><option key={t}>{t}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Motif</label><select className="form-select" value={form.motif} onChange={e=>setForm(f=>({...f,motif:e.target.value}))}>{["Maladie","Deuil","Problème conjugal","Problème familial","Encouragement","Suivi spirituel","Discipline"].map(t=><option key={t}>{t}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Lieu</label><input className="form-input" value={form.lieu} onChange={e=>setForm(f=>({...f,lieu:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={form.statut} onChange={e=>setForm(f=>({...f,statut:e.target.value}))}><option>Planifiée</option><option>Effectuée</option><option>Annulée</option><option>À reprogrammer</option></select></div>
            <div className="form-group"><label className="form-label">Prochain contact</label><input type="date" className="form-input" value={form.prochain} onChange={e=>setForm(f=>({...f,prochain:e.target.value}))}/></div>
            <div style={{display:"flex",alignItems:"center",gap:6,fontSize:13}}><input type="checkbox" checked={form.prier} onChange={e=>setForm(f=>({...f,prier:e.target.checked}))}/>Prière effectuée</div>
            <div className="form-group form-full"><label className="form-label">Compte rendu</label><textarea className="form-textarea" value={form.compte_rendu} onChange={e=>setForm(f=>({...f,compte_rendu:e.target.value}))}/></div>
            <div className="form-group form-full"><label className="form-label">Actions de suivi</label><input className="form-input" value={form.actions} onChange={e=>setForm(f=>({...f,actions:e.target.value}))}/></div>
          </div>
          <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
            <button className="btn btn-ghost" onClick={()=>setModal(null)}>Annuler</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving?<><span className="spinner"/> Notion...</>:"💾 → Notion"}</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// CONFIGURATION
// ═══════════════════════════════════════════════════════════════
const Config = ({ connexion }) => (
  <div>
    <div className="section-title">⚙️ Configuration</div>
    <div className="card">
      <div className="card-head"><span className="card-title">🔗 Connexion Notion</span></div>
      <div className="card-body">
        <div style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid rgba(255,255,255,0.03)",fontSize:13}}>
          <span style={{color:"var(--txm)"}}>Statut</span>
          <span style={{fontWeight:700,color:connexion.ok?"var(--gl)":"var(--red)"}}>
            {connexion.loading?"⏳ Vérification...":connexion.ok?"✅ Connecté":"❌ Non connecté"}
          </span>
        </div>
        {connexion.ok&&<div style={{display:"flex",justifyContent:"space-between",padding:"8px 0",fontSize:13}}>
          <span style={{color:"var(--txm)"}}>Workspace</span>
          <span style={{fontWeight:700}}>{connexion.name}</span>
        </div>}
        {!connexion.ok&&!connexion.loading&&(
          <div style={{marginTop:12,padding:12,background:"rgba(224,82,82,0.08)",borderRadius:8,border:"1px solid rgba(224,82,82,0.2)",fontSize:12,color:"#ff9090"}}>
            ⚠️ {connexion.error||"Token Notion non configuré."}<br/><br/>
            Vérifiez que la variable <strong>NOTION_TOKEN</strong> est bien définie dans les paramètres Vercel (Settings → Environment Variables).
          </div>
        )}
      </div>
    </div>

    <div className="card">
      <div className="card-head"><span className="card-title">📊 Bases Notion configurées</span></div>
      <div className="card-body">
        {Object.entries(DB).map(([name,id])=>(
          <div key={name} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid rgba(255,255,255,0.03)",fontSize:12}}>
            <span style={{color:"var(--txm)",textTransform:"capitalize"}}>{name}</span>
            <span style={{fontWeight:700,color:id?"var(--gl)":"var(--red)",fontSize:11}}>{id?`✅ ${id.slice(0,8)}...`:"❌ À configurer"}</span>
          </div>
        ))}
        <div style={{marginTop:10,fontSize:11,color:"var(--txd)",fontStyle:"italic"}}>
          Pour les bases sans ID : créez-les dans Notion et ajoutez leur ID dans src/notionApi.js
        </div>
      </div>
    </div>

    <div className="card">
      <div className="card-head"><span className="card-title">📱 Installer l'app</span></div>
      <div className="card-body" style={{fontSize:12,lineHeight:1.8,color:"var(--txm)"}}>
        <div style={{marginBottom:8,fontWeight:700,color:"var(--tx)"}}>🤖 Android (Chrome) :</div>
        Menu ⋮ → <strong>"Ajouter à l'écran d'accueil"</strong><br/><br/>
        <div style={{marginBottom:8,fontWeight:700,color:"var(--tx)"}}>🍎 iPad / iPhone (Safari) :</div>
        Bouton Partager □↑ → <strong>"Sur l'écran d'accueil"</strong>
      </div>
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════════════════════════
const NAV_MAIN = [
  {id:"dashboard",icon:"🏠",label:"Accueil"},
  {id:"membres",icon:"👥",label:"Membres"},
  {id:"finances",icon:"💰",label:"Finances"},
  {id:"visites",icon:"🏡",label:"Visites"},
  {id:"config",icon:"⚙️",label:"Config"},
];

const NAV_FULL = [
  {section:"Principal",items:[
    {id:"dashboard",icon:"🏠",label:"Tableau de bord"},
    {id:"config",icon:"⚙️",label:"Configuration"},
  ]},
  {section:"Gestion Pastorale",items:[
    {id:"membres",icon:"👥",label:"Membres"},
    {id:"visites",icon:"🏡",label:"Visites Pastorales"},
  ]},
  {section:"Administration",items:[
    {id:"finances",icon:"💰",label:"Finances"},
  ]},
];

const PAGE_TITLES = {dashboard:"🏠 Tableau de bord",membres:"👥 Membres",finances:"💰 Finances",visites:"🏡 Visites Pastorales",config:"⚙️ Configuration"};

// ═══════════════════════════════════════════════════════════════
// APP ROOT
// ═══════════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [toast, setToastMsg] = useState(null);
  const [connexion, setConnexion] = useState({ok:false,loading:true,name:"",error:""});

  // États Notion (chargés depuis l'API)
  const [membres, setMembres] = useState([]);
  const [finances, setFinances] = useState([]);
  const [predications, setPredications] = useState([]);
  const [visites, setVisites] = useState([]);
  const [loading, setLoading] = useState({membres:false,finances:false,visites:false});

  // États localStorage (modules sans base Notion encore)
  const [actes, setActes] = useLocalStore("pm_actes", []);
  const [rencontres, setRencontres] = useLocalStore("pm_rencontres", []);
  const [activites, setActivites] = useLocalStore("pm_activites", []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  }, []);

  // ── Test de connexion au démarrage ──────────────────────────
  useEffect(() => {
    testConnection().then(r => {
      setConnexion({ok:r.ok, loading:false, name:r.name||"", error:r.error||""});
      if (r.ok) loadAll();
    });
  }, []);

  // ── Chargement des données Notion ───────────────────────────
  const loadAll = async () => {
    loadMembres();
    loadFinances();
    loadVisites();
  };

  const loadMembres = async () => {
    if (!DB.membres) return;
    setLoading(l=>({...l,membres:true}));
    try { setMembres(await fetchMembres()); }
    catch(e) { showToast("❌ Membres : "+e.message); }
    setLoading(l=>({...l,membres:false}));
  };

  const loadFinances = async () => {
    if (!DB.finances) return;
    setLoading(l=>({...l,finances:true}));
    try { setFinances(await fetchFinances()); }
    catch(e) { showToast("❌ Finances : "+e.message); }
    setLoading(l=>({...l,finances:false}));
  };

  const loadVisites = async () => {
    if (!DB.visites) return;
    setLoading(l=>({...l,visites:true}));
    try { setVisites(await fetchVisites()); }
    catch(e) { showToast("❌ Visites : "+e.message); }
    setLoading(l=>({...l,visites:false}));
  };

  const loadPredications = async () => {
    if (!DB.predications) return;
    try { setPredications(await fetchPredications()); }
    catch(e) { showToast("❌ Prédications : "+e.message); }
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="app">

        {/* ── TOPBAR ── */}
        <div className="topbar">
          <div className="topbar-logo">
            <div className="shield">✟</div>
            <div>
              <div className="topbar-title">PASTORAL MANAGER</div>
              <div className="topbar-sub">AEECI Niangon-Attié · 2026</div>
            </div>
          </div>
          <div className="topbar-right">
            <span style={{fontSize:10,color:"var(--txm)",display:"none"}} className="desktop-date">{dateStr}</span>
            <span className={`conn-badge ${connexion.loading?"conn-loading":connexion.ok?"conn-ok":"conn-err"}`}>
              {connexion.loading?"⏳ Connexion...":connexion.ok?"● Notion connecté":"● Hors ligne"}
            </span>
          </div>
        </div>

        {/* ── CONTENU PRINCIPAL ── */}
        <div className="main">

          {/* ── SIDEBAR (desktop) ── */}
          <aside className="sidebar">
            {NAV_FULL.map(section=>(
              <div key={section.section}>
                <div className="nav-section-label">{section.section}</div>
                {section.items.map(item=>(
                  <div key={item.id} className={`nav-item ${page===item.id?"active":""}`} onClick={()=>setPage(item.id)}>
                    <span className="nav-icon">{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            ))}
            <div style={{padding:"12px 14px",marginTop:"auto",fontSize:10,color:"var(--txd)",borderTop:"1px solid var(--bdr)",lineHeight:1.6}}>
              <div style={{color:"var(--g)",fontWeight:700,fontSize:11,fontFamily:"Cinzel,serif"}}>Pasteur Marcel</div>
              <div style={{fontStyle:"italic",color:"var(--gold)"}}>« Manifester la sagesse Divine »</div>
              <div>Proverbes 24:3</div>
            </div>
          </aside>

          {/* ── PAGE ── */}
          <div className="content">
            {page==="dashboard" && <Dashboard membres={membres} finances={finances} predications={predications} visites={visites} activites={activites} actes={actes} rencontres={rencontres}/>}
            {page==="membres" && <Membres data={membres} setData={setMembres} loading={loading.membres} onSync={loadMembres} toast={showToast}/>}
            {page==="finances" && <Finances data={finances} setData={setFinances} loading={loading.finances} onSync={loadFinances} toast={showToast}/>}
            {page==="visites" && <Visites data={visites} setData={setVisites} membres={membres} loading={loading.visites} onSync={loadVisites} toast={showToast}/>}
            {page==="config" && <Config connexion={connexion}/>}
          </div>
        </div>

        {/* ── BOTTOM NAV (mobile) ── */}
        <div className="bottom-nav">
          {NAV_MAIN.map(item=>(
            <div key={item.id} className={`bnav-item ${page===item.id?"active":""}`} onClick={()=>setPage(item.id)}>
              <span className="bnav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {toast && <div className="toast">{toast}</div>}
      </div>
    </>
  );
}
