import { use, useState } from 'react';
import { Link } from 'react-router';
import { AsyncBoundary } from '../../components/AsyncBoundary/AsyncBoundary';
import { Bracket } from '../../components/Bracket/Bracket';
import { CommandLine } from '../../components/CommandLine/CommandLine';
import type { Tournament } from '../../models/Tournament';
import { useTournaments } from '../../store/tournamentsContext';
import styles from './ViewPage.module.css';

export function ViewPage() {
  const { refresh } = useTournaments();

  return (
    <div className={styles.page}>
      <CommandLine cmd="ls" args="./tournaments" />
      <AsyncBoundary loadingLabel="fetching records" onRetry={refresh}>
        <TournamentList />
      </AsyncBoundary>
    </div>
  );
}

/** First 3 matches of the first phase: "ana vs bob · cid vs dan · …" */
function preview(tournament: Tournament): string {
  return (tournament.phases[0]?.matches ?? [])
    .slice(0, 3)
    .map((match) => `${match.playerOne ?? 'TBD'} vs ${match.playerTwo ?? 'TBD'}`)
    .join(' · ');
}

function TournamentList() {
  // `use()` SUSPENDS here until the promise resolves (the nearest <Suspense> shows its
  // fallback), and THROWS if it rejects (the nearest ErrorBoundary catches it).
  const tournaments = use(useTournaments().tournaments);
  // Was `step = signal(-1)`: which card is expanded (-1 = none).
  const [openIndex, setOpenIndex] = useState(-1);

  if (tournaments.length === 0) {
    return (
      <div className={styles.empty}>
        <span>// no tournaments found</span>
        <Link className={styles.actionButton} to="/home/new-tournament">
          [ CREATE_FIRST ]
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className={styles.info}>{tournaments.length} tournament(s) found</p>

      {tournaments.map((tournament, index) => {
        const expanded = openIndex === index;
        return (
          <article
            key={tournament.id}
            className={`${styles.card} ${expanded ? styles.expanded : ''}`}
          >
            <button
              className={styles.cardHeader}
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpenIndex(expanded ? -1 : index)}
            >
              <span className={styles.toggle} aria-hidden="true">
                {expanded ? '▼' : '▶'}
              </span>
              <span className={styles.id}>tournament_{index + 1}</span>
              <span className={styles.sep} aria-hidden="true">
                ──
              </span>
              <span className={styles.preview}>{preview(tournament)}</span>
              <span className={styles.badge}>{tournament.gameType}</span>
            </button>

            {expanded && (
              <div className={styles.cardBody}>
                <Bracket phases={tournament.phases} />
                <div className={styles.actions}>
                  <Link
                    className={styles.actionButton}
                    to={`/home/editTournament/${tournament.id}`}
                  >
                    [ EDIT ]
                  </Link>
                  {index > 0 && (
                    <button
                      className={`${styles.actionButton} ${styles.muted}`}
                      type="button"
                      onClick={() => setOpenIndex(index - 1)}
                    >
                      [ PREV ]
                    </button>
                  )}
                  {index < tournaments.length - 1 && (
                    <button
                      className={styles.actionButton}
                      type="button"
                      onClick={() => setOpenIndex(index + 1)}
                    >
                      [ NEXT ]
                    </button>
                  )}
                </div>
              </div>
            )}
          </article>
        );
      })}
    </>
  );
}
