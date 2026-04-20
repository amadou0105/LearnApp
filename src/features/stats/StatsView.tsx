import { useAppDispatch, useAppState } from "../../app/state/AppProvider";
import { selectCurrentSet, selectProgressForSet, selectSetSummary } from "../../app/state/selectors";
import { formatDateTime, formatPercent } from "../../shared/utils/format";
import { SectionCard } from "../../shared/components/SectionCard";
import { StatusPill } from "../../shared/components/StatusPill";

export function StatsView() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const currentSet = selectCurrentSet(state);

  if (!currentSet) {
    return null;
  }

  const summary = selectSetSummary(state, currentSet.id);
  const progressByCard = selectProgressForSet(state, currentSet.id);
  const setHistory = state.history.filter((entry) => entry.setId === currentSet.id);
  const bestTestScore = setHistory
    .filter((entry) => entry.kind === "test")
    .reduce((best, entry) => Math.max(best, entry.score ?? 0), 0);
  const canResetStats = Object.keys(progressByCard).length > 0 || setHistory.length > 0;

  return (
    <div className="view-grid">
      <SectionCard
        title="Stats locales"
        subtitle={currentSet.title}
        actions={
          <button
            className="button button--ghost stats-reset-button"
            disabled={!canResetStats}
            onClick={() => dispatch({ type: "reset_set_stats", setId: currentSet.id })}
            type="button"
          >
            Redemarrer les stats
          </button>
        }
      >
        <div className="metric-grid">
          <article className="metric-card metric-card--stats">
            <span className="metric-card__label">Not studied</span>
            <strong className="metric-card__value">{summary.notStudied}</strong>
          </article>
          <article className="metric-card metric-card--stats">
            <span className="metric-card__label">Still learning</span>
            <strong className="metric-card__value">{summary.stillLearning}</strong>
          </article>
          <article className="metric-card metric-card--stats">
            <span className="metric-card__label">Mastered</span>
            <strong className="metric-card__value">{summary.mastered}</strong>
          </article>
          <article className="metric-card metric-card--stats">
            <span className="metric-card__label">Best test</span>
            <strong className="metric-card__value">{formatPercent(bestTestScore)}</strong>
          </article>
        </div>
      </SectionCard>

      <SectionCard title="Par carte" subtitle="Suivi local detaille">
        <div className="table-list">
          {currentSet.cards.map((card) => {
            const progress = progressByCard[card.id];
            return (
              <article className="table-row" key={card.id}>
                <div>
                  <strong>{card.term.text}</strong>
                  <p className="muted">{card.definition.text}</p>
                </div>
                <div className="table-row__meta">
                  <StatusPill status={progress?.status ?? "not_studied"} />
                  <small>Recall: {formatPercent(progress?.recallProbability ?? 0)}</small>
                </div>
              </article>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="Historique" subtitle="Sessions et records">
        {setHistory.length === 0 ? (
          <p className="muted">Aucune session enregistree.</p>
        ) : (
          <div className="session-list">
            {setHistory.map((session) => (
              <article className="session-row" key={session.id}>
                <div>
                  <strong>{session.kind}</strong>
                  <p className="muted">{formatDateTime(session.endedAt)}</p>
                </div>
                <div className="session-score">
                  <span>{formatPercent(session.score ?? 0)}</span>
                  <small>
                    {session.correctCount}/{session.totalCount}
                  </small>
                </div>
              </article>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
