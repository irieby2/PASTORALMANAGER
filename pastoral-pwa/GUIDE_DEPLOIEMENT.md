# 🚀 GUIDE DE DÉPLOIEMENT — Pastoral Manager AEECI
## Application PWA connectée à Notion
### Durée estimée : 25-30 minutes

---

## 📋 CE QUE VOUS ALLEZ FAIRE

```
ÉTAPE 1 — Créer votre token Notion (5 min)
ÉTAPE 2 — Donner accès à vos bases (5 min)
ÉTAPE 3 — Créer un compte Vercel (3 min)
ÉTAPE 4 — Déployer l'application (10 min)
ÉTAPE 5 — Configurer le token sur Vercel (3 min)
ÉTAPE 6 — Installer sur votre téléphone (2 min)
```

---

## ÉTAPE 1 — Créer votre Token Notion

**Sur ordinateur :**

1. Ouvrez ce lien : https://www.notion.so/my-integrations
2. Cliquez le bouton **"+ New integration"** (ou "Nouvelle intégration")
3. Remplissez :
   - **Name** : `Pastoral Manager AEECI`
   - **Logo** : (optionnel)
   - **Associated workspace** : choisissez votre workspace
4. Cliquez **"Submit"**
5. Sur la page suivante, cliquez **"Show"** à côté de "Internal Integration Token"
6. **Copiez le token** — il ressemble à : `secret_abc123...xyz789`
7. ⚠️ **Gardez-le précieusement** — vous en aurez besoin à l'ÉTAPE 5

---

## ÉTAPE 2 — Donner accès à vos bases Notion

Pour chacune de vos bases (Membres, Finances, Prédications, Visites) :

1. Ouvrez la base dans Notion
2. Cliquez les **"..."** en haut à droite
3. Cliquez **"Connections"** (ou "Connexions")
4. Cherchez **"Pastoral Manager AEECI"**
5. Cliquez pour l'ajouter

✅ Répétez pour TOUTES vos bases :
- [ ] 👥 Membres
- [ ] 💰 Finances de l'Église
- [ ] 📖 Prédications & Homélies
- [ ] 🏠 Visites Pastorales

---

## ÉTAPE 3 — Créer un compte Vercel

1. Allez sur : https://vercel.com
2. Cliquez **"Sign Up"**
3. Choisissez **"Continue with Google"** (le plus simple)
4. Connectez-vous avec votre compte Gmail
5. ✅ Compte créé !

---

## ÉTAPE 4 — Déployer l'application

**Option A (recommandée) — Via GitHub :**

1. Créez un compte GitHub sur https://github.com (gratuit)
2. Créez un nouveau dépôt : bouton "+" → "New repository"
   - Nom : `pastoral-manager-aeeci`
   - Visibilité : **Private** (privé)
3. Uploadez tous les fichiers du dossier `pastoral-pwa/`
4. Sur Vercel : cliquez **"Add New Project"**
5. Cliquez **"Import Git Repository"**
6. Connectez votre GitHub et sélectionnez `pastoral-manager-aeeci`
7. Cliquez **"Deploy"** → Vercel compile automatiquement

**Option B — Upload direct :**

1. Sur Vercel, cliquez **"Add New Project"**
2. Faites glisser le dossier `pastoral-pwa/` dans la zone d'upload
3. Cliquez **"Deploy"**

---

## ÉTAPE 5 — Configurer votre Token Notion

**C'est l'étape la plus importante !**

1. Sur Vercel, allez dans votre projet
2. Cliquez **"Settings"** (en haut)
3. Dans le menu gauche, cliquez **"Environment Variables"**
4. Cliquez **"Add New"**
5. Remplissez :
   - **Key** : `NOTION_TOKEN`
   - **Value** : collez votre token `secret_abc123...`
   - **Environment** : cochez les 3 cases (Production, Preview, Development)
6. Cliquez **"Save"**
7. Allez dans **"Deployments"** → cliquez les **"..."** → **"Redeploy"**

✅ Après le redéploiement, votre app est connectée à Notion !

---

## ÉTAPE 6 — Installer sur vos appareils

Votre app est accessible via une URL comme : `pastoral-aeeci.vercel.app`

**🤖 Sur Android (Chrome) :**
1. Ouvrez l'URL dans Chrome
2. Appuyez sur les **⋮** (trois points) en haut à droite
3. Appuyez sur **"Ajouter à l'écran d'accueil"**
4. Appuyez sur **"Ajouter"**
5. ✅ L'app apparaît sur votre écran d'accueil comme une vraie app !

**🍎 Sur iPad / iPhone (Safari) :**
1. Ouvrez l'URL dans Safari
2. Appuyez sur le bouton **Partager** (carré avec flèche vers le haut ↑)
3. Faites défiler et appuyez sur **"Sur l'écran d'accueil"**
4. Appuyez sur **"Ajouter"**
5. ✅ L'app est installée !

---

## ✅ VÉRIFICATION

Après installation, ouvrez l'app et allez dans **⚙️ Configuration**.

Vous devez voir :
- `● Notion connecté` en vert dans la barre du haut
- Statut : ✅ Connecté
- Vos bases avec des IDs verts

---

## ❌ RÉSOLUTION DES PROBLÈMES

**Problème : "● Hors ligne" en rouge**
→ Vérifiez que NOTION_TOKEN est bien configuré sur Vercel (Étape 5)
→ Vérifiez que vous avez bien recliqué "Redeploy" après avoir ajouté le token

**Problème : "Les données ne se chargent pas"**
→ Vérifiez que vous avez donné accès à l'intégration dans chaque base (Étape 2)

**Problème : "Erreur 401"**
→ Votre token est incorrect ou expiré. Recréez-en un nouveau (Étape 1)

**Problème : "Erreur 404 - Base non trouvée"**
→ L'ID de la base dans notionApi.js est incorrect. Vérifiez dans l'URL Notion

---

## 📞 SUPPORT

Si vous avez besoin d'aide, revenez dans Claude avec le message d'erreur
et je vous aiderai à le résoudre !

---

## 🔒 SÉCURITÉ

- Ne partagez JAMAIS votre token Notion
- Ne mettez JAMAIS le token dans le code (seulement dans les variables Vercel)
- Le token donne accès complet à votre workspace Notion

---

*Guide créé le 27 mars 2026 — Pastoral Manager AEECI v1.0*
