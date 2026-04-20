import { useAppDispatch, useAppState } from "../../app/state/AppProvider";
import { selectCurrentFolder, selectFolderSetItems } from "../../app/state/selectors";
import { SectionCard } from "../../shared/components/SectionCard";
import { LibrarySetCard } from "../library/LibrarySetCard";

export function FolderDetailView() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const currentFolder = selectCurrentFolder(state);
  const folderItems = currentFolder ? selectFolderSetItems(state, currentFolder.id) : [];
  const totalCards = folderItems.reduce((count, item) => count + item.studySet.cards.length, 0);

  if (!currentFolder) {
    return (
      <SectionCard
        title="Dossier"
        subtitle="Dossier introuvable"
        actions={
          <button className="button button--secondary" onClick={() => dispatch({ type: "set_view", view: "library" })}>
            Retour a la bibliotheque
          </button>
        }
      >
        <p className="muted">Ce dossier n'existe plus ou n'a pas encore ete selectionne.</p>
      </SectionCard>
    );
  }

  return (
    <div className="view-grid">
      <section className="focus-hero">
        <div className="focus-hero__copy">
          <span className="eyebrow">Dossier</span>
          <h2>{currentFolder.name}</h2>
          <p>{currentFolder.description || "Ce dossier te permet de retrouver rapidement un ensemble de decks lies au meme sujet."}</p>
          <div className="inline-actions">
            <button className="button button--secondary" onClick={() => dispatch({ type: "set_view", view: "library" })}>
              Retour a la bibliotheque
            </button>
          </div>
        </div>
        <div className="focus-hero__stats">
          <div className="focus-stat">
            <span>Decks</span>
            <strong>{folderItems.length}</strong>
          </div>
          <div className="focus-stat">
            <span>Cartes</span>
            <strong>{totalCards}</strong>
          </div>
        </div>
      </section>

      <SectionCard title="Dossier" subtitle="Decks contenus dans ce dossier">
        {folderItems.length === 0 ? (
          <div className="library-empty">
            <h3>Aucun deck dans ce dossier</h3>
            <p className="muted">Ajoute d'abord un deck a ce dossier depuis l'editeur pour le voir apparaitre ici.</p>
          </div>
        ) : (
          <div className="set-list set-list--library">
            {folderItems
              .slice()
              .sort((left, right) => right.studySet.updatedAt - left.studySet.updatedAt)
              .map(({ studySet, summary, lastStudiedAt }) => (
                <LibrarySetCard
                  key={studySet.id}
                  lastStudiedAt={lastStudiedAt}
                  mode="updatedAt"
                  onOpen={() => dispatch({ type: "open_set_details", setId: studySet.id })}
                  onStudy={() => dispatch({ type: "start_flashcards", setId: studySet.id })}
                  studySet={studySet}
                  summary={summary}
                />
              ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
