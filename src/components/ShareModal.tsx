import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Copy, Send, Share2, Check } from 'lucide-react';

export const ShareModal: React.FC = () => {
  const { activeSharePost, setActiveSharePost, t, showToast } = useApp();
  const [copied, setCopied] = useState(false);

  if (!activeSharePost) return null;

  const shareUrl = `${window.location.origin}/#post-${activeSharePost.id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    showToast("Havola nusxalandi");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWebShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Habibfayz Social',
          text: activeSharePost.caption || 'Habibfayz Social post',
          url: shareUrl,
        });
        showToast("Post ulashildi");
        setActiveSharePost(null);
      } catch (err) {
        // User cancelled or not supported
      }
    } else {
      handleCopy();
    }
  };

  const handleTelegramShare = () => {
    const text = encodeURIComponent(`Habibfayz Social post: ${activeSharePost.caption}`);
    const url = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${text}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">{t.share}</h3>
          </div>
          <button
            onClick={() => setActiveSharePost(null)}
            className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* System Share (if available) */}
        <button
          onClick={handleWebShare}
          className="w-full flex items-center justify-center gap-2.5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all"
        >
          <Share2 className="w-4 h-4" />
          <span>Postni ulashish (Web Share)</span>
        </button>

        {/* Telegram Direct Action */}
        <button
          onClick={handleTelegramShare}
          className="w-full flex items-center justify-center gap-2.5 py-3 rounded-2xl bg-[#229ED9] hover:bg-[#1d8ebd] text-white font-bold text-xs shadow-lg shadow-sky-500/20 transition-all"
        >
          <Send className="w-4 h-4" />
          <span>{t.shareViaTelegram}</span>
        </button>

        {/* Copy Link Input Bar */}
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
          <input
            type="text"
            readOnly
            value={shareUrl}
            className="flex-1 bg-transparent text-xs text-slate-700 dark:text-slate-300 px-2 outline-none font-mono truncate"
          />
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-3 py-2 bg-slate-800 dark:bg-slate-700 text-white rounded-xl text-xs font-semibold hover:bg-slate-700 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};

