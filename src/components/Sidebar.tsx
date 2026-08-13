import React from 'react';
import { useApp } from '../context/AppContext';
import { Home, Compass, PlusSquare, Bell, User, LogOut, ShieldCheck, ShieldAlert, Settings } from 'lucide-react';
import { Page } from '../types';

export const Sidebar: React.FC = () => {
  const {
    activePage,
    setActivePage,
    t,
    currentUser,
    notifications,
    setIsCreateModalOpen,
    logoutUser,
    isAdmin,
  } = useApp();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const navItems: { id: Page; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'explore', label: t.explore, icon: Compass },
    { id: 'create', label: t.create, icon: PlusSquare },
    { id: 'notifications', label: t.notifications, icon: Bell, badge: unreadCount },
    { id: 'profile', label: t.profile, icon: User },
    { id: 'settings', label: 'Sozlamalar', icon: Settings },
  ];

  if (isAdmin || currentUser.role === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: ShieldAlert });
  }

  const handleNavClick = (id: Page) => {
    if (id === 'create') {
      setIsCreateModalOpen(true);
    } else {
      setActivePage(id);
    }
  };

  return (
    <aside className="hidden md:flex flex-col w-64 sticky top-16 h-[calc(100vh-4rem)] p-4 border-r border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 transition-colors">
      <div className="flex-1 space-y-1.5 py-2">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activePage === item.id && item.id !== 'create';

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && item.badge > 0 ? (
                <span
                  className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                    isActive ? 'bg-white text-blue-600' : 'bg-rose-500 text-white'
                  }`}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}

        {/* Quick Post Button */}
        <div className="pt-4">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-sm shadow-xl shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <PlusSquare className="w-5 h-5" />
            <span>{t.addStory}</span>
          </button>
        </div>
      </div>

      {/* User Bottom Mini Card */}
      <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
          <div
            onClick={() => setActivePage('profile')}
            className="flex items-center gap-3 cursor-pointer overflow-hidden flex-1"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.displayName}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-500/30 flex-shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-slate-900 dark:text-white truncate flex items-center gap-1">
                {currentUser.displayName}
                {currentUser.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-blue-500 inline" />}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                @{currentUser.username}
              </span>
            </div>
          </div>

          <button
            onClick={logoutUser}
            className="p-1.5 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
            title={t.logout}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
