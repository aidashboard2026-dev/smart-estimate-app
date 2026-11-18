
import React, { useState } from 'react';
import {
  Chrome,
  ShieldCheck,
  Loader2,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';

import { useAuthStore } from '../../stores/authStore';

type AuthMode = 'login' | 'signup' | 'forgot';

export const LoginPage: React.FC = () => {
  const {
    user,
    isLoading,
    authError,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    resetPassword,
    verifyBackendProfile,
  } = useAuthStore();

  const [mode, setMode] = useState<AuthMode>('login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const busy = submitting || isLoading;

  const changeMode = (newMode: AuthMode) => {
    setMode(newMode);
    setFormError('');
    setSuccessMessage('');
  };

  const handleGoogleLogin = async () => {
    setFormError('');
    setSuccessMessage('');
    setSubmitting(true);

    try {
      if (user) {
        await verifyBackendProfile();
      } else {
        await signInWithGoogle();
      }
    } catch {
      // Error is displayed through authStore.
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setFormError('');
    setSuccessMessage('');

    if (!email.trim()) {
      setFormError('Please enter your email address.');
      return;
    }

    setSubmitting(true);

    try {
      if (mode === 'login') {
        if (!password) {
          setFormError('Please enter your password.');
          return;
        }

        await signInWithEmail(email, password);
      }

      if (mode === 'signup') {
        if (!name.trim()) {
          setFormError('Please enter your name.');
          return;
        }

        if (password.length < 6) {
          setFormError('Password must contain at least 6 characters.');
          return;
        }

        if (password !== confirmPassword) {
          setFormError('Passwords do not match.');
          return;
        }

        await signUpWithEmail(name, email, password);

        setSuccessMessage('Account created successfully. Verifying your account...');
      }

      if (mode === 'forgot') {
        await resetPassword(email);

        setSuccessMessage(
          'If an account exists for this email, a password reset email will be sent. Please check your inbox and spam folder.'
        );

        setPassword('');
      }
    } catch {
      // Firebase errors are displayed through authStore.
    } finally {
      setSubmitting(false);
    }
  };

  const errorMessage = formError || authError;

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">

        {/* Logo */}
        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/20 flex items-center justify-center">
            <ShieldCheck size={34} className="text-indigo-400" />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-bold text-white text-center">
          Smart Estimate
        </h1>

        <p className="text-slate-400 text-sm text-center mt-2">
          {mode === 'login' && 'Sign in to manage your business documents'}
          {mode === 'signup' && 'Create your Smart Estimate account'}
          {mode === 'forgot' && 'Reset your account password'}
        </p>

        {/* Back button */}
        {mode !== 'login' && (
          <button
            type="button"
            onClick={() => changeMode('login')}
            className="mt-5 flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
          >
            <ArrowLeft size={16} />
            Back to sign in
          </button>
        )}

        {/* Error */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm"
          >
            {errorMessage}
          </div>
        )}

        {/* Success */}
        {successMessage && (
          <div
            role="status"
            className="mt-5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-start gap-2"
          >
            <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Email Form */}
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">

          {/* Name */}
          {mode === 'signup' && (
            <div>
              <label className="block text-sm text-slate-300 mb-2">
                Full Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  disabled={busy}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-slate-600 outline-none focus:border-indigo-500 transition disabled:opacity-50"
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
                required
                disabled={busy}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-slate-600 outline-none focus:border-indigo-500 transition disabled:opacity-50"
              />
            </div>
          </div>

          {/* Password */}
          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-slate-300">
                  Password
                </label>

                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => changeMode('forgot')}
                    className="text-xs text-indigo-400 hover:text-indigo-300"
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete={
                    mode === 'signup' ? 'new-password' : 'current-password'
                  }
                  required
                  minLength={6}
                  disabled={busy}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 pl-10 pr-12 text-white placeholder:text-slate-600 outline-none focus:border-indigo-500 transition disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}

          {/* Confirm Password */}
          {mode === 'signup' && (
            <div>
              <label className="block text-sm text-slate-300 mb-2">
                Confirm Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  disabled={busy}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 pl-10 pr-12 text-white placeholder:text-slate-600 outline-none focus:border-indigo-500 transition disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-xl transition"
          >
            {busy ? (
              <Loader2 size={19} className="animate-spin" />
            ) : mode === 'forgot' ? (
              <KeyRound size={19} />
            ) : null}

            {busy
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : mode === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Email'}
          </button>
        </form>

        {/* Google Login */}
        {mode === 'login' && (
          <>
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-slate-800" />
              <span className="text-xs text-slate-500">OR</span>
              <div className="flex-1 h-px bg-slate-800" />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={busy}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-200 disabled:opacity-50 text-slate-900 font-semibold py-3 px-4 rounded-xl transition"
            >
              {busy ? (
                <Loader2 size={19} className="animate-spin" />
              ) : (
                <Chrome size={20} />
              )}

              {user ? 'Retry account verification' : 'Continue with Google'}
            </button>
          </>
        )}

        {/* Signup / Login Links */}
        {mode === 'login' && (
          <p className="text-sm text-slate-400 text-center mt-6">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => changeMode('signup')}
              className="text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              Sign up
            </button>
          </p>
        )}

        {mode === 'signup' && (
          <p className="text-sm text-slate-400 text-center mt-6">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => changeMode('login')}
              className="text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              Sign in
            </button>
          </p>
        )}

        {mode === 'forgot' && (
          <p className="text-xs text-slate-500 text-center mt-5">
            Enter the email address associated with your account.
          </p>
        )}

        {/* Footer */}
        <p className="text-xs text-slate-500 text-center mt-7">
          Secure authentication powered by Firebase
        </p>

      </div>
    </div>
  );
};

export default LoginPage;
