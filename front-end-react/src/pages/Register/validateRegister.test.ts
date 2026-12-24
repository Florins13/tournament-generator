import { describe, expect, it } from 'vite-plus/test';
import { validateRegister, type RegisterValues } from './validateRegister';

const valid: RegisterValues = {
  username: 'ana',
  email: 'ana@mail.com',
  password: 'secret',
  confirmPassword: 'secret',
};

describe('validateRegister', () => {
  it('returns no errors for valid values', () => {
    expect(validateRegister(valid)).toEqual({});
  });

  it('requires every field', () => {
    expect(
      validateRegister({ username: '', email: '', password: '', confirmPassword: '' }),
    ).toEqual({
      username: 'USERNAME_REQUIRED',
      email: 'EMAIL_REQUIRED',
      password: 'PASSWORD_REQUIRED',
      confirmPassword: 'CONFIRM_PASSWORD_REQUIRED',
    });
  });

  it('rejects a malformed email', () => {
    expect(validateRegister({ ...valid, email: 'ana@' }).email).toBe('EMAIL_INVALID');
  });

  it('flags mismatching passwords (the old confirmedValidator)', () => {
    expect(validateRegister({ ...valid, confirmPassword: 'other' })).toEqual({
      confirmPassword: 'PASSWORDS_DO_NOT_MATCH',
    });
  });
});
