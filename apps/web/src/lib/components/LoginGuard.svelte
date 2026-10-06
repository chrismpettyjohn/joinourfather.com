<script lang="ts">
  import { loginUser, registerUser, activeDetail, hideDetail } from '../stores';
  import { API_URL } from '../config';

  let mode: 'login' | 'register' = 'login';
  let email = '';
  let password = '';
  let name = '';
  let error = '';
  let loading = false;

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    error = '';

    if (!email || !password) {
      error = 'Please fill in all required fields.';
      return;
    }

    if (mode === 'register' && !name) {
      error = 'Please enter your name.';
      return;
    }

    loading = true;
    try {
      if (mode === 'login') {
        await loginUser({ email, password });
      } else {
        await registerUser({ email, password, name });
      }
      // Signed in successfully — dismiss the overlay back to the app.
      continueAsGuest();
    } catch (err: any) {
      console.error(err);
      error = err.message || 'An unexpected error occurred. Please try again.';
    } finally {
      loading = false;
    }
  }

  function toggleMode(newMode: 'login' | 'register') {
    mode = newMode;
    error = '';
  }

  function continueAsGuest() {
    hideDetail('auth');
  }

  const googleAuthUrl = API_URL + '/auth/google';
</script>

{#if $activeDetail === 'auth'}
<div class="auth-container">
  <button type="button" class="auth-close" aria-label="Close" onclick={continueAsGuest}>←</button>
  <div class="auth-card">
    <div class="auth-header">
      <div class="auth-logo">⛪</div>
      <h1 class="auth-title">Our Father</h1>
      <p class="auth-subtitle">
        {mode === 'login' ? 'Sign in to connect with your parish' : 'Create an account to join the community'}
      </p>
    </div>

    <!-- Tabs -->
    <div class="auth-tabs">
      <button 
        type="button" 
        class="auth-tab {mode === 'login' ? 'active' : ''}" 
        onclick={() => toggleMode('login')}
        disabled={loading}
      >
        Sign In
      </button>
      <button 
        type="button" 
        class="auth-tab {mode === 'register' ? 'active' : ''}" 
        onclick={() => toggleMode('register')}
        disabled={loading}
      >
        Sign Up
      </button>
    </div>

    <!-- Form -->
    <form onsubmit={handleSubmit} class="auth-form">
      {#if error}
        <div class="auth-error-alert" role="alert">
          <span class="error-icon">⚠️</span>
          <span class="error-message">{error}</span>
        </div>
      {/if}

      {#if mode === 'register'}
        <div class="form-group">
          <label for="reg-name">Full Name</label>
          <input 
            type="text" 
            id="reg-name" 
            bind:value={name} 
            placeholder="John Doe" 
            required 
            disabled={loading}
          />
        </div>
      {/if}

      <div class="form-group">
        <label for="auth-email">Email Address</label>
        <input 
          type="email" 
          id="auth-email" 
          bind:value={email} 
          placeholder="your.email@example.com" 
          required 
          disabled={loading}
        />
      </div>

      <div class="form-group">
        <label for="auth-password">Password</label>
        <input 
          type="password" 
          id="auth-password" 
          bind:value={password} 
          placeholder="••••••••" 
          required 
          disabled={loading}
        />
      </div>

      <button type="submit" class="btn btn-gold auth-submit-btn" disabled={loading}>
        {#if loading}
          <span class="spinner"></span> {mode === 'login' ? 'Signing In...' : 'Registering...'}
        {:else}
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        {/if}
      </button>

      <div class="auth-divider">
        <span>or</span>
      </div>

      <a href={googleAuthUrl} class="btn-google" style="text-decoration: none;">
        <svg class="google-icon" viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
        </svg>
        {mode === 'login' ? 'Sign In with Google' : 'Sign Up with Google'}
      </a>

      <button type="button" class="auth-guest-link" onclick={continueAsGuest} disabled={loading}>
        Continue as guest
      </button>
    </form>
  </div>
</div>
{/if}

<style>
  .auth-container {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    z-index: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: 24px;
    background: var(--bg-warm);
    transition: background 0.3s;
    width: 100%;
    overflow-y: auto;
  }

  .auth-close {
    position: absolute;
    top: 16px;
    left: 16px;
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    border: none;
    background: var(--card);
    box-shadow: var(--shadow);
    cursor: pointer;
    font-size: 18px;
    color: var(--text);
  }

  .auth-guest-link {
    margin-top: 4px;
    background: transparent;
    border: none;
    color: var(--text-secondary);
    font-size: 14px;
    font-weight: 600;
    text-decoration: underline;
    cursor: pointer;
    padding: 8px;
  }
  .auth-guest-link:hover:not(:disabled) {
    color: var(--text);
  }
  .auth-guest-link:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .auth-card {
    width: 100%;
    max-width: 420px;
    background: var(--card);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    border: 1px solid var(--border);
    padding: 32px 24px;
    animation: cardFadeIn 0.3s ease-out;
  }

  @keyframes cardFadeIn {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .auth-header {
    text-align: center;
    margin-bottom: 28px;
  }

  .auth-logo {
    font-size: 40px;
    margin-bottom: 12px;
    display: inline-block;
    filter: drop-shadow(0 2px 8px rgba(212, 160, 84, 0.2));
  }

  .auth-title {
    font-family: 'Cinzel', serif;
    font-size: 28px;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 6px;
  }

  .auth-subtitle {
    font-size: 14px;
    color: var(--text-secondary);
  }

  .auth-tabs {
    display: flex;
    background: var(--bg-warm);
    padding: 4px;
    border-radius: var(--radius-sm);
    margin-bottom: 24px;
    border: 1px solid var(--border);
  }

  .auth-tab {
    flex: 1;
    background: transparent;
    border: none;
    padding: 8px 12px;
    font-size: 14px;
    font-weight: 600;
    color: var(--text-secondary);
    border-radius: var(--radius-xs);
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .auth-tab.active {
    background: var(--card);
    color: var(--primary);
    box-shadow: var(--shadow);
  }

  .auth-tab:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }

  .auth-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .auth-error-alert {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    background: rgba(220, 38, 38, 0.08);
    border: 1.5px solid var(--error);
    border-radius: var(--radius-xs);
    padding: 12px;
    animation: errorShake 0.3s ease-in-out;
  }

  @keyframes errorShake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-4px); }
    75% { transform: translateX(4px); }
  }

  .error-icon {
    font-size: 16px;
    flex-shrink: 0;
  }

  .error-message {
    font-size: 13px;
    font-weight: 500;
    color: var(--error);
    line-height: 1.4;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .form-group label {
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
  }

  .form-group input {
    width: 100%;
    padding: 12px 14px;
    font-size: 14px;
    background: var(--bg-warm);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-sm);
    color: var(--text);
    transition: all 0.2s ease;
    outline: none;
  }

  .form-group input:focus {
    border-color: var(--accent-gold);
    background: var(--card);
    box-shadow: 0 0 0 3px rgba(212, 160, 84, 0.15);
  }

  .form-group input:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }

  .auth-submit-btn {
    margin-top: 6px;
    padding: 12px;
    font-size: 15px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    border-radius: var(--radius-sm);
    width: 100%;
    border: none;
  }

  .spinner {
    width: 18px;
    height: 18px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: #fff;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .btn-gold {
    background: var(--accent-gold);
    color: var(--text);
    transition: all 0.2s ease;
  }
  .btn-gold:hover:not(:disabled) {
    background: var(--accent-gold-light);
  }
  .btn-gold:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .auth-divider {
    display: flex;
    align-items: center;
    text-align: center;
    margin: 8px 0;
    color: var(--text-light);
    font-size: 13px;
  }
  .auth-divider::before,
  .auth-divider::after {
    content: '';
    flex: 1;
    border-bottom: 1.5px solid var(--border);
  }
  .auth-divider::before {
    margin-right: 12px;
  }
  .auth-divider::after {
    margin-left: 12px;
  }
  .btn-google {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    background: var(--card);
    color: var(--text);
    border: 1.5px solid var(--border);
    padding: 12px;
    font-size: 15px;
    font-weight: 600;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: all 0.2s ease;
    width: 100%;
  }
  .btn-google:hover:not(:disabled) {
    background: var(--bg-warm);
    border-color: var(--text-light);
  }
  .btn-google:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  .google-icon {
    flex-shrink: 0;
  }
</style>
