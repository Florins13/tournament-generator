import { use } from 'react';
import { AsyncBoundary } from '../../components/AsyncBoundary/AsyncBoundary';
import { CommandLine } from '../../components/CommandLine/CommandLine';
import { useTournaments } from '../../store/tournamentsContext';
import { TournamentList } from './TournamentList';
import styles from './ViewPage.module.css';

export function ViewPage() {
  const { refresh } = useTournaments();

  return (
    <div className={styles.page}>
      <CommandLine cmd="ls" args="./tournaments" />
      <AsyncBoundary loadingLabel="fetching records" onRetry={refresh}>
        <StoreTournamentList />
      </AsyncBoundary>
    </div>
  );
}

function StoreTournamentList() {
  // `use()` SUSPENDS here until the promise resolves (the nearest <Suspense> shows its
  // fallback), and THROWS if it rejects (the nearest ErrorBoundary catches it).
  const tournaments = use(useTournaments().tournaments);
  return <TournamentList tournaments={tournaments} basePath="/home" />;
}
