import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  UserCheck,
  ShieldCheck,
  Lock,
  Globe,
  Sun,
  Moon,
  Bell,
  Eye,
  LogOut,
  KeyRound,
  CheckCircle2,
  Trash2,
  Info,
  Sparkles,
  Save,
  Image as ImageIcon,
  MapPin,
  Link as LinkIcon,
  Mail,
  Shield,
  Smartphone,
  Check,
} from 'lucide-react';
import { Language, Theme } from '../types';
import { sendPasswordResetEmailHandler } from '../services/firebase';

export const SettingsPage: React.FC = () => {
  const {
    currentUser,
    updateUserProfile,
    language,
    setLanguage,
    theme,
    toggleTheme,
    logoutUser,
    showToast,
    t,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'account' | 'appearance' | 'privacy' | 'about'>('profile');

  // Form State for Profile
  const [displayName, setDisplayName] = useState(currentUser.displayName || '');
  const [username, setUsername] = useState(currentUser.username || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [location, setLocation] = useState(currentUser.location || "Toshkent, O'zbekiston");
  const [website, setWebsite] = useState(currentUser.website || '');
  const [avatar, setAvatar] = useState(currentUser.avatar || '');
  const [coverImage, setCoverImage] = useState(currentUser.coverImage || '');
  const [isSaving, setIsSaving] = useState(false);

  // Form State for Security
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const [isResettingPass, setIsResettingPass] = useState(false);

  // Privacy State
  const [privacy, setPrivacy] = useState<'public' | 'followers' | 'private'>('public');

  // Notification Toggles State
  const [notifyLikes, setNotifyLikes] = useState(true);
  const [notifyComments, setNotifyComments] = useState(true);
  const [notifyFollowers, setNotifyFollowers] = useState(true);

  // Save Profile Changes
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateUserProfile({
        displayName,
        username,
        bio,
        location,
        website,
        avatar,
        coverImage,
      });
      showToast("Sozlamalar va profil ma'lumotlari saqlandi!");
    } catch (err: any) {
      showToast(err.message || "Profilni saqlashda xatolik yuz berdi");
    } finally {
      setIsSaving(false);
    }
  };

  // Password Reset Email Trigger
  const handleSendPasswordReset = async () => {
    if (!currentUser.email) {
      showToast("Xatolik: E-pochta manzili biriktirilmagan");
      return;
    }
    setIsResettingPass(true);
    try {
      await sendPasswordResetEmailHandler(currentUser.email);
      setResetEmailSent(true);
      showToast(`Parolni tiklash havolasi ${currentUser.email} ga yuborildi!`);
    } catch (err: any) {
      showToast(err.message || "Parolni tiklash e-pochtasini yuborishda xatolik");
    } finally {
      setIsResettingPass(false);
    }
  };

  const languages: { code: Language; label: string; flag: string }[] = [
    { code: 'uz', label: "O'zbekcha", flag: '🇺🇿' },
    { code: 'ru', label: 'Русский', flag: '🇷🇺' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16 animate-fadeIn">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
              <span>Sozlamalar va Boshqaruv</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Profil, xavfsizlik, til, ko'rinish va bildirishnomalar parametrlarini sozlash
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/60 text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-500" />
              <span>@{currentUser.username}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Settings Body */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Navigation Tabs Sidebar */}
        <div className="md:col-span-1 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-3 shadow-sm space-y-1 h-fit">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all text-left ${
              activeTab === 'profile'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <UserCheck className="w-4 h-4 shrink-0" />
            <span>Profil Sozlamalari</span>
          </button>

          <button
            onClick={() => setActiveTab('account')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all text-left ${
              activeTab === 'account'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Lock className="w-4 h-4 shrink-0" />
            <span>Hisob va Xavfsizlik</span>
          </button>

          <button
            onClick={() => setActiveTab('appearance')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all text-left ${
              activeTab === 'appearance'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Globe className="w-4 h-4 shrink-0" />
            <span>Ko'rinish va Til</span>
          </button>

          <button
            onClick={() => setActiveTab('privacy')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all text-left ${
              activeTab === 'privacy'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Eye className="w-4 h-4 shrink-0" />
            <span>Maxfiylik & Bildirishnoma</span>
          </button>

          <button
            onClick={() => setActiveTab('about')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all text-left ${
              activeTab === 'about'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Info className="w-4 h-4 shrink-0" />
            <span>Ilova haqida</span>
          </button>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={logoutUser}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all text-left border border-rose-200/60 dark:border-rose-900/40"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Chiqish</span>
            </button>
          </div>
        </div>

        {/* Tab Content Panel */}
        <div className="md:col-span-3 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
          {/* TAB 1: PROFILE SETTINGS */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-blue-600" />
                  <span>Profil Ma'lumotlarini Tahrirlash</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Shaxsiy sahifangizda ko'rinadigan ma'lumotlarni yangilang
                </p>
              </div>

              {/* Avatar & Cover Preview */}
              <div className="relative rounded-2xl bg-slate-100 dark:bg-slate-800 p-4 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Rasm va Muqova Ko'rinishi
                </div>

                <div className="relative h-24 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-700">
                  <img
                    src={coverImage || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80'}
                    alt="Cover"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-3 flex items-center gap-2">
                    <img
                      src={avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                      alt="Avatar"
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-white dark:ring-slate-900"
                    />
                    <div className="bg-slate-900/80 backdrop-blur text-white px-2.5 py-1 rounded-lg text-[10px] font-bold">
                      {displayName} (@{username})
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {t.displayName}
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {t.username}
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t.bio}
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="O'zingiz haqingizda qisqacha..."
                  className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>Joylashuv</span>
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Toshkent, O'zbekiston"
                    className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <LinkIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>Veb-sayt / Havola</span>
                  </label>
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://t.me/username"
                    className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>Avatar Rasmi Havolasi (URL)</span>
                  </label>
                  <input
                    type="text"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>Muqova Rasmi Havolasi (Cover URL)</span>
                  </label>
                  <input
                    type="text"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-blue-500/20 transition-all disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? "Saqlanmoqda..." : "O'zgarishlarni Saqlash"}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: ACCOUNT & SECURITY */}
          {activeTab === 'account' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Lock className="w-5 h-5 text-blue-600" />
                  <span>Hisob va Xavfsizlik Sozlamalari</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Autentifikatsiya, e-pochta va parolni tiklash parametrlarini boshqarish
                </p>
              </div>

              {/* Email & Phone Card */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-500" />
                  <span>Biriktirilgan E-pochta va Aloqa</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400 block text-[10px]">E-pochta:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {currentUser.email || "E-pochta biriktirilmagan"}
                    </span>
                  </div>

                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400 block text-[10px]">O'ynaluvchi Provayder:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                      Firebase Modular Auth
                    </span>
                  </div>
                </div>
              </div>

              {/* Password Reset Section */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-amber-500" />
                      <span>Parolni Yangilash va Tiklash</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Xavfsizlik maqsadida parolni qayta o'rnatish havolasini e-pochtangizga yuboring
                    </p>
                  </div>

                  <button
                    onClick={handleSendPasswordReset}
                    disabled={isResettingPass}
                    className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition-all shrink-0"
                  >
                    {isResettingPass ? "Yuborilmoqda..." : "Tiklash havolasini yuborish"}
                  </button>
                </div>

                {resetEmailSent && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Havola {currentUser.email} pochtangizga yuborildi. Iltimos, inboxingizni tekshiring.</span>
                  </div>
                )}
              </div>

              {/* Delete / Deactivate Account */}
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 space-y-2">
                <div className="text-xs font-bold text-rose-700 dark:text-rose-400 flex items-center gap-2">
                  <Trash2 className="w-4 h-4" />
                  <span>Hisobni O'chirish / Deaktivatsiya</span>
                </div>
                <p className="text-[11px] text-rose-600/80 dark:text-rose-300/80">
                  Hisobingiz va unga tegishli barcha postlar hamda ma'lumotlar butunlay o'chib ketadi.
                </p>
                <button
                  onClick={() => {
                    if (window.confirm("Haqiqatan ham hisobingizni o'chirmoqchimisiz?")) {
                      logoutUser();
                      showToast("Hisobingizdan muvaffaqiyatli chiqdingiz");
                    }
                  }}
                  className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                >
                  Hisobdan chiqish va o'chirish
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: APPEARANCE & LANGUAGE */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-blue-600" />
                  <span>Tashqi Ko'rinish va Til Sozlamalari</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Dastur tilini hamda interfeys mavzusini o'zingizga moslang
                </p>
              </div>

              {/* Language Selector */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  Ilova Tili (Language)
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {languages.map((item) => {
                    const isSelected = language === item.code;
                    return (
                      <button
                        key={item.code}
                        onClick={() => {
                          setLanguage(item.code);
                          showToast(`Til o'zgartirildi: ${item.label}`);
                        }}
                        className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                          isSelected
                            ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-600 dark:text-blue-400 font-bold shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">{item.flag}</span>
                          <span className="text-xs">{item.label}</span>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme Toggle Cards */}
              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  Ranglar Mavzusi (Theme)
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => {
                      if (theme !== 'light') toggleTheme();
                      showToast("Yorug' rejim tanlandi");
                    }}
                    className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                      theme === 'light'
                        ? 'bg-amber-500/10 border-amber-500 text-amber-900 font-bold shadow-sm ring-2 ring-amber-500/30'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <div className="p-3 rounded-xl bg-amber-500 text-white">
                      <Sun className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold">Yorug' Rejim (Light)</div>
                      <div className="text-[11px] text-slate-500">Tiniq va yorqin ranglar</div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      if (theme !== 'dark') toggleTheme();
                      showToast("Tungi rejim tanlandi");
                    }}
                    className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                      theme === 'dark'
                        ? 'bg-indigo-500/10 border-indigo-500 text-indigo-300 font-bold shadow-sm ring-2 ring-indigo-500/30'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <div className="p-3 rounded-xl bg-indigo-600 text-white">
                      <Moon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold">Tungi Rejim (Dark)</div>
                      <div className="text-[11px] text-slate-500">Ko'zni toliqtirmaydigan quyuq rejim</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PRIVACY & NOTIFICATIONS */}
          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Eye className="w-5 h-5 text-blue-600" />
                  <span>Maxfiylik va Bildirishnomalar</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Profilingiz va push-bildirishnomalaringiz boshqaruvi
                </p>
              </div>

              {/* Privacy Radio Option */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  Profil Maxfiyligi (Privacy Mode)
                </label>

                <div className="space-y-2">
                  <label
                    onClick={() => setPrivacy('public')}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                      privacy === 'public'
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-700 dark:text-blue-300 font-bold'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">Ochiq profil (Public)</div>
                      <div className="text-[11px] text-slate-500 font-normal">
                        Barcha foydalanuvchilar postlaringizni ko'ra oladi
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="privacy"
                      checked={privacy === 'public'}
                      onChange={() => {}}
                      className="w-4 h-4 text-blue-600"
                    />
                  </label>

                  <label
                    onClick={() => setPrivacy('followers')}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                      privacy === 'followers'
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-700 dark:text-blue-300 font-bold'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">Faqat Obunachilar (Followers Only)</div>
                      <div className="text-[11px] text-slate-500 font-normal">
                        Faqat sizni kuzatadigan obunachilarga ko'rinadi
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="privacy"
                      checked={privacy === 'followers'}
                      onChange={() => {}}
                      className="w-4 h-4 text-blue-600"
                    />
                  </label>
                </div>
              </div>

              {/* Notification Toggles */}
              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  Bildirishnoma Turlari
                </label>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80">
                    <span>Yangi Layklar bildirishnomalari</span>
                    <input
                      type="checkbox"
                      checked={notifyLikes}
                      onChange={(e) => setNotifyLikes(e.target.checked)}
                      className="w-4 h-4 accent-blue-600"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80">
                    <span>Yangi Izohlar va javoblar</span>
                    <input
                      type="checkbox"
                      checked={notifyComments}
                      onChange={(e) => setNotifyComments(e.target.checked)}
                      className="w-4 h-4 accent-blue-600"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80">
                    <span>Yangi Obunachilar bildirishnomasi</span>
                    <input
                      type="checkbox"
                      checked={notifyFollowers}
                      onChange={(e) => setNotifyFollowers(e.target.checked)}
                      className="w-4 h-4 accent-blue-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ABOUT APP */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                  <span>Habibfayz Social Haqida</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Ilova arxitekturasi va ma'lumotlar
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white space-y-3 shadow-lg">
                <div className="text-xl font-extrabold">Habibfayz Social v2.4</div>
                <p className="text-xs text-blue-100 leading-relaxed">
                  O'zbekistonning zamonaviy va xavfsiz ijtimoiy tarmog'i. Tizim Firebase Authentication, Cloud Firestore hamda real vaqt rejimida kontent moderatsiyasi bilan integratsiya qilingan.
                </p>
                <div className="pt-2 flex items-center gap-2 text-[11px] font-semibold text-blue-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  <span>Google Cloud Run & Cloud Firestore Baza</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                  <div className="font-bold text-slate-800 dark:text-slate-200">Arxitektura</div>
                  <div className="text-slate-500 text-[11px]">React + TypeScript + Tailwind CSS</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                  <div className="font-bold text-slate-800 dark:text-slate-200">Dasturchi hamda Egasi</div>
                  <div className="text-slate-500 text-[11px]">Habibfayz Social Dev Team</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
