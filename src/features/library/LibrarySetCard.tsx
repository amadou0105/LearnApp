import { formatDateLabel } from "../../shared/utils/format";

interface LibrarySetCardProps {
  studySet: {
    id: string;
    title: string;
    description: string;
    cards: Array<unknown>;
    tags: string[];
    createdAt: number;
    updatedAt: number;
  };
  summary: {
    mastered: number;
    stillLearning: number;
  };
  mode: "createdAt" | "lastStudiedAt" | "updatedAt";
  lastStudiedAt?: number;
  onOpen: () => void;
  onStudy: () => void;
}

export function LibrarySetCard({ studySet, summary, mode, lastStudiedAt, onOpen, onStudy }: LibrarySetCardProps) {
  return (
    <article className="set-card set-card--library">
      <div className="set-card__content">
        <div className="set-card__topline">
          <span>{studySet.cards.length} cartes</span>
          <span>
            {mode === "createdAt"
              ? `Cree le ${formatDateLabel(studySet.createdAt)}`
              : mode === "updatedAt"
                ? `Mis a jour le ${formatDateLabel(studySet.updatedAt)}`
                : lastStudiedAt
                  ? `Accede le ${formatDateLabel(lastStudiedAt)}`
                  : "Jamais accede"}
          </span>
        </div>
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
      <div className="set-card__aside">
        <div className="set-card__stats">
          <span>{summary.mastered} mastered</span>
          <span>{summary.stillLearning} a revoir</span>
        </div>
        <div className="inline-actions">
          <button className="button button--secondary" onClick={onOpen}>
            Ouvrir
          </button>
          <button className="button" onClick={onStudy}>
            Etudier
          </button>
        </div>
      </div>
    </article>
  );
}
