import { useId, type ComponentProps } from 'react';
import styles from './AuthForm.module.css';

interface TextFieldProps extends ComponentProps<'input'> {
  label: string;
  /** Message to show under the input (the template's `@if (control.errors?.[...])`). */
  error?: string;
}

/**
 * Label + input + error, repeated 6× in the Angular templates. In React, repeated markup
 * becomes a component. Every other prop (`name`, `value`, `onChange`, `type`...) is
 * forwarded to the `<input>` with `{...inputProps}`.
 */
export function TextField({ label, error, ...inputProps }: TextFieldProps) {
  // `useId` gives a stable unique id, so label `htmlFor` works without hand-written ids.
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={styles.field}>
      {/* The decorative prompt sits outside <label> so the label text is exactly `label`. */}
      <div className={styles.label}>
        <span className={styles.prompt} aria-hidden="true">
          {'> '}
        </span>
        <label htmlFor={id}>{label}</label>
      </div>
      <input
        id={id}
        className={styles.input}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <div id={errorId} className={styles.error} role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
