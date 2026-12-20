import React, { useState } from 'react';
import { Eye, EyeOff, Shield, X } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';

export type AuthMode = 'login' | 'signup';

interface AuthScreenProps {
  mode: AuthMode;
  onChangeMode: (mode: AuthMode) => void;
  onContinueAsGuest: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  mode,
  onChangeMode,
  onContinueAsGuest,
}) => {
  const { t } = usePreferences();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedPreview, setSubmittedPreview] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (mode === 'signup' && password !== confirmPassword) {
      setFormError(t('authPasswordMismatch'));
      setSubmittedPreview(false);
      return;
    }

    setSubmittedPreview(true);
  };

  const fieldClass =
    'w-full bg-[#f4f6f9] dark:bg-[#0a1220] text-[#121826] dark:text-slate-100 placeholder:text-slate-400 text-sm rounded-md border border-[#cfd7e2] dark:border-[#2a3850] px-3 py-2.5 focus:outline-none focus:border-orange-500';

  return (
    <div className="fixed inset-0 z-[2000] bg-[#0a1220]/70 flex items-center justify-center p-4">
      <div className="relative w-full max-w-[820px] grid md:grid-cols-[0.9fr_1.1fr] overflow-hidden rounded-lg bg-white dark:bg-[#121c2e] border border-[#d5dce6] dark:border-[#2a3850] shadow-2xl">
        <aside className="hidden md:flex flex-col justify-between bg-[#0c1a2e] text-white p-7">
          <div>
            <div className="w-10 h-10 rounded-md bg-orange-500 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <h2 className="mt-5 text-xl font-extrabold tracking-tight">{t('brandName')}</h2>
            <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-400">
              {t('brandTag')}
            </p>
            <p className="mt-5 text-sm leading-relaxed text-slate-300">
              {mode === 'login' ? t('authLoginSubtitle') : t('authSignUpSubtitle')}
            </p>
          </div>
          <p className="text-[11px] text-slate-400">{t('guestMode')}</p>
        </aside>

        <div className="relative p-6 sm:p-7 space-y-4">
          <button
            type="button"
            onClick={onContinueAsGuest}
            className="absolute top-3 right-3 p-1.5 rounded-md text-slate-400 hover:text-[#0c1a2e] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1b2740] cursor-pointer"
            aria-label={t('closeAuth')}
          >
            <X className="w-4 h-4" />
          </button>

          <div className="md:hidden flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-orange-500 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0c1a2e] dark:text-white">
                {mode === 'login' ? t('authLoginTitle') : t('authSignUpTitle')}
              </h2>
            </div>
          </div>

          <div className="hidden md:block pr-6">
            <h2 className="text-lg font-bold text-[#0c1a2e] dark:text-white">
              {mode === 'login' ? t('authLoginTitle') : t('authSignUpTitle')}
            </h2>
            <p className="text-xs text-[#5c6b80] dark:text-slate-400 mt-1">
              {mode === 'login' ? t('authLoginSubtitle') : t('authSignUpSubtitle')}
            </p>
          </div>

          <p className="text-[11px] leading-relaxed text-amber-950 dark:text-amber-100 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-md px-3 py-2">
            {t('authFutureNotice')}
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-[11px] font-semibold text-[#5c6b80] dark:text-slate-400 mb-1"
                >
                  {t('fullNameLabel')}
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t('fullNamePlaceholder')}
                  className={fieldClass}
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-[11px] font-semibold text-[#5c6b80] dark:text-slate-400 mb-1"
              >
                {t('emailLabel')}
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('emailPlaceholder')}
                className={fieldClass}
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-[11px] font-semibold text-[#5c6b80] dark:text-slate-400 mb-1"
              >
                {t('passwordLabel')}
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${fieldClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0c1a2e] dark:hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                  <span className="sr-only">
                    {showPassword ? t('hidePassword') : t('showPassword')}
                  </span>
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-confirm"
                  className="block text-[11px] font-semibold text-[#5c6b80] dark:text-slate-400 mb-1"
                >
                  {t('confirmPasswordLabel')}
                </label>
                <input
                  id="auth-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={fieldClass}
                />
              </div>
            )}

            {formError && (
              <p className="text-xs text-rose-600 dark:text-rose-300">{formError}</p>
            )}

            {submittedPreview && (
              <p className="text-xs text-[#0c1a2e] dark:text-sky-200 bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 rounded-md px-3 py-2">
                {t('authPreviewSubmitted')}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-md text-sm font-semibold bg-orange-500 hover:bg-orange-400 text-white cursor-pointer"
            >
              {mode === 'login' ? t('loginButton') : t('createAccountButton')}
            </button>
          </form>

          <div className="flex flex-col items-center gap-2 text-xs text-[#5c6b80] dark:text-slate-400">
            {mode === 'login' ? (
              <p>
                {t('noAccountText')}{' '}
                <button
                  type="button"
                  onClick={() => {
                    onChangeMode('signup');
                    setFormError(null);
                    setSubmittedPreview(false);
                  }}
                  className="font-semibold text-orange-600 dark:text-orange-400 cursor-pointer"
                >
                  {t('signUp')}
                </button>
              </p>
            ) : (
              <p>
                {t('haveAccountText')}{' '}
                <button
                  type="button"
                  onClick={() => {
                    onChangeMode('login');
                    setFormError(null);
                    setSubmittedPreview(false);
                  }}
                  className="font-semibold text-orange-600 dark:text-orange-400 cursor-pointer"
                >
                  {t('login')}
                </button>
              </p>
            )}
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="font-semibold text-[#0c1a2e] dark:text-white underline underline-offset-2 cursor-pointer"
            >
              {t('continueAsGuest')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
