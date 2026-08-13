import React from 'react';
import { useApp } from '../context/AppContext';
import { StoriesRow } from '../components/StoriesRow';
import { PostCard } from '../components/PostCard';
import { TrendingTopics } from '../components/TrendingTopics';
import { TrendingUp, UserPlus, ShieldCheck, ExternalLink } from 'lucide-react';

export const HomePage: React.FC = () => {
  const { posts, usersList, trendingTags, toggleFollowUser, t, setActivePage } = useApp();

  const suggestedUsers = usersList.filter(u => !u.isFollowing).slice(0, 3);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
      {/* Main Feed Column */}
      <div className="lg:col-span-2 space-y-6">
        {/* Stories Bar */}
        <StoriesRow />

        {/* Posts Feed */}
        <div className="space-y-6">
          {posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>

      {/* Right Widget Sidebar (Desktop) */}
      <div className="hidden lg:block space-y-6">
        {/* Suggested Creators Widget */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              {t.recommendedUsers}
            </h3>
            <button
              onClick={() => setActivePage('explore')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              {t.all}
            </button>
          </div>

          <div className="space-y-3">
            {suggestedUsers.map(user => (
              <div key={user.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={user.avatar}
                    alt={user.displayName}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-500/20 flex-shrink-0"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-xs text-slate-900 dark:text-white truncate flex items-center gap-1">
                      {user.displayName}
                      {user.isVerified && <ShieldCheck className="w-3 h-3 text-blue-500 inline" />}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      @{user.username}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => toggleFollowUser(user.id)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white transition-all flex-shrink-0"
                >
                  {t.follow}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Trending Topics Component (Fetches popular hashtags from Firestore 'posts' collection) */}
        <TrendingTopics maxItems={5} />

        {/* Platform Footer / Architecture Info */}
        <div className="p-4 rounded-3xl bg-gradient-to-br from-slate-100 to-blue-50/50 dark:from-slate-900/60 dark:to-blue-950/20 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span>Habibfayz Social v1.0</span>
          </div>
          <p className="text-[11px] leading-relaxed">{t.firebaseNotice}</p>
          <div className="pt-1 flex items-center gap-3 text-[10px] text-slate-400">
            <span>© 2026 Habibfayz</span>
            <span>•</span>
            <span className="hover:underline cursor-pointer flex items-center gap-0.5">
              Firebase Ready <ExternalLink className="w-2.5 h-2.5" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
