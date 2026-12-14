import { useState, type FormEvent } from 'react';
import { Field, Stack, Button, AuthCard, Segmented } from '@ex-operato/design-kit';

import { API_URL } from '../config';
import { DetailPage } from '../components/ui';
import { loginUser, hideDetail, registerUser } from '../state';

type Mode = 'login' | 'register';

const MODES = [
  { value: 'login', label: 'Sign In' },
  { value: 'register', label: 'Sign Up' },
] as const;

const GOOGLE_AUTH_URL = API_URL + '/auth/google';

const GoogleMark = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      fill="#EA4335"
    />
  </svg>
);

/** Optional sign-in. Guests open it from the tab bar or the You page. */
export default function SignIn() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const close = () => hideDetail('auth');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (mode === 'register' && !name) {
      setError('Please enter your name.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await loginUser({ email: email, password: password });
      } else {
        await registerUser({ email: email, password: password, name: name });
      }
      // Signed in - back to the app.
      close();
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'An unexpected error occurred. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <DetailPage id="auth" title="Sign In" backLabel="Close">
      <AuthCard
        logo={<span className="of-hero-emoji">⛪</span>}
        title={<span className="of-display">Our Father</span>}
        lede={
          mode === 'login'
            ? 'Sign in to connect with your parish'
            : 'Create an account to join the community'
        }
        error={error || undefined}
      >
        <form onSubmit={submit}>
          <Stack gap={14}>
            <Segmented
              label="Sign in or sign up"
              value={mode}
              options={MODES}
              disabled={loading}
              onChange={(m) => {
                setMode(m);
                setError('');
              }}
            />

            {mode === 'register' && (
              <Field
                label="Full Name"
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                required
                disabled={loading}
                value={name}
                onChange={(e) => setName(e.currentTarget.value)}
              />
            )}
            <Field
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="your.email@example.com"
              required
              disabled={loading}
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
            />
            <Field
              label="Password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="••••••••"
              required
              disabled={loading}
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
            />

            <Button type="submit" block disabled={loading}>
              {loading
                ? mode === 'login'
                  ? 'Signing In...'
                  : 'Registering...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </Button>

            <div className="of-divider">or</div>

            <Button variant="secondary" block href={GOOGLE_AUTH_URL} icon={<GoogleMark />}>
              {mode === 'login' ? 'Sign In with Google' : 'Sign Up with Google'}
            </Button>

            <Button variant="plain" disabled={loading} onClick={close}>
              Continue as guest
            </Button>
          </Stack>
        </form>
      </AuthCard>
    </DetailPage>
  );
}
