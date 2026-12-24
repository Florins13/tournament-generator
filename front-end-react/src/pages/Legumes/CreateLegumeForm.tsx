import { useId, useState, useTransition, type SubmitEvent } from 'react';
import { createLegume } from '../../api/legumes';
import { LegumeType } from '../../models/Legume';
import styles from './LegumesPage.module.css';
import { validateLegume, type NewLegume } from './validateLegume';

const LEGUME_TYPES = Object.values(LegumeType);
const EMPTY: NewLegume = { name: '', description: '', price: 0, legumeType: LegumeType.PEANUTS };

/** Signal Forms → one `useState` object for the model + one for "touched". */
export function CreateLegumeForm({ onCreated }: { onCreated: () => void }) {
  const [legume, setLegume] = useState(EMPTY);
  const [touched, setTouched] = useState({ name: false, description: false });
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const id = useId();

  // `form().invalid()` / `field().errors()`: derived during render, never stored.
  const errors = validateLegume(legume);
  const invalid = Object.keys(errors).length > 0;

  // One generic updater instead of a FormField directive per input.
  function update<K extends keyof NewLegume>(key: K, value: NewLegume[K]) {
    setLegume((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (invalid) return;
    startTransition(async () => {
      try {
        await createLegume(legume);
        setLegume(EMPTY);
        setTouched({ name: false, description: false });
        setError(null);
        onCreated();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'CREATE_FAILED');
      }
    });
  }

  return (
    <form className={styles.createForm} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor={`${id}-name`}>Name</label>
        <input
          id={`${id}-name`}
          value={legume.name}
          onChange={(e) => update('name', e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
          aria-invalid={touched.name && !!errors.name}
          placeholder="Name"
        />
        {touched.name && errors.name && (
          <span className={styles.fieldError} role="alert">
            {errors.name}
          </span>
        )}
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-description`}>Description</label>
        <input
          id={`${id}-description`}
          value={legume.description}
          onChange={(e) => update('description', e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, description: true }))}
          aria-invalid={touched.description && !!errors.description}
          placeholder="Description"
        />
        {touched.description && errors.description && (
          <span className={styles.fieldError} role="alert">
            {errors.description}
          </span>
        )}
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-price`}>Price</label>
        <input
          id={`${id}-price`}
          type="number"
          value={legume.price}
          onChange={(e) => update('price', e.target.valueAsNumber || 0)}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-type`}>Type</label>
        <select
          id={`${id}-type`}
          value={legume.legumeType}
          onChange={(e) => update('legumeType', e.target.value as LegumeType)}
        >
          {LEGUME_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>
      <button className={styles.button} type="submit" disabled={invalid || isPending}>
        {isPending ? 'Creating…' : 'Create Legume'}
      </button>
      {error && (
        <span className={styles.fieldError} role="alert">
          {error}
        </span>
      )}
    </form>
  );
}
