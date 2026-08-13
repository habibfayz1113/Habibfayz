import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { completeUserProfile, formatFirebaseError, validateUsername } from '../services/firebase';
import { UserCheck, AtSign, User, Sparkles } from 'lucide-react';

interface CompleteProfileModalProps {
  isOpen: boolean;
  uid: string;
  initialFullName?: string;
  onComplete: (username: string, fullName: string) => void;
}

export const CompleteProfileModal: React.FC<CompleteProfileModalProps> = ({
  isOpen,
  uid,
  initialFullName = '',
  onComplete,
}) => {
  const { showToast } = useApp();
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState(initialFullName);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const uCheck = validateUsername(username);
    if (!uCheck.isValid) {
      setErrorMsg(uCheck.error || "Foydalanuvchi nomi noto'g'ri");
      return;
    }

    if (!fullName.trim()) {
      setErrorMsg("To'liq ism kiritilishi shart");
      return;
    }

    setIsSubmitting(true);
    try {
      await completeUserProfile(uid, username, fullName);
      showToast("Profil muvaffaqiyatli to'ldirildi");
      onComplete(username.trim().toLowerCase(), fullName.trim());
    } catch (err: any) {
      setErrorMsg(formatFirebaseError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-blue-500/25">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Profilni to'ldiring
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Social tarmoqda muloqot qilish uchun unikal foydalanuvchi nomi hamda ismingizni kiriting.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs rounded-2xl font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Foydalanuvchi nomi (Username) *
            </label>
            <div className="relative">
              <AtSign className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                placeholder="masalan: habibfayz_99"
                className="w-full pl-10 pr-4 py-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
                required
              />
            </div>
            <p className="text-[10px] text-slate-400">Faqat kichik harflar, raqamlar va pastki chiziq</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              To'liq ism (Full Name) *
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="Ismingiz va familiyangiz"
                className="w-full pl-10 pr-4 py-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !username || !fullName}
            className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <UserCheck className="w-4 h-4" />
            <span>{isSubmitting ? 'Saqlanmoqda...' : 'Profilni yakunlash'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
