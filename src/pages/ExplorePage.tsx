import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { searchUsersInFirestore, FirestoreUserSearchResult } from '../services/firebase';
import {
  Search,
  Flame,
  Play,
  ShieldCheck,
  Heart,
  MessageCircle,
  Hash,
  Video,
  Grid,
  Users as UsersIcon,
  X,
  Loader2,
  UserCheck,
  UserPlus,
  Sparkles,
} from 'lucide-react';

export const ExplorePage: React.FC = () => {
  const { posts, usersList, trendingTags, toggleFollowUser, t, setActiveCommentPostId } = useApp();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'users' | 'hashtags' | 'videos'>('all');

  // Real-time Firestore user search states
  const [userSearchResults, setUserSearchResults] = useState<FirestoreUserSearchResult[]>([]);
  const [isSearchingUsers, setIsSearchingUsers] = useState<boolean>(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Perform Firestore query when search input changes
  useEffect(() => {
    const cleanQ = query.trim();
    if (!cleanQ) {
      setUserSearchResults([]);
      setIsSearchingUsers(false);
      setIsDropdownOpen(false);
      return;
    }

    setIsDropdownOpen(true);
    setIsSearchingUsers(true);

    const timer = setTimeout(async () => {
      try {
        const results = await searchUsersInFirestore(cleanQ);
        setUserSearchResults(results);
      } catch (err) {
        console.error("Firestore user search error:", err);
      } finally {
        setIsSearchingUsers(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside listener to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredPosts = posts.filter(p => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      p.caption.toLowerCase().includes(q) ||
      p.username.toLowerCase().includes(q) ||
      p.hashtags.some(h => h.toLowerCase().includes(q))
    );
  });

  const filteredUsers = usersList.filter(u => {
    if (!query) return true;
    const q = query.toLowerCase();
    return u.displayName.toLowerCase().includes(q) || u.username.toLowerCase().includes(q);
  });

  // Helper to check if current user is following target user
  const isUserFollowed = (targetId: string) => {
    const found = usersList.find((u) => u.id === targetId);
    return found ? found.isFollowing : false;
  };

  const reelsList = [
    {
      id: 'reel_1',
      title: "Toshkent City Tungi Chiroqlar",
      views: "128.4K",
      thumbnail: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 'reel_2',
      title: "Samarqand Registon Maydoni",
      views: "95.1K",
      thumbnail: "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 'reel_3',
      title: "IT Park Startaplar Festivali",
      views: "210.8K",
      thumbnail: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 'reel_4',
      title: "Chorsu Bozor Milliy Taomlar",
      views: "340.2K",
      thumbnail: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
    }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-8">
      {/* Search Header with Dedicated Real-time Firestore User Dropdown */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="relative" ref={dropdownRef}>
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => {
              if (query.trim().length > 0) setIsDropdownOpen(true);
            }}
            placeholder="Username, to'liq ism yoki hashtaglar bo'yicha qidirish..."
            className="w-full pl-12 pr-10 py-3.5 text-sm bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-500 text-slate-900 dark:text-white rounded-2xl outline-none transition-all shadow-inner"
          />
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setIsDropdownOpen(false);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* REAL-TIME FIRESTORE USER SEARCH DROPDOWN MENU */}
          {isDropdownOpen && query.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl z-50 overflow-hidden max-h-96 overflow-y-auto">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <UsersIcon className="w-4 h-4 text-blue-500" />
                  <span>Firestore 'users' qidiruv natijalari</span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  Real-time Query
                </span>
              </div>

              {isSearchingUsers ? (
                <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                  <span>Firestore 'users' kolleksiyasidan qidirilmoqda...</span>
                </div>
              ) : userSearchResults.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  "{query}" bo'yicha hech qanday foydalanuvchi topilmadi.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {userSearchResults.map((u) => {
                    const followed = isUserFollowed(u.id);

                    return (
                      <div
                        key={u.id}
                        className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={u.avatar}
                            alt={u.displayName}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500/20 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1 truncate">
                              <span className="truncate">{u.displayName}</span>
                              {u.isVerified && (
                                <ShieldCheck className="w-3.5 h-3.5 text-blue-500 shrink-0 inline" />
                              )}
                            </div>
                            <div className="text-[11px] text-blue-600 dark:text-blue-400 font-mono truncate">
                              @{u.username}
                            </div>
                            {u.followersCount !== undefined && u.followersCount > 0 && (
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                {u.followersCount} obunachi
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFollowUser(u.id);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shrink-0 ${
                            followed
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20'
                          }`}
                        >
                          {followed ? (
                            <>
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>{t.unfollow}</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>{t.follow}</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          <button
            onClick={() => setFilter('all')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
              filter === 'all'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>{t.all}</span>
          </button>

          <button
            onClick={() => setFilter('users')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
              filter === 'users'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            <UsersIcon className="w-3.5 h-3.5" />
            <span>{t.users}</span>
          </button>

          <button
            onClick={() => setFilter('hashtags')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
              filter === 'hashtags'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
            <span>{t.hashtags}</span>
          </button>

          <button
            onClick={() => setFilter('videos')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
              filter === 'videos'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>{t.videos}</span>
          </button>
        </div>
      </div>


      {/* Trending Section */}
      {(filter === 'all' || filter === 'hashtags') && !query && (
        <section className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>{t.trending}</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {trendingTags.map((item, idx) => (
              <div
                key={idx}
                onClick={() => setQuery(item.tag)}
                className="p-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-2xl cursor-pointer border border-slate-100 dark:border-slate-800 transition-colors group"
              >
                <span className="text-[10px] font-bold text-slate-400 block truncate uppercase">
                  {item.categoryUz}
                </span>
                <span className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-blue-600 block truncate">
                  {item.tag}
                </span>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  {item.postsCount} {t.posts}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* User Cards Row / Grid */}
      {(filter === 'all' || filter === 'users') && filteredUsers.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-bold text-sm text-slate-900 dark:text-white px-1">
            {t.recommendedUsers}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {filteredUsers.map(user => (
              <div
                key={user.id}
                className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col items-center text-center space-y-3"
              >
                <img
                  src={user.avatar}
                  alt={user.displayName}
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-blue-500/20"
                />
                <div className="min-w-0 w-full">
                  <span className="font-bold text-xs text-slate-900 dark:text-white block truncate flex items-center justify-center gap-1">
                    {user.displayName}
                    {user.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />}
                  </span>
                  <span className="text-[11px] text-slate-500 block truncate">@{user.username}</span>
                </div>
                <button
                  onClick={() => toggleFollowUser(user.id)}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-colors ${
                    user.isFollowing
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20'
                  }`}
                >
                  {user.isFollowing ? t.unfollow : t.follow}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Video & Reels Placeholders Section */}
      {(filter === 'all' || filter === 'videos') && (
        <section className="space-y-3">
          <h2 className="font-bold text-sm text-slate-900 dark:text-white px-1 flex items-center gap-2">
            <Video className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>{t.reelsAndVideos}</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {reelsList.map(reel => (
              <div
                key={reel.id}
                className="relative aspect-[9/16] rounded-3xl overflow-hidden bg-slate-950 group cursor-pointer border border-slate-200/80 dark:border-slate-800 shadow-sm"
              >
                <img
                  src={reel.thumbnail}
                  alt={reel.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white">
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white space-y-1">
                  <span className="text-[10px] font-bold bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-md">
                    {reel.views} ko'rildi
                  </span>
                  <p className="text-xs font-bold line-clamp-2 leading-snug">{reel.title}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main Post Grid */}
      {(filter === 'all' || filter === 'hashtags') && (
        <section className="space-y-3">
          <h2 className="font-bold text-sm text-slate-900 dark:text-white px-1">
            {t.popularPosts}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filteredPosts.map(post => (
              <div
                key={post.id}
                onClick={() => setActiveCommentPostId(post.id)}
                className="relative aspect-square rounded-2xl overflow-hidden bg-slate-950 group cursor-pointer border border-slate-200/80 dark:border-slate-800 shadow-sm"
              >
                <img
                  src={post.imageUrl}
                  alt={post.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 text-white font-bold text-xs">
                  <span className="flex items-center gap-1">
                    <Heart className="w-4 h-4 fill-white" />
                    {post.likesCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4 fill-white" />
                    {post.commentsCount}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
