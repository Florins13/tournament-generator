import { useState, useTransition, type ChangeEvent, type SubmitEvent } from 'react';
import { Link } from 'react-router';
import { register } from '../../api/auth';
import styles from '../../components/AuthForm/AuthForm.module.css';
import { AuthPanel } from '../../components/AuthForm/AuthPanel';
import { TextField } from '../../components/AuthForm/TextField';
import { validateRegister, type RegisterValues } from './validateRegister';

type Field = keyof RegisterValues;

const EMPTY: RegisterValues = { username: '', email: '', password: '', confirmPassword: '' };
const ALL_TOUCHED: Record<Field, boolean> = {
  username: true,
  email: true,
  password: true,
  confirmPassword: true,
};

export function RegisterPage() {
  const [values, setValues] = useState<RegisterValues>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [result, setResult] = useState<'idle' | 'success' | 'error'>('idle');
  const [isPending, startTransition] = useTransition();

  const errors = validateRegister(values);
  const isValid = Object.keys(errors).length === 0;

  function bind(name: Field) {
    return {
      name,
      value: values[name],
      onChange: (event: ChangeEvent<HTMLInputElement>) =>
        setValues((previous) => ({ ...previous, [name]: event.target.value })),
      onBlur: () => setTouched((previous) => ({ ...previous, [name]: true })),
      error: touched[name] ? errors[name] : undefined,
    };
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched(ALL_TOUCHED);
    if (!isValid) return;

    const { username, email, password } = values;
    startTransition(async () => {
      try {
        await register({ username, email, password });
        setResult('success');
      } catch {
        setResult('error');
      }
    });
  }

  return (
    <AuthPanel title="CREATE ACCOUNT" subtitle="// register new system user">
      <form onSubmit={handleSubmit} noValidate>
        <TextField
          label="USERNAME"
          type="text"
          placeholder="choose a username"
          {...bind('username')}
        />
        <TextField label="EMAIL" type="email" placeholder="user@domain.com" {...bind('email')} />
        <TextField label="PASSWORD" type="password" placeholder="••••••••" {...bind('password')} />
        <TextField
          label="CONFIRM PASSWORD"
          type="password"
          placeholder="••••••••"
          {...bind('confirmPassword')}
        />

        <div className={styles.actions}>
          <button className={styles.primaryButton} type="submit" disabled={isPending}>
            {isPending ? 'CREATING…' : 'CREATE_ACCOUNT'}
          </button>
        </div>

        {result === 'success' && (
          <p className={styles.status} role="status">
            ACCOUNT_CREATED. You can sign in now.
          </p>
        )}
        {result === 'error' && (
          <div className={styles.error} role="alert">
            REGISTRATION_FAILED
          </div>
        )}

        <div className={styles.footer}>
          Have an account? <Link to="/login">SIGN_IN</Link>
        </div>
      </form>
    </AuthPanel>
  );
}
