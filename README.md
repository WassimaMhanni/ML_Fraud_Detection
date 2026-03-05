# Fraud Sentinel - Fraud Detection Web App

Application web de detection de fraude bancaire en temps reel.

## Apercu

Ce projet permet de:
- saisir des informations de transaction depuis une interface web,
- envoyer les donnees en JSON au backend,
- appeler une API FastAPI qui charge un modele ML (`fraud_model.pkl`),
- afficher le resultat: **Transaction frauduleuse** ou **Transaction non frauduleuse**,
- enregistrer la prediction dans SQLite (`fraud.db`).

## Stack Technique

- Frontend: HTML, CSS, JavaScript
- Backend web: Node.js, Express
- Backend ML: Python, FastAPI, scikit-learn
- Base de donnees: SQLite

## Architecture (Pipeline)

1. Utilisateur saisit les champs dans `public/index.html`
2. Frontend envoie un JSON a `server.js` (`POST /predict`)
3. `server.js` prepare les features et appelle FastAPI (`http://127.0.0.1:8000/predict`)
4. `app.py` fait la prediction via le modele ML
5. FastAPI retourne `{ "fraud": 0 | 1 }`
6. Node enregistre le resultat dans `fraud.db`
7. Frontend affiche la decision finale

## Structure du projet

- `public/index.html` : interface utilisateur
- `server.js` : serveur Express + orchestration
- `app.py` : API FastAPI pour prediction ML
- `database.js` : connexion SQLite
- `fraud_model.pkl` : modele entrainne
- `fraud.db` : base SQLite locale

## Prerequis

- Node.js (v18+ recommande)
- Python (3.10+ recommande)
- pip

## Installation

```bash
npm install
pip install fastapi uvicorn joblib numpy scikit-learn
