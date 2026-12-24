import { useState } from 'react';
import { getLegumes, patchLegume } from '../../api/legumes';
import { CommandLine } from '../../components/CommandLine/CommandLine';
import { Loading } from '../../components/Loading/Loading';
import { useResource } from '../../hooks/useResource';
import type { Legume } from '../../models/Legume';
import { CreateLegumeForm } from './CreateLegumeForm';
import { legumeStats, summarize } from './legumeStats';
import styles from './LegumesPage.module.css';

// Module-level constant: the same [] every render (a new `[]` literal would be a new value).
const NO_LEGUMES: Legume[] = [];

interface LogEntry {
  time: string;
  summary: string;
}

export function LegumesPage() {
  // ─── httpResource → useResource (a custom hook = reusable stateful logic) ───
  // `getLegumes` is a module function, so it's stable (see the warning in useResource).
  const legumes = useResource(getLegumes, NO_LEGUMES);

  // ─── linkedSignal → "adjust state when a source changes" ───
  // `rows` is an editable copy. When the resource delivers a NEW array, we reset it DURING
  // render (React re-renders immediately, before painting). No effect needed.
  const [rows, setRows] = useState(legumes.value);
  const [source, setSource] = useState(legumes.value);
  if (legumes.value !== source) {
    setSource(legumes.value);
    setRows(legumes.value);
  }

  // ─── computed() → plain values computed during render ───
  // The component function re-runs on every state change, so these are always fresh.
  // No useMemo: it's a few additions. useMemo is for EXPENSIVE work (or stable identities).
  const stats = legumeStats(rows);
  const summary = summarize(stats);

  // ─── effect() + untracked() → "react to a change" DURING RENDER ───
  // The first version used useEffect(() => setLog(…), [summary]) and Oxlint flagged it
  // (react/set-state-in-effect): it renders, paints, runs the effect, then renders AGAIN.
  // Effects are for syncing with things OUTSIDE React (the fetch in useResource). Here we
  // compare with the previous value and update in the same render, like linkedSignal above.
  const [log, setLog] = useState<LogEntry[]>([]);
  const [loggedSummary, setLoggedSummary] = useState<string | null>(null);
  if (summary !== loggedSummary) {
    setLoggedSummary(summary);
    // `prev =>` reads the log without "depending" on it: that's what untracked() did.
    setLog((prev) => [...prev.slice(-4), { time: new Date().toLocaleTimeString(), summary }]);
  }

  const [actionError, setActionError] = useState<string | null>(null);

  function editPrice(id: number | null, price: number) {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, price } : row)));
  }

  async function updatePrice(legume: Legume) {
    if (legume.id === null) return;
    try {
      await patchLegume(legume.id, { price: legume.price });
      setActionError(null);
      legumes.reload(); // new data → `rows` resets (the linkedSignal behaviour)
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'UPDATE_FAILED');
    }
  }

  return (
    <main className={styles.page}>
      <CommandLine cmd="cat" args="./legumes --hooks" />

      {legumes.isLoading && <Loading label="loading legumes via useResource" />}
      {legumes.error != null && (
        <p className={styles.error} role="alert">
          useResource error:{' '}
          {legumes.error instanceof Error ? legumes.error.message : 'UNKNOWN_ERROR'}
        </p>
      )}

      <section className={styles.panel} aria-labelledby="stats-title">
        <h3 id="stats-title">
          Derived state <small>(was computed(): recalculated on every render)</small>
        </h3>
        <dl className={styles.statsGrid}>
          <Stat label="Total Legumes" value={String(stats.count)} />
          <Stat label="Average Price" value={`€${stats.average.toFixed(2)}`} />
          <Stat label="Total Value" value={`€${stats.totalValue.toFixed(2)}`} />
          <Stat
            label="Most Expensive"
            value={`${stats.mostExpensive?.name ?? 'N/A'} (€${stats.mostExpensive?.price ?? 0})`}
          />
        </dl>
      </section>

      <section className={styles.panel} aria-labelledby="log-title">
        <h3 id="log-title">
          Change log <small>(was effect() + untracked())</small>
        </h3>
        <ol className={styles.log} aria-label="effect log">
          {log.map((entry) => (
            <li key={`${entry.time}-${entry.summary}`}>
              [{entry.time}] {entry.summary}
            </li>
          ))}
        </ol>
      </section>

      <h3>
        All Legumes <small>(editable copy that resets on reload, was linkedSignal)</small>
      </h3>
      {actionError && (
        <p className={styles.error} role="alert">
          {actionError}
        </p>
      )}
      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Description</th>
            <th>Price</th>
            <th>Type</th>
            <th>Edit Price</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={6}>No legumes found.</td>
            </tr>
          ) : (
            rows.map((legume) => (
              <tr key={legume.id}>
                <td>{legume.id}</td>
                <td>{legume.name}</td>
                <td>{legume.description}</td>
                <td>{legume.price}</td>
                <td>{legume.legumeType}</td>
                <td>
                  <div className={styles.actionCell}>
                    <input
                      type="number"
                      aria-label={`${legume.name} price`}
                      value={legume.price}
                      onChange={(e) => editPrice(legume.id, e.target.valueAsNumber || 0)}
                    />
                    <button
                      className={styles.button}
                      type="button"
                      aria-label={`Update ${legume.name} price`}
                      onClick={() => void updatePrice(legume)}
                    >
                      Update Price
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <h3>
        Create New Legume <small>(controlled form + validate function, was Signal Forms)</small>
      </h3>
      <CreateLegumeForm onCreated={legumes.reload} />
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.statCard}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
