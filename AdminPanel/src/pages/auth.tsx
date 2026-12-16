import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { ApiError, requestOtp } from '../api';
import { Banner, Btn, Card, Field } from '../ui';

type Mode = 'otp' | 'password';

export function LoginPage() {
  const { user, login, passwordLogin } = useAuth();
  const [mode, setMode] = useState<Mode>('otp');
  const [email, setEmail] = useState('admin@myturn.app');
  const [code, setCode] = useState('');
  const [pwEmail, setPwEmail] = useState('manager@marina.example');
  const [password, setPassword] = useState('ChangeMe123!');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A forced password change (mustChangePassword) is handled after routing by
  // App's Protected gate, so signed-in users always leave the login page here.
  if (user) {
    return <Navigate to="/" replace />;
  }

  function switchMode(next: Mode): void {
    setMode(next);
    setError(null);
    setSent(false);
  }

  async function onSend(): Promise<void> {
    setLoading(true);
    setError(null);
    try {
      await requestOtp(email);
      setSent(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not send code');
    } finally {
      setLoading(false);
    }
  }

  async function onVerify(): Promise<void> {
    setLoading(true);
    setError(null);
    try {
      await login(email, code);
    } catch (e) {
      const message =
        e instanceof ApiError
          ? e.code === 'otp_invalid'
            ? 'That code is incorrect.'
            : e.code === 'forbidden_role'
              ? 'This account is not an administrator.'
              : e.message
          : 'Sign in failed';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function onPasswordLogin(): Promise<void> {
    setLoading(true);
    setError(null);
    try {
      await passwordLogin(pwEmail, password);
    } catch (e) {
      const message =
        e instanceof ApiError
          ? e.code === 'invalid_credentials'
            ? 'Email or password is incorrect.'
            : e.message
          : 'Sign in failed';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <Card>
          <h1 style={{ marginTop: 0 }}>MyTurn Admin</h1>
          <div className="row" style={{ marginBottom: 12 }}>
            <Btn variant={mode === 'otp' ? undefined : 'ghost'} onClick={() => switchMode('otp')}>
              OTP login
            </Btn>
            <Btn variant={mode === 'password' ? undefined : 'ghost'} onClick={() => switchMode('password')}>
              Password login
            </Btn>
          </div>
          {error && <Banner tone="error">{error}</Banner>}

          {mode === 'otp' ? (
            <>
              <p className="muted">Sign in with your admin email. The backend sends a one-time code.</p>
              <Field label="Email">
                <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </Field>
              {sent && (
                <Field label="6-digit code">
                  <input
                    className="input"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    inputMode="numeric"
                    maxLength={6}
                  />
                </Field>
              )}
              <div className="row">
                {!sent ? (
                  <Btn onClick={onSend} disabled={loading || !email}>
                    Send code
                  </Btn>
                ) : (
                  <>
                    <Btn onClick={onVerify} disabled={loading || code.length !== 6}>
                      Verify & sign in
                    </Btn>
                    <Btn variant="ghost" onClick={onSend} disabled={loading}>
                      Resend
                    </Btn>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <p className="muted">Sign in with your email and password.</p>
              <Field label="Email">
                <input className="input" type="email" value={pwEmail} onChange={(e) => setPwEmail(e.target.value)} />
              </Field>
              <Field label="Password">
                <input
                  className="input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Field>
              <div className="row">
                <Btn onClick={onPasswordLogin} disabled={loading || !pwEmail || !password}>
                  Sign in
                </Btn>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

// Forced password-change gate shown when the signed-in user still has
// mustChangePassword set (temporary credential). Renders instead of the app
// shell until the password is rotated.
export function ChangePasswordPage() {
  const { changePassword, logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(): Promise<void> {
    setLoading(true);
    setError(null);
    try {
      await changePassword(currentPassword, newPassword);
    } catch (e) {
      const message =
        e instanceof ApiError
          ? e.code === 'invalid_credentials'
            ? 'Your current password is incorrect.'
            : e.code === 'password_reuse'
              ? 'Choose a password different from your current one.'
              : e.message
          : 'Could not change password';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <Card>
          <h1 style={{ marginTop: 0 }}>Change your password</h1>
          <p className="muted">You must set a new password before continuing.</p>
          {error && <Banner tone="error">{error}</Banner>}
          <Field label="Current password">
            <input
              className="input"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </Field>
          <Field label="New password">
            <input
              className="input"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </Field>
          <div className="row">
            <Btn onClick={onSubmit} disabled={loading || !currentPassword || !newPassword}>
              Update password
            </Btn>
            <Btn variant="ghost" onClick={logout} disabled={loading}>
              Sign out
            </Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}
