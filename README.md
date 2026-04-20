# Learn App

Application web de revision inspiree de Quizlet, structuree pour rester evolutive.

## Stack

- React 18
- TypeScript
- Vite
- Stockage local via `localStorage`
- Adaptateur IA Claude separe du domaine metier

## Architecture

```text
src/
  app/               # composition globale, shell, reducer, provider
  domain/study/      # modeles et moteurs purs (learn, test, import, recherche)
  infrastructure/    # persistance locale et adaptateurs externes (Claude)
  features/          # vues UI par cas d'usage
  shared/            # composants reutilisables + utilitaires
  styles/            # theme global
```

## Fonctionnalites incluses

- Flashcards: flip 3D, shuffle, know/still learning, etoiles
- Learn: questions adaptatives, rounds, progression locale
- Test: QCM, vrai/faux, matching, ecrit, score final
- Editeur: creation de decks, import texte, dossiers
- Stats locales: progression par carte, historique, meilleur score
- IA: Magic Notes, Smart Grading, AI Practice Test, Auto-define, Explain

## Lancement

```bash
npm install
npm run dev
```

## Variables d'environnement

Copier `.env.example` puis renseigner:

- `VITE_CLAUDE_PROXY_URL` pour un proxy backend recommande
- ou `VITE_CLAUDE_API_KEY` pour un fallback demo cote navigateur
- `VITE_CLAUDE_MODEL` pour changer le modele Claude

## Prochaines extensions conseillees

- Ajouter un backend/API pour synchro multi-appareils
- Introduire IndexedDB pour de gros volumes de cartes
- Remplacer le reducer global par des slices si le produit grossit
- Ajouter auth, partage, classes et collaboration temps reel
