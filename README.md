# NaissanceChain 🇬🇳

**Système moderne de gestion des actes de naissance pour la République de Guinée**

## 📋 Description

NaissanceChain est une application web/mobile permettant :
- **Agents terrain** : Enregistrement des naissances en mode offline-first avec synchronisation automatique
- **Administrateurs** : Portail web pour la vérification, validation et gestion des actes
- **QR Codes** : Chaque acte génère un QR code unique et vérifiable
- **PDF** : Génération et téléchargement des actes en PDF

## 🚀 Fonctionnalités

### Interface Agent (Mobile-first)
- Dashboard avec statistiques en temps réel
- Formulaire d'enregistrement de naissance
- Génération automatique de QR codes
- Liste des enregistrements avec détails
- Synchronisation offline/online automatique
- Notifications en temps réel
- Profil avec paramètres

### Interface Admin (Desktop)
- Tableau de bord analytique avec graphiques
- Vérification d'actes par ID ou scan QR (caméra)
- Liste filtrable de tous les actes
- Détails complets avec validation/rejet
- Gestion des agents (ajout, activation/désactivation)
- Statistiques nationales
- Téléchargement et impression PDF
- Notifications

### Technique
- **PWA** : Application installable, fonctionne hors ligne
- **Firebase** : Authentification, Firestore pour les données
- **Offline-first** : Zustand avec persistance localStorage
- **QR codes** : Générés dynamiquement avec qrcode.react
- **PDF** : Génération côté client avec jsPDF

## 🔧 Configuration Firebase

### Étape 1 : Collections Firestore
Créer les collections suivantes dans la console Firebase :

1. **`users`** — Profils utilisateurs
   - `uid` (string) — ID Firebase Auth
   - `email` (string)
   - `name` (string)
   - `role` (string) — "admin" ou "agent"
   - `phone` (string)
   - `region` (string)
   - `status` (string) — "active" ou "inactive"
   - `createdAt` (timestamp)

2. **`records`** — Actes de naissance
   - `id` (string) — Ex: NC-2026-000123
   - `childFirstName`, `childLastName` (string)
   - `birthDate` (string), `birthTime` (string)
   - `sex` (string) — "M" ou "F"
   - `region`, `locality` (string)
   - `father` (map) — { lastName, firstName, age, profession, phone }
   - `mother` (map) — { lastName, firstName, age, profession, phone }
   - `status` (string) — "pending", "synced", "validated", "rejected", "error"
   - `agentId` (string)
   - `createdAt` (timestamp)

3. **`notifications`** — Notifications
   - `title`, `message` (string)
   - `type` (string) — "info", "success", "warning", "error"
   - `userId` (string)
   - `read` (boolean)
   - `createdAt` (timestamp)

### Étape 2 : Authentification Firebase
1. Aller dans Firebase Console → Authentication → Sign-in method
2. Activer **Email/Password**

### Étape 3 : Créer les utilisateurs de test
Dans Firebase Console → Authentication → Users, ajouter manuellement :

| Email | Mot de passe | Rôle |
|-------|-------------|------|
| admin@naissancechain.gov.gn | admin123 | Admin |
| agent@naissancechain.gov.gn | agent123 | Agent |

Puis dans Firestore → collection `users`, ajouter les documents correspondants :

**IMPORTANT** : L'ID du document Firestore doit être le **UID** de l'utilisateur créé dans Authentication.

**Admin (document ID = UID de l'admin) :**
```json
{
  "email": "admin@naissancechain.gov.gn",
  "name": "Admin GN-01",
  "role": "admin",
  "phone": "+224 620 00 00 00",
  "region": "Conakry",
  "status": "active",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

**Agent (document ID = UID de l'agent) :**
```json
{
  "email": "agent@naissancechain.gov.gn",
  "name": "Agent GN-08",
  "role": "agent",
  "phone": "+224 620 12 34 56",
  "region": "Conakry",
  "status": "active",
  "createdAt": "2026-01-15T00:00:00Z"
}
```

### Étape 4 : Règles Firestore (IMPORTANT - Copier tel quel)
Dans Firebase Console → Firestore → Rules :
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    match /records/{recordId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    match /notifications/{notifId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

### Blockchain
Chaque acte de naissance est protégé par un hash SHA-256 chaîné (blockchain simplifiée).
Le champ `blockchainHash` contient le hash et `prevHash` le hash précédent, garantissant l'intégrité de la chaîne.

## 🎨 Identité visuelle
- **Couleur primaire** : #0F7B6C (vert émeraude)
- **Accent** : #2ECC71 (vert clair)
- **Typographie** : Inter
- **Border radius** : 16px

## 📱 Installation PWA
Sur mobile, visitez l'app puis :
- **Android** : Menu → "Ajouter à l'écran d'accueil"
- **iPhone** : Partager → "Sur l'écran d'accueil"

## 👥 Équipe
Hackathon 2026 — Groupe GN-08
