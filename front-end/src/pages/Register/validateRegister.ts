export interface RegisterValues {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export type RegisterErrors = Partial<Record<keyof RegisterValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister(values: RegisterValues): RegisterErrors {
  const errors: RegisterErrors = {};

  if (!values.username) errors.username = 'USERNAME_REQUIRED';

  if (!values.email) errors.email = 'EMAIL_REQUIRED';
  else if (!EMAIL_PATTERN.test(values.email)) errors.email = 'EMAIL_INVALID';

  if (!values.password) errors.password = 'PASSWORD_REQUIRED';

  if (!values.confirmPassword) errors.confirmPassword = 'CONFIRM_PASSWORD_REQUIRED';
  else if (values.confirmPassword !== values.password)
    errors.confirmPassword = 'PASSWORDS_DO_NOT_MATCH';

  return errors;
}
