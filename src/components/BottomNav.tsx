import React from 'react';
import { useApp } from '../context/AppContext';
import { Home, Compass, PlusSquare, Bell, User, ShieldAlert } from 'lucide-react';
import { Page } from '../types';

export const BottomNav: React.FC = () => {
  const {
    activePage,
    setActivePage,
    t,
    notifications,
    setIsCreateModalOpen,
    isAdmin,
    currentUser,
  } = useApp();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const navItems: { id: Page; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'explore', label: t.explore, icon: Compass },
    { id: 'create', label: t.create, icon: PlusSquare },
    { id: 'notifications', label: t.notifications, icon: Bell, badge: unreadCount },
    { id: 'profile', label: t.profile, icon: User },
  ];

  if (isAdmin || currentUser.role === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin', icon: ShieldAlert });
  }

  const handleNavClick = (id: Page) => {
    if (id === 'create') {
      setIsCreateModalOpen(true);
    } else {
      setActivePage(id);
    }
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 transition-colors">
      <div className="flex items-center justify-around h-16 px-2 max-w-lg mx-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activePage === item.id && item.id !== 'create';
          const isCreate = item.id === 'create';

          if (isCreate) {
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className="flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg shadow-blue-500/30 active:scale-95 transition-transform -mt-3"
                aria-label={item.label}
              >
                <PlusSquare className="w-6 h-6" />
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`relative flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''} transition-transform`} />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 text-[9px] font-black leading-none flex items-center justify-center rounded-full bg-rose-500 text-white border-2 border-white dark:border-slate-900">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px] mt-1 font-medium tracking-tight truncate max-w-[60px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
