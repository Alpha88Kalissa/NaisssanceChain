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

### Étape 1 : Authentification Firebase
1. Aller dans Firebase Console → Authentication → Sign-in method
2. Activer **Email/Password**
3. Activer **Phone/OTP**

### Étape 2 : Les utilisateurs de test
Dans Firebase Console → Authentication → Users, ajouter manuellement :

| Email | Mot de passe | Rôle |
|-------|-------------|------|
| admin@naissancechain.com | admin123 | Admin |
| agen2@naissancechain.com | 12345678 | Agent |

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
