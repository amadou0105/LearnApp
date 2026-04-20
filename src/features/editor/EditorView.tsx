import { useEffect, useState, type DragEvent, type KeyboardEvent } from "react";
import { useAppDispatch, useAppState } from "../../app/state/AppProvider";
import {
  STUDY_LANGUAGE_OPTIONS,
  getStudyLanguageDirection,
  isSupportedStudyLanguageCode
} from "../../domain/study/languages";
import { selectEditorSet } from "../../app/state/selectors";
import { GripIcon, StarIcon, StarOutlineIcon, TrashIcon } from "../../shared/components/ActionIcons";
import { SectionCard } from "../../shared/components/SectionCard";
import { formatDateLabel } from "../../shared/utils/format";
import { EditorImportSection } from "./EditorImportSection";

type EditorFolderCreateFormProps = {
  className?: string;
  folderDescription: string;
  folderName: string;
  onCreate: () => void;
  onFolderDescriptionChange: (value: string) => void;
  onFolderNameChange: (value: string) => void;
};

type FaceLanguageSelectProps = {
  label: string;
  onChange: (value: string) => void;
  value?: string;
};

function ChevronDownIcon() {
  return (
    <svg aria-hidden="true" className="card-language-select__chevron" viewBox="0 0 20 20">
      <path
        d="M5.25 7.75L10 12.5l4.75-4.75"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function FaceLanguageSelect({ label, onChange, value }: FaceLanguageSelectProps) {
  return (
    <label className="card-language-select">
      <span className="card-language-select__label">{label}</span>
      <div className="card-language-select__control">
        <select aria-label={label} value={value ?? ""} onChange={(event) => onChange(event.target.value)}>
          <option value="">Auto</option>
          {STUDY_LANGUAGE_OPTIONS.map((language) => (
            <option key={language.code} value={language.code}>
              {language.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon />
      </div>
    </label>
  );
}

function EditorFolderCreateForm({
  className,
  folderDescription,
  folderName,
  onCreate,
  onFolderDescriptionChange,
  onFolderNameChange
}: EditorFolderCreateFormProps) {
  return (
    <div className={className ? `editor-folder-create ${className}` : "editor-folder-create"}>
      <label className="field">
        <span>Nouveau dossier</span>
        <input
          dir="auto"
          value={folderName}
          onChange={(event) => onFolderNameChange(event.target.value)}
          placeholder="Examens, UE1, Bac..."
        />
      </label>
      <label className="field">
        <span>Description</span>
        <input
          dir="auto"
          value={folderDescription}
          onChange={(event) => onFolderDescriptionChange(event.target.value)}
          placeholder="Cours, chapitre, matiere..."
        />
      </label>
      <button className="button" disabled={!folderName.trim()} onClick={onCreate} type="button">
        Creer le dossier
      </button>
    </div>
  );
}

export function EditorView() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const currentSet = selectEditorSet(state);
  const [folderName, setFolderName] = useState("");
  const [folderDescription, setFolderDescription] = useState("");
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedSetIds, setSelectedSetIds] = useState<string[]>([]);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const editorMode = state.editorState?.mode ?? "browse";
  const isDraft = state.editorState?.target === "draft" && state.editorDraft?.id === currentSet?.id;
  const canSubmitEditor = Boolean(currentSet && currentSet.title.trim() && currentSet.cards.length > 0);
  const editorEyebrow = isDraft ? "Creation" : "Modification";
  const editorTitle = isDraft ? "Ton nouveau deck" : "Tes changements";
  const editorDescription = isDraft
    ? "Le deck reste en brouillon tant que tu n'appuies pas sur le bouton de creation."
    : "Travaille sur les cartes, les tags et le dossier, puis valide les modifications quand tout est pret.";
  const editorPrimaryActionLabel = isDraft ? "Creer le deck" : "Valider les modifications";

  function parseSelectedLanguage(value: string) {
    return isSupportedStudyLanguageCode(value) ? value : undefined;
  }

  function handleCreateFolder() {
    if (!folderName.trim()) {
      return;
    }

    dispatch({ type: "create_folder", name: folderName, description: folderDescription });
    setFolderName("");
    setFolderDescription("");
  }

  useEffect(() => {
    setSelectedSetIds((currentIds) => currentIds.filter((setId) => state.studySets.some((studySet) => studySet.id === setId)));
  }, [state.studySets]);

  useEffect(() => {
    if (!isSelectionMode) {
      setSelectedSetIds([]);
      setIsDeleteConfirmOpen(false);
    }
  }, [isSelectionMode]);

  useEffect(() => {
    if (editorMode !== "browse") {
      setIsSelectionMode(false);
    }
  }, [editorMode]);

  function toggleSetSelection(setId: string) {
    setSelectedSetIds((currentIds) =>
      currentIds.includes(setId) ? currentIds.filter((currentId) => currentId !== setId) : [...currentIds, setId]
    );
  }

  function handleSelectableCardKeyDown(event: KeyboardEvent<HTMLElement>, setId: string) {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    event.preventDefault();
    toggleSetSelection(setId);
  }

  function clearDragState() {
    setDraggedCardId(null);
    setDropIndex(null);
  }

  function handleDragStart(event: DragEvent<HTMLElement>, cardId: string) {
    setDraggedCardId(cardId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", cardId);
  }

  function handleDragOver(event: DragEvent<HTMLElement>, targetIndex: number, targetCardId?: string) {
    const activeCardId = draggedCardId ?? event.dataTransfer.getData("text/plain");

    if (!activeCardId || activeCardId === targetCardId) {
      return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = "move";

    if (dropIndex !== targetIndex) {
      setDropIndex(targetIndex);
    }
  }

  function handleDrop(event: DragEvent<HTMLElement>, toIndex: number) {
    event.preventDefault();
    const activeCardId = draggedCardId ?? event.dataTransfer.getData("text/plain");

    if (!currentSet || !activeCardId) {
      clearDragState();
      return;
    }

    dispatch({ type: "move_card", setId: currentSet.id, cardId: activeCardId, toIndex });
    clearDragState();
  }

  if (editorMode === "browse") {
    const sortedStudySets = [...state.studySets].sort((left, right) => right.updatedAt - left.updatedAt);
    const selectedStudySets = sortedStudySets.filter((studySet) => selectedSetIds.includes(studySet.id));
    const folderItems = [...state.folders]
      .map((folder) => ({
        folder,
        sets: state.studySets.filter((studySet) => folder.setIds.includes(studySet.id))
      }))
      .sort((left, right) => right.folder.createdAt - left.folder.createdAt);

    return (
      <div className="view-grid">
        <SectionCard
          title="Editeur"
          subtitle="Choisis un deck a modifier"
          actions={
            <div className="editor-browser-actions">
              <button className="button button--ghost" onClick={() => setIsSelectionMode((current) => !current)} type="button">
                {isSelectionMode ? "Annuler" : "Selectionner"}
              </button>
              {isSelectionMode ? (
                <button
                  className="button button--danger"
                  disabled={selectedSetIds.length === 0}
                  onClick={() => setIsDeleteConfirmOpen(true)}
                  type="button"
                >
                  Supprimer{selectedSetIds.length > 0 ? ` (${selectedSetIds.length})` : ""}
                </button>
              ) : null}
              <button className="button" onClick={() => dispatch({ type: "create_set" })} type="button">
                Nouveau deck
              </button>
            </div>
          }
        >
          <div className="editor-browser-layout">
            <div className="editor-browser-grid">
              {sortedStudySets.map((studySet) => (
                <article
                  className={`editor-deck-card ${isSelectionMode ? "is-selectable" : ""} ${selectedSetIds.includes(studySet.id) ? "is-selected" : ""}`}
                  key={studySet.id}
                  onClick={isSelectionMode ? () => toggleSetSelection(studySet.id) : undefined}
                  onKeyDown={isSelectionMode ? (event) => handleSelectableCardKeyDown(event, studySet.id) : undefined}
                  role={isSelectionMode ? "button" : undefined}
                  tabIndex={isSelectionMode ? 0 : undefined}
                >
                  {isSelectionMode ? (
                    <div className="editor-deck-card__selection" aria-hidden="true">
                      <span className="editor-deck-card__checkbox">{selectedSetIds.includes(studySet.id) ? "✓" : ""}</span>
                    </div>
                  ) : null}
                  <div className="editor-deck-card__meta">
                    <span>{studySet.cards.length} cartes</span>
                    <span>Maj: {formatDateLabel(studySet.updatedAt)}</span>
                  </div>
                  <div className="editor-deck-card__content">
                    <h3>{studySet.title}</h3>
                    <p className="muted">{studySet.description || "Aucune description pour ce deck."}</p>
                    <div className="tag-row">
                      {studySet.tags.map((tag) => (
                        <span className="tag" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="inline-actions">
                    {isSelectionMode ? (
                      <small className="muted">{selectedSetIds.includes(studySet.id) ? "Selectionne" : "Cliquer pour selectionner"}</small>
                    ) : (
                      <button className="button" onClick={() => dispatch({ type: "open_editor_set", setId: studySet.id })}>
                        Modifier
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <section className="editor-browser-folder-panel">
              <div className="editor-browser-folder-panel__header">
                <div>
                  <p className="eyebrow">Organisation</p>
                  <h3>Creer un dossier</h3>
                  <p className="muted">Prepare tes dossiers directement depuis l'editeur, puis range tes decks dedans ensuite.</p>
                </div>
                <small>{state.folders.length} dossier(s)</small>
              </div>

              <EditorFolderCreateForm
                className="editor-folder-create--browser"
                folderDescription={folderDescription}
                folderName={folderName}
                onCreate={handleCreateFolder}
                onFolderDescriptionChange={setFolderDescription}
                onFolderNameChange={setFolderName}
              />

              <div className="editor-browser-folder-list">
                <div className="editor-browser-folder-list__header">
                  <strong>Dossiers existants</strong>
                  <small>{folderItems.length} dossier(s)</small>
                </div>

                {folderItems.length === 0 ? (
                  <div className="library-empty">
                    <h3>Aucun dossier pour l'instant</h3>
                    <p className="muted">Cree ton premier dossier ici pour mieux organiser tes decks.</p>
                  </div>
                ) : (
                  <div className="folder-library-grid">
                    {folderItems.map(({ folder, sets }) => {
                      const totalCards = sets.reduce((count, studySet) => count + studySet.cards.length, 0);

                      return (
                        <article className="folder-card folder-card--library" key={folder.id}>
                          <div className="folder-card__content">
                            <div className="set-card__topline">
                              <span>{sets.length} deck(s)</span>
                              <span>{totalCards} carte(s)</span>
                            </div>
                            <h3>{folder.name}</h3>
                            <p className="muted">{folder.description || "Aucune description pour ce dossier."}</p>
                          </div>
                          <div className="folder-card__aside">
                            <button
                              className="button button--secondary"
                              onClick={() => dispatch({ type: "open_folder_details", folderId: folder.id })}
                              type="button"
                            >
                              Ouvrir
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>
        </SectionCard>

        {isDeleteConfirmOpen ? (
          <div
            aria-modal="true"
            className="dialog-backdrop"
            onClick={() => setIsDeleteConfirmOpen(false)}
            role="dialog"
          >
            <div className="dialog-card" onClick={(event) => event.stopPropagation()}>
              <p className="eyebrow">Suppression</p>
              <h3>Confirmer la suppression</h3>
              <p className="muted">Les decks suivants vont etre supprimes. Cette action retire aussi leur historique local et leur rangement.</p>

              <div className="dialog-delete-list">
                {selectedStudySets.map((studySet) => (
                  <div className="dialog-delete-list__item" key={studySet.id}>
                    {studySet.title || "Deck sans titre"}
                  </div>
                ))}
              </div>

              <div className="dialog-actions">
                <button className="button button--ghost" onClick={() => setIsDeleteConfirmOpen(false)} type="button">
                  Annuler
                </button>
                <button
                  className="button button--danger"
                  onClick={() => {
                    dispatch({ type: "delete_sets", setIds: selectedStudySets.map((studySet) => studySet.id) });
                    setIsDeleteConfirmOpen(false);
                    setIsSelectionMode(false);
                  }}
                  type="button"
                >
                  Supprimer {selectedStudySets.length} deck(s)
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  if (!currentSet) {
    return (
      <SectionCard title="Editeur" subtitle="Aucun deck selectionne">
        <button className="button" onClick={() => dispatch({ type: "create_set" })}>
          Creer un deck
        </button>
      </SectionCard>
    );
  }

  return (
    <div className="view-grid">
      <section className="editor-workspace">
        <header className="editor-workspace__header">
          <div className="editor-workspace__copy">
            <p className="eyebrow">{editorEyebrow}</p>
            <h2>{editorTitle}</h2>
            <p className="muted">{editorDescription}</p>
          </div>
          <div className="editor-workspace__actions">
            <button className="button button--ghost" onClick={() => dispatch({ type: "open_editor_browser" })}>
              Tous les decks
            </button>
            <div className="editor-draft-actions">
              <button
                className="button"
                disabled={!canSubmitEditor}
                onClick={() => dispatch({ type: isDraft ? "save_editor_draft" : "save_editor_changes" })}
              >
                {editorPrimaryActionLabel}
              </button>
              {!canSubmitEditor ? <small className="editor-draft-actions__hint">Titre obligatoire et au moins une carte.</small> : null}
            </div>
          </div>
        </header>

        <section className="editor-composer">
          <div className="editor-composer__main">
            <label className="field editor-field editor-field--title">
              <span>Titre</span>
              <input
                dir="auto"
                placeholder="Entrez un titre clair pour ce deck"
                value={currentSet.title}
                onChange={(event) => dispatch({ type: "update_set_title", setId: currentSet.id, value: event.target.value })}
              />
            </label>

            <label className="field editor-field">
              <span>Description</span>
              <textarea
                dir="auto"
                placeholder="Ajoute une description, un chapitre ou le contexte du deck"
                rows={3}
                value={currentSet.description}
                onChange={(event) =>
                  dispatch({ type: "update_set_description", setId: currentSet.id, value: event.target.value })
                }
              />
            </label>
          </div>

          <aside className="editor-composer__side">
            <div className="editor-stat-grid">
              <div className="editor-stat-card">
                <span>Cartes</span>
                <strong>{currentSet.cards.length}</strong>
              </div>
              <div className="editor-stat-card">
                <span>Mis a jour</span>
                <strong>{formatDateLabel(currentSet.updatedAt)}</strong>
              </div>
            </div>

            <label className="field editor-field">
              <span>Tags (separes par virgules)</span>
              <input
                dir="auto"
                placeholder="biologie, cellule, examen"
                value={currentSet.tags.join(", ")}
                onChange={(event) => dispatch({ type: "update_set_tags", setId: currentSet.id, value: event.target.value })}
              />
            </label>

            <div className="editor-language-panel">
              <div className="editor-language-panel__copy">
                <p className="eyebrow">Langues du deck</p>
                <p className="muted">Ces deux langues s'appliquent a toutes les cartes du deck.</p>
              </div>
              <div className="editor-language-panel__grid">
                <FaceLanguageSelect
                  label="Langue des termes"
                  onChange={(value) =>
                    dispatch({
                      type: "update_set_term_language",
                      setId: currentSet.id,
                      languageCode: parseSelectedLanguage(value)
                    })
                  }
                  value={currentSet.termLanguageCode}
                />
                <FaceLanguageSelect
                  label="Langue des definitions"
                  onChange={(value) =>
                    dispatch({
                      type: "update_set_definition_language",
                      setId: currentSet.id,
                      languageCode: parseSelectedLanguage(value)
                    })
                  }
                  value={currentSet.definitionLanguageCode}
                />
              </div>
            </div>
          </aside>
        </section>

        <EditorImportSection setId={currentSet.id} />

        <section className="editor-card-stack">
          <div className="editor-card-stack__header">
            <div>
              <p className="eyebrow">Cartes</p>
              <h3>{currentSet.cards.length} carte(s) a completer</h3>
              <p className="muted">Chaque ligne fonctionne comme une carte Quizlet: terme a gauche, definition a droite.</p>
            </div>
          </div>

          <div className="card-editor-list card-editor-list--workspace">
            {currentSet.cards.map((card, index) => (
              <div className="card-editor-slot" key={card.id}>
                <article
                  className={`card-editor-row ${draggedCardId === card.id ? "is-dragging" : ""} ${dropIndex === index ? "is-drop-target" : ""}`}
                  onDragOver={(event) => handleDragOver(event, index, card.id)}
                  onDrop={(event) => handleDrop(event, index)}
                >
                  <div className="card-editor-row__header">
                    <div className="card-editor-row__lead">
                      <button
                        aria-label={`Deplacer la carte ${card.rank}`}
                        className="icon-action-button icon-action-button--icon card-drag-handle"
                        draggable
                        onDragEnd={clearDragState}
                        onDragStart={(event) => handleDragStart(event, card.id)}
                        title="Glisser pour deplacer"
                        type="button"
                      >
                        <GripIcon className="icon-action" />
                      </button>
                      <div className="card-editor-row__label">
                        <span className="card-editor-row__index">{card.rank}</span>
                        <strong>Carte</strong>
                      </div>
                    </div>
                    <div className="inline-actions">
                      <button
                        aria-label={card.isStarred ? "Retirer etoile" : "Ajouter etoile"}
                        className={`icon-action-button icon-action-button--icon ${card.isStarred ? "is-active" : ""}`}
                        onClick={() => dispatch({ type: "toggle_card_star", setId: currentSet.id, cardId: card.id })}
                        title={card.isStarred ? "Retirer etoile" : "Ajouter etoile"}
                      >
                        {card.isStarred ? <StarIcon className="icon-action" /> : <StarOutlineIcon className="icon-action" />}
                      </button>
                      <button
                        aria-label="Supprimer"
                        className="icon-action-button icon-action-button--icon icon-action-button--danger"
                        onClick={() => dispatch({ type: "delete_card", setId: currentSet.id, cardId: card.id })}
                        title="Supprimer"
                      >
                        <TrashIcon className="icon-action" />
                      </button>
                    </div>
                  </div>

                  <div className="card-editor-row__fields">
                    <label className="field card-editor-field">
                      <div className="card-editor-field__header">
                        <span>Terme</span>
                      </div>
                      <textarea
                        dir={getStudyLanguageDirection(currentSet.termLanguageCode)}
                        placeholder="Entre le terme"
                        rows={3}
                        value={card.term.text}
                        onChange={(event) =>
                          dispatch({ type: "update_card_term", setId: currentSet.id, cardId: card.id, value: event.target.value })
                        }
                      />
                    </label>

                    <label className="field card-editor-field">
                      <div className="card-editor-field__header">
                        <span>Definition</span>
                      </div>
                      <textarea
                        dir={getStudyLanguageDirection(currentSet.definitionLanguageCode)}
                        placeholder="Entre la definition"
                        rows={3}
                        value={card.definition.text}
                        onChange={(event) =>
                          dispatch({
                            type: "update_card_definition",
                            setId: currentSet.id,
                            cardId: card.id,
                            value: event.target.value
                          })
                        }
                      />
                    </label>
                  </div>
                </article>

                {index < currentSet.cards.length - 1 ? (
                  <button
                    aria-label={`Ajouter une carte apres la carte ${card.rank}`}
                    className={`card-insert-anchor ${dropIndex === index + 1 ? "is-drop-target" : ""}`}
                    onDragOver={(event) => handleDragOver(event, index + 1)}
                    onDrop={(event) => handleDrop(event, index + 1)}
                    onClick={() => dispatch({ type: "insert_card_after", setId: currentSet.id, cardId: card.id })}
                    title="Ajouter une carte ici"
                    type="button"
                  >
                    <span className="card-insert-button">+</span>
                  </button>
                ) : null}
              </div>
            ))}
          </div>

          <div className="card-editor-tail">
            <button
              className={`button button--secondary card-editor-tail-button ${dropIndex === currentSet.cards.length ? "is-drop-target" : ""}`}
              onClick={() => dispatch({ type: "add_card", setId: currentSet.id })}
              onDragOver={(event) => handleDragOver(event, currentSet.cards.length)}
              onDrop={(event) => handleDrop(event, currentSet.cards.length)}
              type="button"
            >
              Ajouter une carte
            </button>
          </div>
        </section>

        <section className="editor-organization-panel">
          <div className="editor-organization-panel__header">
            <div>
              <p className="eyebrow">Organisation</p>
              <h3>Dossiers</h3>
              <p className="muted">Cree un dossier si besoin, puis choisis un seul dossier pour ranger ce deck.</p>
            </div>
          </div>

          <EditorFolderCreateForm
            folderDescription={folderDescription}
            folderName={folderName}
            onCreate={handleCreateFolder}
            onFolderDescriptionChange={setFolderDescription}
            onFolderNameChange={setFolderName}
          />

          <div className="editor-folder-selection">
            <div className="editor-folder-selection__header">
              <strong>Dossier du deck</strong>
              <small>{currentSet.folderIds[0] ? "1 dossier selectionne" : "Aucun dossier"}</small>
            </div>

            <div className="folder-selection-grid">
              <label className={`folder-select-card folder-select-card--empty ${currentSet.folderIds.length === 0 ? "is-checked" : ""}`}>
                <div className="folder-select-card__top">
                  <input
                    type="radio"
                    checked={currentSet.folderIds.length === 0}
                    name="editor-folder-selection"
                    onChange={() => dispatch({ type: "set_set_folder", setId: currentSet.id, folderId: null })}
                  />
                  {currentSet.folderIds.length === 0 ? <span className="folder-select-card__status">Actuel</span> : null}
                </div>
                <div className="folder-select-card__content">
                  <strong>Sans dossier</strong>
                  <small>Le deck restera dans la bibliotheque sans etre range dans un dossier.</small>
                </div>
              </label>

              {state.folders.map((folder) => {
                const checked = currentSet.folderIds[0] === folder.id;
                return (
                  <label className={`folder-select-card ${checked ? "is-checked" : ""}`} key={folder.id}>
                    <div className="folder-select-card__top">
                      <input
                        type="radio"
                        checked={checked}
                        name="editor-folder-selection"
                        onChange={() => dispatch({ type: "set_set_folder", setId: currentSet.id, folderId: folder.id })}
                      />
                      {checked ? <span className="folder-select-card__status">Actuel</span> : null}
                    </div>
                    <div className="folder-select-card__content">
                      <strong>{folder.name}</strong>
                      <small>{folder.description || "Aucune description"}</small>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </section>
      </section>
    </div>
  );
}
