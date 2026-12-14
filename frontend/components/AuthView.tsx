import React, { useState } from 'react';
import { Cloud, Eye, EyeOff, Moon, Sun, RefreshCw, ShieldCheck, ArrowLeftRight, FolderLock } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthViewProps {
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  colorTheme: 'default' | 'noir';
  onToggleColorTheme: () => void;
  isRegisterMode: boolean;
  onSwitchMode: (register: boolean) => void;
  isLoggingIn: boolean;
  loginError: string | null;
  regSettings: any;
  onLogin: (e: React.FormEvent<HTMLFormElement>) => void;
  onRegister: (e: React.FormEvent<HTMLFormElement>) => void;
}

export default function AuthView({
  isDarkMode,
  onToggleDarkMode,
  colorTheme,
  onToggleColorTheme,
  isRegisterMode,
  onSwitchMode,
  isLoggingIn,
  loginError,
  regSettings,
  onLogin,
  onRegister,
}: AuthViewProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const isRegDisabled = regSettings?.registrationEnabled === false;
  const isWebRegDisabled = regSettings?.webRegistrationEnabled === false;
  const canRegisterOnWeb = Boolean(regSettings && !isRegDisabled && !isWebRegDisabled);

  return (
    <div
      className={`min-h-screen bg-[var(--bg)] text-[var(--tx)] flex flex-col lg:grid lg:grid-cols-[1.08fr_1fr] relative transition-colors duration-200 ${
        isDarkMode ? 'dark' : ''
      }`}
    >
      {/* Top-right Theme Controls */}
      <div className="fixed top-5 right-5 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleColorTheme}
          className="h-9 px-3 rounded-full bg-[var(--sf)] border border-[var(--bd)] text-[var(--sub)] hover:text-[var(--tx)] text-xs font-medium flex items-center gap-2 transition-colors"
          title={colorTheme === 'noir' ? 'Switch to Midnight Blue palette' : 'Switch to Noir palette'}
        >
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              colorTheme === 'noir' ? 'bg-[var(--tx)]' : 'bg-[#2f6feb]'
            }`}
          />
          <span className="hidden sm:inline">{colorTheme === 'noir' ? 'Noir' : 'Midnight'}</span>
        </button>
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="w-9 h-9 rounded-full bg-[var(--sf)] border border-[var(--bd)] text-[var(--sub)] hover:text-[var(--tx)] flex items-center justify-center transition-colors"
          title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      {/* Left Brand Showcase Panel (Desktop) */}
      <div className="hidden lg:flex flex-col justify-between p-12 xl:p-16 bg-[var(--rail)] border-r border-[var(--bd)] relative overflow-hidden">
        {/* Subtle Ambient Mesh */}
        <div
          className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-32 -right-20 w-[420px] h-[420px] rounded-full opacity-15 blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--primary-accent) 0%, transparent 72%)' }}
        />

        {/* Brand Mark */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] flex items-center justify-center shadow-md shadow-black/15">
            <Cloud size={22} fill="currentColor" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-[var(--tx)] block leading-none">
              Cloudyte
            </span>
            <span className="text-[11px] font-medium text-[var(--sub)]">
              Unified Cloud Workspace
            </span>
          </div>
        </div>

        {/* Center Illustration + Copy */}
        <div className="relative z-10 max-w-md space-y-8 my-auto py-8">
          {/* Clean Vector Workspace Illustration */}
          <div className="w-full max-w-[380px] rounded-3xl bg-[var(--sf)] border border-[var(--bd)] p-6 shadow-sm">
            <svg
              viewBox="0 0 340 205"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto block"
              aria-hidden="true"
            >
              {/* Subtle background grid lines */}
              <rect x="8" y="10" width="324" height="185" rx="18" fill="var(--bg)" fillOpacity="0.65" />

              {/* Left sidebar rail preview */}
              <rect x="20" y="24" width="66" height="157" rx="12" fill="var(--sf)" stroke="var(--bd)" strokeWidth="1" />
              <rect x="30" y="36" width="22" height="22" rx="7" fill="var(--primary)" />
              <rect x="30" y="72" width="46" height="9" rx="4.5" fill="var(--primary)" fillOpacity="0.22" />
              <rect x="30" y="90" width="38" height="7" rx="3.5" fill="var(--bd)" />
              <rect x="30" y="106" width="42" height="7" rx="3.5" fill="var(--bd)" />
              <rect x="30" y="122" width="32" height="7" rx="3.5" fill="var(--bd)" />

              {/* Center file cards */}
              <rect x="98" y="24" width="136" height="24" rx="8" fill="var(--sf)" stroke="var(--bd)" strokeWidth="1" />
              <circle cx="111" cy="36" r="4" stroke="var(--sub)" strokeWidth="1.5" />
              <rect x="121" y="33" width="62" height="6" rx="3" fill="var(--bd)" />

              {/* File rows */}
              <rect x="98" y="58" width="136" height="34" rx="10" fill="var(--sf)" stroke="var(--bd)" strokeWidth="1" />
              <rect x="108" y="66" width="18" height="18" rx="6" fill="var(--primary)" fillOpacity="0.18" />
              <rect x="133" y="69" width="58" height="5.5" rx="2.75" fill="var(--tx)" fillOpacity="0.72" />
              <rect x="133" y="79" width="34" height="4" rx="2" fill="var(--sub)" fillOpacity="0.45" />

              <rect x="98" y="100" width="136" height="34" rx="10" fill="var(--sf)" stroke="var(--bd)" strokeWidth="1" />
              <rect x="108" y="108" width="18" height="18" rx="6" fill="#2aabee" fillOpacity="0.22" />
              <rect x="133" y="111" width="68" height="5.5" rx="2.75" fill="var(--tx)" fillOpacity="0.72" />
              <rect x="133" y="121" width="42" height="4" rx="2" fill="var(--sub)" fillOpacity="0.45" />

              <rect x="98" y="142" width="136" height="39" rx="10" fill="var(--sf)" stroke="var(--bd)" strokeWidth="1" />
              <rect x="108" y="152" width="18" height="18" rx="6" fill="#52c592" fillOpacity="0.24" />
              <rect x="133" y="155" width="52" height="5.5" rx="2.75" fill="var(--tx)" fillOpacity="0.72" />
              <rect x="133" y="165" width="38" height="4" rx="2" fill="var(--sub)" fillOpacity="0.45" />

              {/* Right storage gauge card */}
              <rect x="244" y="24" width="76" height="157" rx="12" fill="var(--sf)" stroke="var(--bd)" strokeWidth="1" />
              <rect x="254" y="35" width="56" height="18" rx="6" fill="var(--primary)" />
              <circle cx="282" cy="96" r="24" stroke="var(--tr)" strokeWidth="6" />
              <circle
                cx="282"
                cy="96"
                r="24"
                stroke="var(--primary)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="106 151"
                transform="rotate(-90 282 96)"
              />
              <rect x="272" y="93" width="20" height="6" rx="3" fill="var(--tx)" fillOpacity="0.78" />
              <rect x="256" y="138" width="52" height="5" rx="2.5" fill="var(--bd)" />
              <rect x="256" y="149" width="42" height="5" rx="2.5" fill="var(--primary)" fillOpacity="0.45" />
              <rect x="256" y="160" width="34" height="5" rx="2.5" fill="#52c592" fillOpacity="0.65" />
            </svg>
          </div>

          <div className="space-y-3">
            <h2 className="text-2xl xl:text-[28px] font-semibold tracking-tight text-[var(--tx)] leading-snug">
              Every cloud drive, organized in one clean workspace.
            </h2>
            <p className="text-sm text-[var(--sub)] leading-relaxed">
              Browse Google Drive, Microsoft OneDrive, and Telegram Drive together with direct server-side transfers, scoped sharing, and encrypted token storage.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-1">
            <div className="flex items-center gap-3 text-xs text-[var(--sub)]">
              <span className="w-8 h-8 rounded-xl bg-[var(--sf)] border border-[var(--bd)] text-[var(--primary)] flex items-center justify-center shrink-0">
                <ArrowLeftRight size={15} />
              </span>
              <span className="font-medium text-[var(--tx)]">Cross-drive copy, move &amp; archive transfers</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-[var(--sub)]">
              <span className="w-8 h-8 rounded-xl bg-[var(--sf)] border border-[var(--bd)] text-[var(--primary)] flex items-center justify-center shrink-0">
                <FolderLock size={15} />
              </span>
              <span className="font-medium text-[var(--tx)]">Scoped folder links, password locks &amp; Temp Spaces</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-[var(--sub)]">
              <span className="w-8 h-8 rounded-xl bg-[var(--sf)] border border-[var(--bd)] text-[var(--primary)] flex items-center justify-center shrink-0">
                <ShieldCheck size={15} />
              </span>
              <span className="font-medium text-[var(--tx)]">Hardened sessions, CSRF protection &amp; personal access tokens</span>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-[var(--sub)]">
          Cloudyte · Multi-provider personal cloud manager
        </p>
      </div>

      {/* Right Auth Form Column */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[420px]">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center justify-center gap-2.5 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] flex items-center justify-center shadow-sm">
              <Cloud size={20} fill="currentColor" />
            </div>
            <span className="text-lg font-bold tracking-tight text-[var(--tx)]">Cloudyte</span>
          </div>

          <div className="bg-[var(--sf)] border border-[var(--bd)] rounded-[24px] p-7 sm:p-9 shadow-sm">
            <div className="mb-7">
              <h1 className="text-[22px] sm:text-2xl font-semibold text-[var(--tx)] tracking-tight">
                {isRegisterMode ? 'Create your account' : 'Welcome back'}
              </h1>
              <p className="text-xs sm:text-[13px] text-[var(--sub)] mt-1.5 leading-relaxed">
                {isRegisterMode
                  ? 'Set up your Cloudyte workspace to connect and manage your drives.'
                  : 'Sign in with your username and password to open your drives.'}
              </p>
            </div>

            <form onSubmit={isRegisterMode ? onRegister : onLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="auth-username" className="block text-xs font-medium text-[var(--tx)]">
                  Username
                </label>
                <input
                  id="auth-username"
                  name="username"
                  type="text"
                  placeholder="Enter your username"
                  required
                  autoComplete="username"
                  className="w-full h-11 px-4 bg-[var(--bg)] border border-[var(--bd)] focus:border-[var(--primary)] rounded-xl outline-none transition-colors text-sm font-normal text-[var(--tx)] placeholder:text-[var(--sub)]/70"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-password" className="block text-xs font-medium text-[var(--tx)]">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    required
                    autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
                    className="w-full h-11 pl-4 pr-11 bg-[var(--bg)] border border-[var(--bd)] focus:border-[var(--primary)] rounded-xl outline-none transition-colors text-sm font-normal text-[var(--tx)] placeholder:text-[var(--sub)]/70"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[var(--sub)] hover:text-[var(--tx)] hover:bg-[var(--hover)] transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {isRegisterMode && (
                <div className="space-y-1.5">
                  <label htmlFor="auth-confirm-password" className="block text-xs font-medium text-[var(--tx)]">
                    Confirm password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-confirm-password"
                      name="confirm_password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Re-enter your password"
                      required
                      autoComplete="new-password"
                      className="w-full h-11 pl-4 pr-11 bg-[var(--bg)] border border-[var(--bd)] focus:border-[var(--primary)] rounded-xl outline-none transition-colors text-sm font-normal text-[var(--tx)] placeholder:text-[var(--sub)]/70"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(prev => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[var(--sub)] hover:text-[var(--tx)] hover:bg-[var(--hover)] transition-colors"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      title={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              )}

              {loginError && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-medium"
                >
                  {loginError}
                </motion.div>
              )}

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full h-11 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--on-primary)] rounded-xl font-semibold text-sm transition-colors active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-50 mt-2 cursor-pointer"
              >
                {isLoggingIn ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    <span>{isRegisterMode ? 'Creating account...' : 'Signing in...'}</span>
                  </>
                ) : (
                  <span>{isRegisterMode ? 'Create account' : 'Sign in'}</span>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[var(--bd)] flex flex-col items-center gap-2 text-center">
              {!regSettings ? (
                <div className="flex items-center gap-2 text-[var(--sub)] text-xs">
                  <RefreshCw size={12} className="animate-spin" />
                  <span>Loading workspace settings...</span>
                </div>
              ) : isRegisterMode ? (
                <p className="text-xs text-[var(--sub)]">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => onSwitchMode(false)}
                    className="font-semibold text-[var(--primary)] dark:text-[var(--primary-accent)] hover:underline"
                  >
                    Sign in
                  </button>
                </p>
              ) : canRegisterOnWeb ? (
                <p className="text-xs text-[var(--sub)]">
                  Don&apos;t have an account yet?{' '}
                  <button
                    type="button"
                    onClick={() => onSwitchMode(true)}
                    className="font-semibold text-[var(--primary)] dark:text-[var(--primary-accent)] hover:underline"
                  >
                    Create account
                  </button>
                </p>
              ) : (
                <div className="space-y-1">
                  <p className="text-xs text-[var(--sub)]">
                    Registration is invite-only on this workspace.
                  </p>
                  {regSettings?.botRegistrationEnabled !== false && !isRegDisabled && (
                    <p className="text-xs text-[var(--sub)]">
                      Use <span className="font-mono text-[var(--primary)] dark:text-[var(--primary-accent)]">/register</span> in the Telegram bot.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
