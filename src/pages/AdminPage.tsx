import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  ShieldAlert,
  Users,
  FileText,
  CheckCircle2,
  XCircle,
  Search,
  Trash2,
  UserCheck,
  UserX,
  RefreshCw,
  Key,
  Database,
  BarChart3,
  AlertTriangle,
  Mail,
  Filter,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import {
  getAllUsersFromFirestore,
  updateUserRoleInFirestore,
  toggleUserVerificationInFirestore,
  deletePostByAdminInFirestore,
  promoteUserToAdminInFirestore,
} from '../services/firebase';

export const AdminPage: React.FC = () => {
  const { currentUser, posts, refreshFeed, showToast, setCurrentUser } = useApp();

  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'posts'>('stats');
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(false);
  const [userSearchQuery, setUserSearchQuery] = useState<string>('');
  const [statsSearchQuery, setStatsSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'user'>('all');
  const [verifiedFilter, setVerifiedFilter] = useState<'all' | 'verified' | 'unverified'>('all');
  const [postSearchQuery, setPostSearchQuery] = useState<string>('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Load all users from Firestore
  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const users = await getAllUsersFromFirestore();
      setUsersList(users);
    } catch (err) {
      console.error("Failed to load users:", err);
      showToast("Foydalanuvchilar ro'yxatini yuklashda xatolik");
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (currentUser.role === 'admin') {
      loadUsers();
    }
  }, [currentUser.role]);

  // Handle Role Change
  const handleToggleRole = async (targetUid: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    setActionLoading(`role-${targetUid}`);
    try {
      await updateUserRoleInFirestore(targetUid, newRole);
      showToast(`Foydalanuvchi roli '${newRole.toUpperCase()}' ga o'zgartirildi`);
      
      // Update local UI state
      setUsersList((prev) =>
        prev.map((u) => (u.id === targetUid ? { ...u, role: newRole } : u))
      );

      // If updating current user's own role
      if (targetUid === currentUser.id) {
        setCurrentUser((prev) => ({ ...prev, role: newRole }));
      }
    } catch (err: any) {
      showToast(err.message || "Rolni o'zgartirishda xatolik yuz berdi");
    } finally {
      setActionLoading(null);
    }
  };

  // Handle Verification Badge Toggle
  const handleToggleVerification = async (targetUid: string, currentVerified: boolean) => {
    const nextVerified = !currentVerified;
    setActionLoading(`verify-${targetUid}`);
    try {
      await toggleUserVerificationInFirestore(targetUid, nextVerified);
      showToast(nextVerified ? "Foydalanuvchiga tasdiqlangan (Blue Check) nishoni berildi" : "Tasdiqlangan nishoni olib tashlandi");
      
      setUsersList((prev) =>
        prev.map((u) => (u.id === targetUid ? { ...u, isVerified: nextVerified } : u))
      );

      if (targetUid === currentUser.id) {
        setCurrentUser((prev) => ({ ...prev, isVerified: nextVerified }));
      }
    } catch (err: any) {
      showToast(err.message || "Tasdiqlash holatini o'zgartirishda xatolik");
    } finally {
      setActionLoading(null);
    }
  };

  // Handle Admin Delete Post
  const handleDeletePost = async (postId: string) => {
    if (!window.confirm("Haqiqatan ham ushbu postni o'chirib tashlamoqchimisiz?")) return;

    setActionLoading(`delete-post-${postId}`);
    try {
      await deletePostByAdminInFirestore(postId);
      showToast("Post bazadan muvaffaqiyatli o'chirildi");
      await refreshFeed();
    } catch (err: any) {
      showToast(err.message || "Postni o'chirishda xatolik yuz berdi");
    } finally {
      setActionLoading(null);
    }
  };

  // Claim Owner Admin privileges helper
  const handlePromoteSelfToAdmin = async () => {
    setActionLoading('promote-self');
    try {
      await promoteUserToAdminInFirestore(currentUser.id);
      setCurrentUser((prev) => ({ ...prev, role: 'admin' }));
      showToast("Muvaffaqiyatli! Admin huquqlari belgilandi.");
      await loadUsers();
    } catch (err: any) {
      showToast("Admin maqomini biriktirishda xatolik: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  // Filter Users for Management Tab
  const filteredUsers = usersList.filter((u) => {
    const query = userSearchQuery.trim().toLowerCase();
    
    // Role filter
    if (roleFilter === 'admin' && u.role !== 'admin') return false;
    if (roleFilter === 'user' && u.role === 'admin') return false;

    // Verification filter
    if (verifiedFilter === 'verified' && !u.isVerified) return false;
    if (verifiedFilter === 'unverified' && u.isVerified) return false;

    if (!query) return true;

    return (
      (u.displayName && u.displayName.toLowerCase().includes(query)) ||
      (u.username && u.username.toLowerCase().includes(query)) ||
      (u.email && u.email.toLowerCase().includes(query)) ||
      (u.id && u.id.toLowerCase().includes(query))
    );
  });

  // Filter Users for Summary Statistics Table
  const summaryStatsUsers = usersList.filter((u) => {
    const query = statsSearchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      (u.username && u.username.toLowerCase().includes(query)) ||
      (u.email && u.email.toLowerCase().includes(query)) ||
      (u.displayName && u.displayName.toLowerCase().includes(query))
    );
  });

  // Filter Posts
  const filteredPosts = posts.filter((p) => {
    const query = postSearchQuery.toLowerCase();
    return (
      (p.caption && p.caption.toLowerCase().includes(query)) ||
      (p.userDisplayName && p.userDisplayName.toLowerCase().includes(query)) ||
      (p.username && p.username.toLowerCase().includes(query))
    );
  });

  const verifiedUsersCount = usersList.filter((u) => u.isVerified).length;
  const adminUsersCount = usersList.filter((u) => u.role === 'admin').length;
  const totalPostsCount = posts.length;

  // Helper to compute user posts count
  const getUserPostsCount = (userId: string, username: string) => {
    return posts.filter(
      (p) => p.userId === userId || (p.username && p.username.toLowerCase() === username.toLowerCase())
    ).length;
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <ShieldAlert className="w-64 h-64 text-blue-400" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-semibold tracking-wide">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>XAVFSIZ ADMIN PLATFORMASI</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Habibfayz Social Boshqaruv Paneli
            </h1>
            <p className="text-sm text-slate-300 max-w-xl">
              Foydalanuvchilarni va kontentni real vaqt rejimida boshqarish hamda moderatorlik qilish markazi.
            </p>
          </div>

          <div className="bg-slate-800/80 backdrop-blur border border-slate-700/80 rounded-2xl p-4 flex flex-col gap-2 min-w-[240px]">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Admin UID:</span>
              <span className="font-mono text-slate-200">{currentUser.id.substring(0, 10)}...</span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Foydalanuvchi:</span>
              <span className="font-semibold text-white">@{currentUser.username}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Baza Maydoni (role):</span>
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {currentUser.role || 'admin'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeTab === 'stats'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Statistika va Tizim</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeTab === 'users'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Foydalanuvchilar Boshqaruvi ({usersList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('posts')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
            activeTab === 'posts'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Postlar Moderatsiyasi ({posts.length})</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW STATS & SUMMARY TABLE */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          {/* Top 4 Stat Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-3xl shadow-sm">
              <div className="p-2.5 w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mb-3 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {usersList.length || 1}
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Jami Foydalanuvchilar
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-3xl shadow-sm">
              <div className="p-2.5 w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 mb-3 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {totalPostsCount}
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Chop etilgan Postlar
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-3xl shadow-sm">
              <div className="p-2.5 w-10 h-10 rounded-2xl bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 mb-3 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {verifiedUsersCount}
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Tasdiqlangan (Verified)
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-3xl shadow-sm">
              <div className="p-2.5 w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 mb-3 flex items-center justify-center">
                <Key className="w-5 h-5" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {adminUsersCount || 1}
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Admin Foydalanuvchilar
              </div>
            </div>
          </div>

          {/* USER STATISTICS SUMMARY TABLE (FEATURE REQUEST) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  <span>Foydalanuvchilar Statistikasi Umumiy Jadvali</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Barcha a'zolarning faollik statistikasi, roli, e-pochta va postlar soni
                </p>
              </div>

              {/* Quick Search on Summary Table */}
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Username yoki e-pochta bo'yicha..."
                  value={statsSearchQuery}
                  onChange={(e) => setStatsSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
                />
                {statsSearchQuery && (
                  <button
                    onClick={() => setStatsSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Summary Table Content */}
            {summaryStatsUsers.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                "{statsSearchQuery}" bo'yicha statistik ma'lumot topilmadi.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="pb-3 px-3">Foydalanuvchi & Account</th>
                      <th className="pb-3 px-3">E-pochta Manzili</th>
                      <th className="pb-3 px-3 text-center">Roli</th>
                      <th className="pb-3 px-3 text-center">Nishoni</th>
                      <th className="pb-3 px-3 text-center">Postlar Soni</th>
                      <th className="pb-3 px-3 text-center">Obunachilar</th>
                      <th className="pb-3 px-3 text-right">Boshqaruv</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                    {summaryStatsUsers.map((u) => {
                      const userPostsCount = getUserPostsCount(u.id, u.username);
                      const isUserAdmin = u.role === 'admin';
                      const isUserVerified = Boolean(u.isVerified);

                      return (
                        <tr key={`summary-${u.id}`} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                          {/* User Avatar & Name */}
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={u.avatar}
                                alt={u.displayName}
                                className="w-9 h-9 rounded-full object-cover shrink-0 ring-2 ring-blue-500/20"
                              />
                              <div className="min-w-0">
                                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                                  <span className="truncate">{u.displayName}</span>
                                  {isUserVerified && (
                                    <ShieldCheck className="w-3.5 h-3.5 text-blue-500 shrink-0 inline" />
                                  )}
                                </div>
                                <div className="text-[11px] text-blue-600 dark:text-blue-400 font-mono truncate">
                                  @{u.username}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                            <div className="flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="font-mono text-[11px] truncate">{u.email || "E-pochta biriktirilmagan"}</span>
                            </div>
                          </td>

                          {/* Role Badge */}
                          <td className="py-3 px-3 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 ${
                                isUserAdmin
                                  ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-800'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {isUserAdmin ? 'ADMIN' : 'USER'}
                            </span>
                          </td>

                          {/* Verification Status */}
                          <td className="py-3 px-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                isUserVerified
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                              }`}
                            >
                              {isUserVerified ? 'VERIFIED' : 'ODDIY'}
                            </span>
                          </td>

                          {/* Posts count */}
                          <td className="py-3 px-3 text-center font-bold text-slate-800 dark:text-slate-200">
                            <span className="px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60 text-[11px]">
                              {userPostsCount} ta
                            </span>
                          </td>

                          {/* Followers */}
                          <td className="py-3 px-3 text-center text-slate-600 dark:text-slate-300 font-semibold text-[11px]">
                            {u.followersCount || 0} obunachi
                          </td>

                          {/* Action Link to Manage */}
                          <td className="py-3 px-3 text-right">
                            <button
                              onClick={() => {
                                setUserSearchQuery(u.username);
                                setActiveTab('users');
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-700 dark:text-slate-300 text-[11px] font-bold transition-all inline-flex items-center gap-1"
                            >
                              <span>Boshqarish</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* System Health Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-600" />
                <span>Tizim va Firestore Xavfsizligi Holati</span>
              </h2>
              <button
                onClick={loadUsers}
                className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-xs font-semibold flex items-center gap-1.5"
              >
                <RefreshCw className={`w-4 h-4 ${loadingUsers ? 'animate-spin' : ''}`} />
                <span>Yangilash</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Firebase Firestore</div>
                <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Faol va Ulangan</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Firestore Xavfsizlik Qoidalari</div>
                <div className="text-sm font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>isAdmin() Qoidalari Faol</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Autentifikatsiya</div>
                <div className="text-sm font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
                  <Key className="w-4 h-4" />
                  <span>Google & Modular Auth</span>
                </div>
              </div>
            </div>

            {currentUser.role !== 'admin' && (
              <div className="mt-4 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-amber-800 dark:text-amber-300 text-xs font-medium">
                  <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
                  <span>Siz hozirda oddiy foydalanuvchi maqomidasiz. Bazada 'role' maydonini 'admin' deb o'zgartirishni xohlaysizmi?</span>
                </div>
                <button
                  onClick={handlePromoteSelfToAdmin}
                  disabled={actionLoading === 'promote-self'}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shrink-0"
                >
                  {actionLoading === 'promote-self' ? "Bajarilmoqda..." : "Admin Maqomini Biriktirish"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: USER MANAGEMENT WITH ADVANCED SEARCH FEATURE */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                <span>Foydalanuvchilarni Qidirish va Boshqarish</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Foydalanuvchilarni username yoki e-pochta bo'yicha tezkor qidirish hamda huquqlarini o'zgartirish
              </p>
            </div>

            {/* ADVANCED SEARCH FEATURE INPUT BOX */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Username yoki e-pochta bo'yicha qidirish..."
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-blue-500 rounded-2xl text-xs text-slate-900 dark:text-white outline-none transition-all shadow-inner"
                />
                {userSearchQuery && (
                  <button
                    onClick={() => setUserSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Role & Verification Quick Filters */}
              <div className="flex items-center gap-1.5">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as any)}
                  className="px-3 py-2.5 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-200 outline-none font-semibold"
                >
                  <option value="all">Barcha Rollar</option>
                  <option value="admin">Faqat Adminlar</option>
                  <option value="user">Faqat Userlar</option>
                </select>

                <select
                  value={verifiedFilter}
                  onChange={(e) => setVerifiedFilter(e.target.value as any)}
                  className="px-3 py-2.5 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-200 outline-none font-semibold"
                >
                  <option value="all">Barcha Holat</option>
                  <option value="verified">Verified Nishonli</option>
                  <option value="unverified">Nishonsiz</option>
                </select>
              </div>
            </div>
          </div>

          {/* Search Result Summary Badge */}
          {userSearchQuery && (
            <div className="px-4 py-2 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 rounded-2xl text-xs text-blue-700 dark:text-blue-300 flex items-center justify-between">
              <span>
                Qidiruv so'rovi: <strong>"{userSearchQuery}"</strong> — Topildi: <strong>{filteredUsers.length}</strong> ta foydalanuvchi
              </span>
              <button
                onClick={() => setUserSearchQuery('')}
                className="text-xs font-bold hover:underline underline-offset-2"
              >
                Qidiruvni tozalash
              </button>
            </div>
          )}

          {loadingUsers ? (
            <div className="py-12 text-center text-slate-500 text-xs font-medium">
              Foydalanuvchilar yuklanmoqda...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              "{userSearchQuery}" so'rovi bo'yicha hech qanday foydalanuvchi topilmadi.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 px-2">Foydalanuvchi (Username)</th>
                    <th className="pb-3 px-2">E-pochta / Provayder</th>
                    <th className="pb-3 px-2">Roli</th>
                    <th className="pb-3 px-2">Holati (Verified)</th>
                    <th className="pb-3 px-2 text-right">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {filteredUsers.map((u) => {
                    const isUserAdmin = u.role === 'admin';
                    const isUserVerified = Boolean(u.isVerified);

                    return (
                      <tr key={u.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                        {/* User Details */}
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-3">
                            <img
                              src={u.avatar}
                              alt={u.displayName}
                              className="w-9 h-9 rounded-full object-cover shrink-0 ring-2 ring-blue-500/20"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                                <span className="truncate">{u.displayName}</span>
                                {isUserVerified && (
                                  <ShieldCheck className="w-3.5 h-3.5 text-blue-500 shrink-0 inline" />
                                )}
                              </div>
                              <div className="text-[11px] text-blue-600 dark:text-blue-400 font-mono truncate">
                                @{u.username}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Email & Provider */}
                        <td className="py-3 px-2 text-slate-600 dark:text-slate-300">
                          <div className="font-mono text-[11px]">{u.email || "E-pochta kiritilmagan"}</div>
                          <div className="text-[10px] text-slate-400 capitalize">
                            {u.provider || 'email'}
                          </div>
                        </td>

                        {/* Role Badge */}
                        <td className="py-3 px-2">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide inline-flex items-center gap-1 ${
                              isUserAdmin
                                ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-800'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {isUserAdmin ? <ShieldCheck className="w-3 h-3 text-purple-600" /> : null}
                            {u.role || 'user'}
                          </span>
                        </td>

                        {/* Verified Status */}
                        <td className="py-3 px-2">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                              isUserVerified
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                            }`}
                          >
                            {isUserVerified ? 'Tasdiqlangan' : 'Oddiy'}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-2 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Toggle Verification */}
                            <button
                              onClick={() => handleToggleVerification(u.id, isUserVerified)}
                              disabled={actionLoading === `verify-${u.id}`}
                              className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 transition-all border border-blue-200 dark:border-blue-800/80"
                              title="Tasdiqlash holatini o'zgartirish"
                            >
                              {isUserVerified ? 'Nishonni Olish' : 'Tasdiqlash'}
                            </button>

                            {/* Toggle Role */}
                            <button
                              onClick={() => handleToggleRole(u.id, u.role || 'user')}
                              disabled={actionLoading === `role-${u.id}`}
                              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all border ${
                                isUserAdmin
                                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-800'
                                  : 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-800'
                              }`}
                            >
                              {isUserAdmin ? "User Qilish" : "Admin Qilish"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CONTENT MODERATION */}
      {activeTab === 'posts' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Postlar va Kontent Moderatsiyasi
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Qoidalarga to'g'ri kelmaydigan kontentni ko'rib chiqish va o'chirish
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Post matni yoki muallif bo'yicha..."
                value={postSearchQuery}
                onChange={(e) => setPostSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-500 rounded-2xl text-xs outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={post.userAvatar}
                        alt={post.userDisplayName}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {post.userDisplayName}
                      </span>
                      <span className="text-[11px] text-slate-400">@{post.username}</span>
                    </div>

                    <span className="text-[10px] text-slate-400">{post.createdAt}</span>
                  </div>

                  <p className="text-xs text-slate-800 dark:text-slate-200 line-clamp-3">
                    {post.caption}
                  </p>

                  {post.imageUrl && (
                    <img
                      src={post.imageUrl}
                      alt="Post attachment"
                      className="w-full h-32 object-cover rounded-xl"
                    />
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500">
                  <div className="flex items-center gap-3">
                    <span>❤️ {post.likesCount}</span>
                    <span>💬 {post.commentsCount}</span>
                  </div>

                  <button
                    onClick={() => handleDeletePost(post.id)}
                    disabled={actionLoading === `delete-post-${post.id}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-xl font-bold transition-all border border-rose-200 dark:border-rose-900/50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Admin O'chirish</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
