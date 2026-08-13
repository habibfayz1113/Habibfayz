import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Post } from '../types';
import { Heart, MessageCircle, Share2, Bookmark, MapPin, ShieldCheck, MoreHorizontal, Send } from 'lucide-react';

interface PostCardProps {
  post: Post;
}

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const {
    t,
    toggleLikePost,
    toggleSavePost,
    addCommentToPost,
    setActiveCommentPostId,
    setActiveSharePost,
  } = useApp();

  const [commentInput, setCommentInput] = useState('');
  const [showHeartOverlay, setShowHeartOverlay] = useState(false);

  const handleDoubleTap = () => {
    if (!post.isLiked) {
      toggleLikePost(post.id);
    }
    setShowHeartOverlay(true);
    setTimeout(() => {
      setShowHeartOverlay(false);
    }, 800);
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentInput.trim()) {
      addCommentToPost(post.id, commentInput);
      setCommentInput('');
    }
  };

  return (
    <article className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden transition-all duration-200 hover:border-slate-300 dark:hover:border-slate-700">
      {/* Post Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <img
            src={post.userAvatar}
            alt={post.username}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500/20"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-slate-900 dark:text-white hover:underline cursor-pointer">
                {post.userDisplayName}
              </span>
              {post.isVerified && <ShieldCheck className="w-4 h-4 text-blue-500 flex-shrink-0" />}
              <span className="text-xs text-slate-400 font-medium">@{post.username}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{post.createdAt}</span>
              {post.location && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-0.5 text-blue-600 dark:text-blue-400 font-medium">
                    <MapPin className="w-3 h-3" />
                    {post.location}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <button className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Post Image Container with Double Tap Overlay */}
      {post.imageUrl && (
        <div
          className="relative w-full aspect-square sm:aspect-[4/3] bg-slate-950 overflow-hidden cursor-pointer select-none group"
          onDoubleClick={handleDoubleTap}
        >
          <img
            src={post.imageUrl}
            alt="Post content"
            className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-300"
          />

          {/* Double Tap Heart Animation */}
          {showHeartOverlay && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none animate-ping">
              <Heart className="w-24 h-24 text-rose-500 fill-rose-500 drop-shadow-2xl" />
            </div>
          )}
        </div>
      )}

      {/* Action Buttons Row */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Like Button */}
            <button
              onClick={() => toggleLikePost(post.id)}
              className={`flex items-center gap-1.5 transition-transform active:scale-125 ${
                post.isLiked ? 'text-rose-500' : 'text-slate-600 dark:text-slate-300 hover:text-rose-500'
              }`}
            >
              <Heart className={`w-6 h-6 ${post.isLiked ? 'fill-rose-500' : ''}`} />
            </button>

            {/* Comment Button */}
            <button
              onClick={() => setActiveCommentPostId(post.id)}
              className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <MessageCircle className="w-6 h-6" />
            </button>

            {/* Share Button */}
            <button
              onClick={() => setActiveSharePost(post)}
              className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <Share2 className="w-6 h-6" />
            </button>
          </div>

          {/* Save / Bookmark Button */}
          <button
            onClick={() => toggleSavePost(post.id)}
            className={`transition-colors ${
              post.isSaved ? 'text-amber-500 fill-amber-500' : 'text-slate-600 dark:text-slate-300 hover:text-amber-500'
            }`}
          >
            <Bookmark className={`w-6 h-6 ${post.isSaved ? 'fill-amber-500' : ''}`} />
          </button>
        </div>

        {/* Counts Bar */}
        <div className="flex items-center gap-4 text-xs font-bold text-slate-900 dark:text-white">
          <span>
            {post.likesCount.toLocaleString()} {t.likesCount}
          </span>
          <span>•</span>
          <span
            onClick={() => setActiveCommentPostId(post.id)}
            className="cursor-pointer text-slate-500 dark:text-slate-400 hover:underline"
          >
            {post.commentsCount.toLocaleString()} {t.commentsCount}
          </span>
        </div>

        {/* Caption */}
        <div className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          <span className="font-bold mr-2 text-slate-900 dark:text-white">
            {post.username}
          </span>
          <span>{post.caption}</span>
        </div>

        {/* Hashtags */}
        {post.hashtags && post.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {post.hashtags.map((tag, idx) => (
              <span
                key={idx}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Comment Preview */}
        {post.comments.length > 0 ? (
          <div className="pt-2 space-y-1">
            <button
              onClick={() => setActiveCommentPostId(post.id)}
              className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-colors"
            >
              {t.viewAllComments} ({post.comments.length})
            </button>
            <div className="text-xs text-slate-700 dark:text-slate-300 truncate">
              <span className="font-bold mr-1">{post.comments[0].username}:</span>
              <span>{post.comments[0].text}</span>
            </div>
          </div>
        ) : null}

        {/* Inline Comment Input */}
        <form
          onSubmit={handleSendComment}
          className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80"
        >
          <input
            type="text"
            value={commentInput}
            onChange={e => setCommentInput(e.target.value)}
            placeholder={t.writeComment}
            className="flex-1 text-xs bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 rounded-xl px-3 py-2 text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={!commentInput.trim()}
            className="p-2 text-blue-600 dark:text-blue-400 disabled:opacity-40 font-bold hover:scale-110 transition-transform"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </article>
  );
};
