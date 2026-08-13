import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { Toast } from './components/Toast';
import { CommentModal } from './components/CommentModal';
import { ShareModal } from './components/ShareModal';
import { CreatePostModal } from './components/CreatePostModal';

import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminGuard } from './components/AdminGuard';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { Loader2 } from 'lucide-react';

const MainContent: React.FC = () => {
  const { activePage, isAuthenticated, authLoading } = useApp();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="text-xs font-semibold tracking-wide">Habibfayz Social yuklanmoqda...</span>
      </div>
    );
  }

  const renderPage = () => {
    if (!isAuthenticated) {
      if (activePage === 'register') {
        return <RegisterPage />;
      }
      return <LoginPage />;
    }

    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'explore':
        return <ExplorePage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'settings':
        return <SettingsPage />;
      case 'admin':
        return (
          <AdminGuard>
            <AdminPage />
          </AdminGuard>
        );
      case 'login':
        return <LoginPage />;
      case 'register':
        return <RegisterPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Top Navigation Bar */}
      <Header />

      {/* Main Container Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        {/* Desktop Sidebar Navigation */}
        {isAuthenticated && <Sidebar />}

        {/* Viewport Content Area */}
        <main className="flex-1 p-3 sm:p-6 pb-24 md:pb-8 min-w-0">
          {renderPage()}
        </main>
      </div>

      {/* Mobile Navigation Bar */}
      {isAuthenticated && <BottomNav />}

      {/* Global Modals & Toasts */}
      <CommentModal />
      <ShareModal />
      <CreatePostModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
