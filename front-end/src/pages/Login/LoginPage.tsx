import { useActionState } from 'react';
import { Link, useNavigate } from 'react-router';
import { login } from '../../api/auth';
import { ApiError } from '../../api/http';
import { setToken } from '../../auth/token';
import styles from '../../components/AuthForm/AuthForm.module.css';
import { AuthPanel } from '../../components/AuthForm/AuthPanel';
import { TextField } from '../../components/AuthForm/TextField';

interface LoginState {
  /** Sent back so the field can be refilled: React resets uncontrolled forms after an action. */
  username: string;
  errors: { username?: string; password?: string; form?: string };
}

const initialState: LoginState = { username: '', errors: {} };

/** `FormData.get` returns `string | File | null`: narrow it to a string. */
const textValue = (value: FormDataEntryValue | null) => (typeof value === 'string' ? value : '');

/*
 * React 19 "Actions" style: inputs are UNCONTROLLED (no state per keystroke).
 * On submit, React calls the action with the form's `FormData`, and whatever the action
 * returns becomes the new `state`. `isPending` is true while the async action runs.
 */
export function LoginPage() {
  const navigate = useNavigate();

  const [state, formAction, isPending] = useActionState(
    async (_previous: LoginState, formData: FormData): Promise<LoginState> => {
      const username = textValue(formData.get('username'));
      const password = textValue(formData.get('password'));

      const errors: LoginState['errors'] = {};
      if (!username) errors.username = 'USERNAME_REQUIRED';
      if (!password) errors.password = 'PASSWORD_REQUIRED';
      if (errors.username || errors.password) return { username, errors };

      try {
        const { token } = await login({ username, password });
        setToken(token);
        await navigate('/home/view');
        return initialState;
      } catch (error) {
        const isUnauthorized = error instanceof ApiError && error.status === 401;
        return {
          username,
          errors: { form: isUnauthorized ? 'INVALID_CREDENTIALS' : 'LOGIN_FAILED' },
        };
      }
    },
    initialState,
  );

  return (
    <AuthPanel title="TOURNAMENT.GEN" subtitle="// authenticate to continue">
      {/* noValidate: we show our own messages instead of the browser's bubbles */}
      <form action={formAction} noValidate>
        <TextField
          label="USERNAME"
          name="username"
          type="text"
          placeholder="enter username"
          autoComplete="username"
          defaultValue={state.username}
          error={state.errors.username}
        />
        <TextField
          label="PASSWORD"
          name="password"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          error={state.errors.password}
        />

        <div className={styles.forgot}>FORGOT_PASSWORD</div>

        <div className={styles.actions}>
          <button className={styles.primaryButton} type="submit" disabled={isPending}>
            {isPending ? 'AUTHENTICATING…' : 'AUTHENTICATE'}
          </button>
        </div>

        {state.errors.form && (
          <div className={styles.error} role="alert">
            {state.errors.form}
          </div>
        )}

        <div className={styles.footer}>
          No account? <Link to="/register">CREATE_ACCOUNT</Link>
        </div>
      </form>
    </AuthPanel>
  );
}
