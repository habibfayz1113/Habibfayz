import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { EditProfileModal } from '../components/EditProfileModal';
import { MapPin, ShieldCheck, Grid, Bookmark, Video, Heart, MessageCircle, Settings, Globe, X, UserCheck, UserPlus } from 'lucide-react';
import {
  getFollowersListFromFirestore,
  getFollowingListFromFirestore,
  getSavedPostsFromFirestore,
} from '../services/firebase';

export const ProfilePage: React.FC = () => {
  const { currentUser, posts, t, setActiveCommentPostId, toggleFollowUser, setActivePage } = useApp();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'posts' | 'reels' | 'saved'>('posts');

  const [followersModalOpen, setFollowersModalOpen] = useState(false);
  const [followingModalOpen, setFollowingModalOpen] = useState(false);
  const [followersList, setFollowersList] = useState<any[]>([]);
  const [followingList, setFollowingList] = useState<any[]>([]);
  const [savedPostsList, setSavedPostsList] = useState<any[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const myPosts = posts.filter(p => p.username === currentUser.username || p.userId === currentUser.id);

  useEffect(() => {
    if (activeTab === 'saved' && currentUser.id) {
      getSavedPostsFromFirestore(currentUser.id).then(res => {
        setSavedPostsList(res);
      });
    }
  }, [activeTab, currentUser.id]);

  const openFollowersModal = async () => {
    if (!currentUser.id) return;
    setFollowersModalOpen(true);
    setLoadingList(true);
    const list = await getFollowersListFromFirestore(currentUser.id, currentUser.id);
    setFollowersList(list);
    setLoadingList(false);
  };

  const openFollowingModal = async () => {
    if (!currentUser.id) return;
    setFollowingModalOpen(true);
    setLoadingList(true);
    const list = await getFollowingListFromFirestore(currentUser.id, currentUser.id);
    setFollowingList(list);
    setLoadingList(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      {/* Profile Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Cover Image */}
        <div className="h-40 sm:h-52 w-full bg-slate-800 relative">
          <img
            src={currentUser.coverImage || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1200&q=80'}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Profile Details Bar */}
        <div className="px-6 pb-6 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-4">
            {/* Avatar */}
            <div className="relative inline-block">
              <img
                src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                alt={currentUser.displayName}
                className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover ring-4 ring-white dark:ring-slate-900 shadow-xl"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {currentUser.role === 'admin' && (
                <button
                  onClick={() => setActivePage('admin')}
                  className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-amber-500/10 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-500" />
                  <span>Admin Panel</span>
                </button>
              )}
              <button
                onClick={() => setIsEditOpen(true)}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                {t.editProfile}
              </button>
              <button
                onClick={() => setActivePage('settings')}
                title="Sozlamalar"
                className="p-2.5 rounded-2xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 transition-colors"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* User Names & Bio */}
          <div className="space-y-3">
            <div>
              <h1 className="font-bold text-xl sm:text-2xl text-slate-900 dark:text-white flex items-center gap-1.5">
                {currentUser.displayName}
                {currentUser.isVerified && <ShieldCheck className="w-5 h-5 text-blue-500" />}
              </h1>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                @{currentUser.username}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed max-w-2xl">
              {currentUser.bio}
            </p>

            {/* Metadata (Location & Website) */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 pt-1">
              {currentUser.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  {currentUser.location}
                </span>
              )}
              {currentUser.website && (
                <a
                  href={currentUser.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {currentUser.website}
                </a>
              )}
            </div>

            {/* Stats Bar */}
            <div className="flex items-center gap-6 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 dark:text-white text-base">
                  {currentUser.postsCount}
                </span>
                <span className="text-xs font-semibold text-slate-500">{t.posts}</span>
              </div>
              <button
                onClick={openFollowersModal}
                className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
              >
                <span className="font-extrabold text-slate-900 dark:text-white text-base">
                  {currentUser.followersCount.toLocaleString()}
                </span>
                <span className="text-xs font-semibold text-slate-500">{t.followers}</span>
              </button>
              <button
                onClick={openFollowingModal}
                className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
              >
                <span className="font-extrabold text-slate-900 dark:text-white text-base">
                  {currentUser.followingCount}
                </span>
                <span className="text-xs font-semibold text-slate-500">{t.following}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'posts'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>{t.posts}</span>
          </button>

          <button
            onClick={() => setActiveTab('reels')}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'reels'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>{t.reelsTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('saved')}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'saved'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>{t.savedPosts}</span>
          </button>
        </div>
      </div>

      {/* Grid Content */}
      {activeTab === 'posts' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {myPosts.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-400 text-sm">
              {t.noPostsYet}
            </div>
          ) : (
            myPosts.map(post => (
              <div
                key={post.id}
                onClick={() => setActiveCommentPostId(post.id)}
                className="relative aspect-square rounded-2xl overflow-hidden bg-slate-950 group cursor-pointer border border-slate-200/80 dark:border-slate-800 shadow-sm"
              >
                <img
                  src={post.imageUrl || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80'}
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
            ))
          )}
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {savedPostsList.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-400 text-sm">
              Hali saqlangan postlar yo'q
            </div>
          ) : (
            savedPostsList.map(post => (
              <div
                key={post.id}
                onClick={() => setActiveCommentPostId(post.id)}
                className="relative aspect-square rounded-2xl overflow-hidden bg-slate-950 group cursor-pointer border border-slate-200/80 dark:border-slate-800 shadow-sm"
              >
                <img
                  src={post.imageUrl || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80'}
                  alt={post.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 text-white font-bold text-xs">
                  <span className="flex items-center gap-1">
                    <Heart className="w-4 h-4 fill-white" />
                    {post.likesCount}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'reels' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {myPosts.map(post => (
            <div
              key={post.id}
              onClick={() => setActiveCommentPostId(post.id)}
              className="relative aspect-[9/16] rounded-2xl overflow-hidden bg-slate-950 group cursor-pointer border border-slate-200/80 dark:border-slate-800 shadow-sm"
            >
              <img
                src={post.imageUrl || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80'}
                alt={post.caption}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 text-white font-bold text-xs">
                @{post.username}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Followers Modal */}
      {followersModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">{t.followers}</h3>
              <button
                onClick={() => setFollowersModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loadingList ? (
                <div className="text-center py-8 text-slate-400 text-xs">Yuklanmoqda...</div>
              ) : followersList.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">Obunachilar hozircha yo'q</div>
              ) : (
                followersList.map(u => (
                  <div key={u.id} className="flex items-center justify-between gap-3 p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <div className="flex items-center gap-3">
                      <img src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'} alt={u.username} className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <span className="font-bold text-xs text-slate-900 dark:text-white block">@{u.username}</span>
                        <span className="text-[11px] text-slate-500">{u.displayName}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Following Modal */}
      {followingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">{t.following}</h3>
              <button
                onClick={() => setFollowingModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loadingList ? (
                <div className="text-center py-8 text-slate-400 text-xs">Yuklanmoqda...</div>
              ) : followingList.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">Obunalar hozircha yo'q</div>
              ) : (
                followingList.map(u => (
                  <div key={u.id} className="flex items-center justify-between gap-3 p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <div className="flex items-center gap-3">
                      <img src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'} alt={u.username} className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <span className="font-bold text-xs text-slate-900 dark:text-white block">@{u.username}</span>
                        <span className="text-[11px] text-slate-500">{u.displayName}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      <EditProfileModal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} />
    </div>
  );
};

