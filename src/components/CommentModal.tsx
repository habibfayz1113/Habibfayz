import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, Send, Heart, ShieldCheck, Trash2 } from 'lucide-react';

export const CommentModal: React.FC = () => {
  const {
    activeCommentPostId,
    setActiveCommentPostId,
    posts,
    addCommentToPost,
    deleteCommentFromPost,
    fetchPostComments,
    t,
    currentUser,
  } = useApp();

  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const post = posts.find(p => p.id === activeCommentPostId);

  useEffect(() => {
    if (activeCommentPostId) {
      fetchPostComments(activeCommentPostId);
    }
  }, [activeCommentPostId]);

  if (!activeCommentPostId || !post) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || submitting) return;

    if (trimmed.length > 1000) {
      alert("Izoh 1000 belgidan oshmasligi kerak");
      return;
    }

    setSubmitting(true);
    try {
      await addCommentToPost(post.id, trimmed);
      setText('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (window.confirm("Izohini o'chirishni xohlaysizmi?")) {
      await deleteCommentFromPost(post.id, commentId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] sm:max-h-[85vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            {t.comments} ({post.commentsCount || post.comments.length})
          </h3>
          <button
            onClick={() => setActiveCommentPostId(null)}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Post Summary Header */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/40 flex items-center gap-3 border-b border-slate-100 dark:border-slate-800">
          <img
            src={post.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
            alt={post.username}
            className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-500/20"
          />
          <div className="flex-1 min-w-0">
            <span className="font-bold text-xs text-slate-900 dark:text-white block truncate">
              @{post.username}
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300 truncate">{post.caption}</p>
          </div>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {post.comments.length === 0 ? (
            <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-sm">
              {t.noComments}
            </div>
          ) : (
            post.comments.map(c => {
              const isMyComment = c.userId === currentUser.id;
              return (
                <div key={c.id} className="flex items-start gap-3 group">
                  <img
                    src={c.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                    alt={c.username}
                    className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                  />
                  <div className="flex-1 bg-slate-100 dark:bg-slate-800/80 p-3 rounded-2xl relative">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1">
                        @{c.username}
                        {isMyComment && (
                          <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                        )}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400">{c.createdAt}</span>
                        {isMyComment && (
                          <button
                            onClick={() => handleDelete(c.id)}
                            className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                            title="O'chirish"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">{c.text}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Comment Input */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-3"
        >
          <img
            src={currentUser.avatar}
            alt={currentUser.displayName}
            className="w-8 h-8 rounded-full object-cover"
          />
          <div className="flex-1 relative">
            <input
              type="text"
              value={text}
              maxLength={1000}
              onChange={e => setText(e.target.value)}
              placeholder={t.writeComment}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-500 text-slate-900 dark:text-white px-4 py-2.5 rounded-2xl text-xs outline-none pr-10"
            />
          </div>
          <button
            type="submit"
            disabled={!text.trim() || submitting}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-2xl text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{t.sendComment}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

