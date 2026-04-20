import { useAppDispatch, useAppState } from "./state/AppProvider";
import { AIStudioView } from "../features/ai/AIStudioView";
import { DashboardView } from "../features/dashboard/DashboardView";
import { EditorView } from "../features/editor/EditorView";
import { FlashcardsView } from "../features/flashcards/FlashcardsView";
import { FolderDetailView } from "../features/folder-detail/FolderDetailView";
import { LearnView } from "../features/learn/LearnView";
import { LibraryView } from "../features/library/LibraryView";
import { SetDetailView } from "../features/set-detail/SetDetailView";
import { StatsView } from "../features/stats/StatsView";
import { TestView } from "../features/test/TestView";
import type { AppState, StudyView } from "../domain/study/models";

const NAV_GROUPS: Array<{ title: string; items: Array<{ id: StudyView; label: string; hint: string }> }> = [
  {
    title: "Organisation",
    items: [
      { id: "dashboard", label: "Accueil", hint: "Vue simple" },
      { id: "library", label: "Bibliotheque", hint: "Decks et dossiers" },
      { id: "editor", label: "Editeur", hint: "Creation de cartes" }
    ]
  },
  {
    title: "Revision",
    items: [
      { id: "flashcards", label: "Flashcards", hint: "Rapide" },
      { id: "learn", label: "Learn", hint: "Adaptatif" },
      { id: "test", label: "Test", hint: "Evaluation" },
      { id: "stats", label: "Stats", hint: "Progression locale" }
    ]
  },
  {
    title: "Outils",
    items: [{ id: "ai", label: "Assistant IA", hint: "Magic Notes et plus" }]
  }
];

function renderView(view: StudyView) {
  switch (view) {
    case "dashboard":
      return <DashboardView />;
    case "library":
      return <LibraryView />;
    case "folder_detail":
      return <FolderDetailView />;
    case "set_detail":
      return <SetDetailView />;
    case "editor":
      return <EditorView />;
    case "flashcards":
      return <FlashcardsView />;
    case "learn":
      return <LearnView />;
    case "test":
      return <TestView />;
    case "stats":
      return <StatsView />;
    case "ai":
      return <AIStudioView />;
    default:
      return <DashboardView />;
  }
}

function isNavItemActive(itemId: StudyView, view: StudyView) {
  if (itemId === "library" && (view === "set_detail" || view === "folder_detail")) {
    return true;
  }

  return itemId === view;
}

function getHeaderContent(state: AppState) {
  switch (state.view) {
    case "dashboard":
      return {
        eyebrow: "Accueil",
        title: "Vue d'ensemble",
        description: "Retrouve rapidement tes prochains decks a revoir et continue sans friction."
      };
    case "library":
      return {
        eyebrow: "Bibliotheque",
        title: "Decks et dossiers",
        description: "Recherche un deck, retrouve tes acces recents ou ouvre un dossier pour voir son contenu."
      };
    case "folder_detail": {
      const currentFolder = state.folders.find((folder) => folder.id === state.selectedFolderId);
      return {
        eyebrow: "Dossier",
        title: currentFolder?.name ?? "Dossier",
        description: "Retrouve uniquement les decks ranges dans ce dossier."
      };
    }
    case "set_detail":
      return {
        eyebrow: "Deck",
        title: "Vue complete du deck",
        description: "Lance une activite, parcoure les cartes et retrouve la progression de ce deck."
      };
    case "editor":
      if (state.editorState.mode === "edit" && state.editorState.target === "draft") {
        return {
          eyebrow: "Editeur",
          title: "Creer un deck",
          description: "Prepare ton deck, puis valide sa creation quand tout est pret."
        };
      }

      if (state.editorState.mode === "edit" && state.editorState.target === "saved") {
        return {
          eyebrow: "Editeur",
          title: "Modifier un deck",
          description: "Travaille sur tes changements, puis valide les modifications quand c'est pret."
        };
      }

      return {
        eyebrow: "Editeur",
        title: "Choisir un deck a modifier",
        description: "Parcours tes decks, puis ouvre celui que tu veux corriger ou enrichir."
      };
    case "flashcards":
      return {
        eyebrow: "Revision",
        title: "Flashcards",
        description: "Revois carte par carte avec un rythme simple, sans elements parasites."
      };
    case "learn":
      return {
        eyebrow: "Revision",
        title: "Learn",
        description: "Travaille en mode adaptatif avec des tours progressifs et un suivi local."
      };
    case "test":
      return {
        eyebrow: "Revision",
        title: "Test",
        description: "Lance une evaluation rapide avec un score final et plusieurs types de questions."
      };
    case "stats":
      return {
        eyebrow: "Progression",
        title: "Stats locales",
        description: "Consulte ton historique, tes records et l'etat de maitrise de chaque carte."
      };
    case "ai":
      return {
        eyebrow: "Outils",
        title: "Assistant IA",
        description: "Genere des cartes, un test ou des explications a partir de tes notes."
      };
    default:
      return {
        eyebrow: "Accueil",
        title: "Espace d'etude",
        description: "Organise tes decks et revise dans une interface plus calme."
      };
  }
}

export function AppShell() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const header = getHeaderContent(state);
  const isStudyLayoutView = state.view === "flashcards" || state.view === "learn" || state.view === "test" || state.view === "stats";
  const defaultSetId =
    state.studySets.find((studySet) => studySet.id === state.selectedSetId && studySet.cards.length > 0)?.id ??
    state.studySets.find((studySet) => studySet.cards.length > 0)?.id ??
    (state.selectedSetId || state.studySets[0]?.id);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="eyebrow">Learn App</span>
          <h1>Espace d'etude</h1>
          <p className="sidebar-copy">Une interface plus calme, concentree sur une action a la fois.</p>
        </div>
        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group) => (
            <section className="nav-group" key={group.title}>
              <p className="nav-group__title">{group.title}</p>
              <div className="nav-group__items">
                {group.items.map((item) => (
                  <button
                    className={`sidebar-nav__item ${isNavItemActive(item.id, state.view) ? "is-active" : ""}`}
                    key={item.id}
                    onClick={() =>
                      item.id === "editor"
                        ? dispatch({ type: "open_editor_browser" })
                        : item.id === "flashcards" && defaultSetId
                          ? dispatch({ type: "start_flashcards", setId: defaultSetId })
                          : dispatch({ type: "set_view", view: item.id })
                    }
                  >
                    <span>{item.label}</span>
                    <small>{item.hint}</small>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </nav>
      </aside>

      <main className="app-main">
        <header className="topbar">
          <div className="topbar__copy">
            <span className="eyebrow">{header.eyebrow}</span>
            <h2>{header.title}</h2>
            <p className="muted">{header.description}</p>
          </div>
          {state.view !== "editor" ? (
            <div className="topbar__actions">
              <button className="button" onClick={() => dispatch({ type: "create_set" })}>
                Nouveau deck
              </button>
            </div>
          ) : null}
        </header>
        <div className="app-content">
          <div className={`page-frame ${isStudyLayoutView ? "page-frame--study" : ""}`}>{renderView(state.view)}</div>
        </div>
      </main>
    </div>
  );
}
