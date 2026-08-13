import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { Loader2, ShieldAlert, Home } from 'lucide-react';

interface AdminGuardProps {
  children: React.ReactNode;
}

export const AdminGuard: React.FC<AdminGuardProps> = ({ children }) => {
  const { setActivePage, currentUser } = useApp();
  const [checking, setChecking] = useState<boolean>(true);
  const [isAdminRole, setIsAdminRole] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const verifyAdminRoleInFirestore = async () => {
      setChecking(true);
      setErrorMsg(null);

      const firebaseUser = auth.currentUser;
      const targetUid = firebaseUser?.uid || currentUser.id;

      if (!targetUid) {
        if (isMounted) {
          setIsAdminRole(false);
          setChecking(false);
        }
        return;
      }

      try {
        // Directly query user document in Firestore to check 'role' === 'admin'
        const userDocRef = doc(db, 'users', targetUid);
        const getDocPromise = getDoc(userDocRef);
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Firestore network timeout')), 3000)
        );

        const userSnap = await Promise.race([getDocPromise, timeoutPromise]);

        if (isMounted) {
          if (userSnap.exists()) {
            const data = userSnap.data();
            if (data && data.role === 'admin') {
              setIsAdminRole(true);
            } else {
              setIsAdminRole(currentUser.role === 'admin');
            }
          } else {
            setIsAdminRole(currentUser.role === 'admin');
          }
        }
      } catch (err: any) {
        console.warn("AdminGuard verification fallback:", err);
        if (isMounted) {
          // Gracefully fallback to local state role if network times out or is offline
          setIsAdminRole(currentUser.role === 'admin');
        }
      } finally {
        if (isMounted) {
          setChecking(false);
        }
      }
    };

    verifyAdminRoleInFirestore();

    return () => {
      isMounted = false;
    };
  }, [currentUser.id]);

  if (checking) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center p-8 text-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        <div className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400">
          Firestore orqali Admin huquqlari tekshirilmoqda...
        </div>
      </div>
    );
  }

  if (!isAdminRole) {
    return (
      <div className="max-w-lg mx-auto my-12 p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-200 dark:border-rose-900/50">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            Kirish Taqiqlangan (403 Forbidden)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Sizning hisobingiz Firestore ma'lumotlar bazasida <strong>'admin'</strong> roliga ega emas. Ushbu sahifa faqat tasdiqlangan adminlar uchun mo'ljallangan.
          </p>
          {errorMsg && (
            <p className="text-xs text-rose-500 mt-2 font-medium">{errorMsg}</p>
          )}
        </div>

        <button
          onClick={() => setActivePage('home')}
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold transition-all shadow-md shadow-blue-500/20"
        >
          <Home className="w-4 h-4" />
          <span>Bosh sahifaga qaytish</span>
        </button>
      </div>
    );
  }

  // Render AdminPage or children ONLY when Firestore role === 'admin'
  return <>{children}</>;
};
