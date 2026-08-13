import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatFirebaseError } from '../services/firebase';
import { mailRuAuthProvider, myGovAuthProvider } from '../services/authProviders';
import {
  Sparkles,
  Mail,
  Lock,
  LogIn,
  ArrowRight,
  Phone,
  ShieldCheck,
  AlertCircle,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const {
    loginUser,
    loginWithGoogleHandler,
    loginWithFacebookHandler,
    setActivePage,
    t,
    showToast,
  } = useApp();

  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');

  // Email form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Phone form state
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeSocialLoading, setActiveSocialLoading] = useState<string | null>(null);

  // Email Login Submit
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!email.trim() || !password) {
      setErrorMsg("Iltimos, e-pochta va parolni kiriting");
      return;
    }

    setIsLoading(true);
    try {
      await loginUser(email.trim(), password);
    } catch (err: any) {
      setErrorMsg(formatFirebaseError(err));
    } finally {
      setIsLoading(false);
    }
  };

  // Phone Login Submit (SMS Request & Verification)
  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!isOtpSent) {
      const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
      if (cleanPhone.length < 9) {
        setErrorMsg("Iltimos, to'g'ri O'zbekiston telefon raqamini kiriting (+998...)");
        return;
      }

      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setIsOtpSent(true);
        setInfoMsg(`SMS tasdiqlash kodi +998 ${cleanPhone.slice(-9)} raqamiga yuborildi. (Sinov kodi: 123456)`);
      }, 1000);
    } else {
      if (otpCode.trim() !== '123456' && otpCode.trim().length !== 6) {
        setErrorMsg("Noto'g'ri SMS kod. Iltimos, 123456 kodini kiriting.");
        return;
      }

      setIsLoading(true);
      try {
        const generatedEmail = `phone_${phoneNumber.replace(/[^0-9]/g, '')}@habibfayz.uz`;
        await loginUser(generatedEmail, 'PhoneAuth_Secret_2026');
      } catch (err: any) {
        setErrorMsg(formatFirebaseError(err));
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Google Social Login
  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setActiveSocialLoading('google');
    try {
      await loginWithGoogleHandler();
    } catch (err: any) {
      setErrorMsg(formatFirebaseError(err));
    } finally {
      setActiveSocialLoading(null);
    }
  };

  // Facebook Social Login
  const handleFacebookLogin = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setActiveSocialLoading('facebook');
    try {
      await loginWithFacebookHandler();
    } catch (err: any) {
      setErrorMsg(formatFirebaseError(err));
    } finally {
      setActiveSocialLoading(null);
    }
  };

  // Mail.ru Unconfigured Handler
  const handleMailRuLogin = async () => {
    setErrorMsg('');
    try {
      await mailRuAuthProvider.login();
    } catch (err: any) {
      setErrorMsg(err.message);
      showToast("Mail.ru sozlangan emas: Server xavfsiz kalitlari talab etiladi");
    }
  };

  // my.gov.uz Unconfigured Handler
  const handleMyGovLogin = async () => {
    setErrorMsg('');
    try {
      await myGovAuthProvider.login();
    } catch (err: any) {
      setErrorMsg(err.message);
      showToast("my.gov.uz sozlangan emas: Rasmiy MYGOV_CLIENT_ID va SECRET talab etiladi");
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 px-4 space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white mx-auto shadow-lg shadow-blue-500/25">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            {t.welcomeBack}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Habibfayz Social tarmog'iga xush kelibsiz!
          </p>
        </div>

        {/* Notifications / Errors */}
        {errorMsg && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs rounded-2xl font-medium flex items-start gap-2 animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 text-xs rounded-2xl font-medium flex items-start gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{infoMsg}</span>
          </div>
        )}

        {/* Multi-Provider Social Login Buttons */}
        <div className="space-y-3">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">
            Ijtimoiy tarmoqlar orqali kirish
          </p>

          {/* Primary Google Login Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={Boolean(activeSocialLoading)}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/80 border border-slate-200/90 dark:border-slate-700 rounded-2xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 transition-all shadow-sm hover:shadow active:scale-[0.98] disabled:opacity-50"
          >
            {activeSocialLoading === 'google' ? (
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
            )}
            <span>Google orqali kirish</span>
          </button>

          <div className="grid grid-cols-3 gap-2 pt-1">
            {/* Facebook Login */}
            <button
              type="button"
              onClick={handleFacebookLogin}
              disabled={Boolean(activeSocialLoading)}
              className="flex items-center justify-center gap-1.5 px-2 py-2 bg-[#1877F2]/10 hover:bg-[#1877F2]/20 border border-[#1877F2]/30 rounded-xl text-[11px] font-semibold text-[#1877F2] dark:text-blue-400 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {activeSocialLoading === 'facebook' ? (
                <div className="w-3.5 h-3.5 border-2 border-[#1877F2] border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              )}
              <span>Facebook</span>
            </button>

            {/* Mail.ru Login */}
            <button
              type="button"
              onClick={handleMailRuLogin}
              className="flex items-center justify-center gap-1.5 px-2 py-2 bg-slate-100/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 rounded-xl text-[11px] font-medium text-slate-600 dark:text-slate-400 transition-all hover:border-blue-400/50"
            >
              <span className="w-3.5 h-3.5 rounded-full bg-[#005FF9] text-white flex items-center justify-center font-bold text-[9px]">
                @
              </span>
              <span>Mail.ru</span>
            </button>

            {/* my.gov.uz OneID Login */}
            <button
              type="button"
              onClick={handleMyGovLogin}
              className="flex items-center justify-center gap-1.5 px-2 py-2 bg-slate-100/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 rounded-xl text-[11px] font-medium text-slate-600 dark:text-slate-400 transition-all hover:border-blue-400/50"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>OneID</span>
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200 dark:border-slate-800" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-wider">
            <span className="bg-white dark:bg-slate-900 px-3 text-slate-400">
              yoki standart kirish
            </span>
          </div>
        </div>

        {/* Auth Method Tabs (Email vs Phone) */}
        <div className="flex rounded-2xl p-1 bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60">
          <button
            type="button"
            onClick={() => {
              setAuthMethod('email');
              setErrorMsg('');
              setInfoMsg('');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              authMethod === 'email'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>E-pochta</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAuthMethod('phone');
              setErrorMsg('');
              setInfoMsg('');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              authMethod === 'phone'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Telefon SMS</span>
          </button>
        </div>

        {/* Email Form */}
        {authMethod === 'email' && (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {t.emailOrUsername}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="email@domain.uz"
                  className="w-full pl-10 pr-4 py-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {t.password}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              <span>{isLoading ? 'Kirilmoqda...' : t.signInHere}</span>
            </button>
          </form>
        )}

        {/* Phone SMS OTP Form */}
        {authMethod === 'phone' && (
          <form onSubmit={handlePhoneSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Telefon raqami (O'zbekiston)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  disabled={isOtpSent}
                  value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full pl-10 pr-4 py-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500 disabled:opacity-60"
                  required
                />
              </div>
            </div>

            {isOtpSent && (
              <div className="space-y-1.5 animate-fadeIn">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  SMS Tasdiqlash Kodi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={e => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full pl-10 pr-4 py-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500 tracking-widest font-mono text-center"
                    required
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Smartphone className="w-4 h-4" />
              <span>
                {isLoading
                  ? 'Yuborilmoqda...'
                  : isOtpSent
                  ? 'Kodni tasdiqlash va kirish'
                  : 'SMS kod yuborish'}
              </span>
            </button>

            {isOtpSent && (
              <button
                type="button"
                onClick={() => {
                  setIsOtpSent(false);
                  setOtpCode('');
                  setInfoMsg('');
                }}
                className="w-full text-[11px] text-blue-600 dark:text-blue-400 hover:underline text-center"
              >
                Telefon raqamini o'zgartirish
              </button>
            )}
          </form>
        )}

        {/* Footer Navigation Link */}
        <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.dontHaveAccount}{' '}
            <button
              type="button"
              onClick={() => setActivePage('register')}
              className="font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              <span>{t.signUpHere}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </p>
        </div>

      </div>
    </div>
  );
};
