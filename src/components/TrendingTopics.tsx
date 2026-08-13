import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTrendingHashtagsFromFirestore } from '../services/firebase';
import { TrendingHashtag } from '../types';
import { Flame, RefreshCw, Hash, ArrowUpRight, Sparkles } from 'lucide-react';

interface TrendingTopicsProps {
  className?: string;
  maxItems?: number;
  onTagClick?: (tag: string) => void;
}

export const TrendingTopics: React.FC<TrendingTopicsProps> = ({
  className = '',
  maxItems = 5,
  onTagClick,
}) => {
  const { language, setActivePage } = useApp();
  const [hashtags, setHashtags] = useState<TrendingHashtag[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRefetching, setIsRefetching] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTrendingTopics = async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefetching(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      // Query Firestore 'posts' collection and calculate aggregation metrics
      const results = await getTrendingHashtagsFromFirestore();
      setHashtags(results);
    } catch (err: any) {
      console.error("TrendingTopics fetch error:", err);
      setError("Firestore ma'lumotlarini yuklashda xatolik");
    } finally {
      setLoading(false);
      setIsRefetching(false);
    }
  };

  useEffect(() => {
    fetchTrendingTopics();
  }, []);

  const getCategoryText = (item: TrendingHashtag) => {
    if (language === 'ru') return item.categoryRu;
    if (language === 'en') return item.categoryEn;
    return item.categoryUz;
  };

  const displayList = hashtags.slice(0, maxItems);

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4 ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-500 border border-amber-200/50 dark:border-amber-800/50">
            <Flame className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>Trending Topics</span>
              <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            </h3>
            <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
              Firestore 'posts' agregatsiyasi
            </p>
          </div>
        </div>

        <button
          onClick={() => fetchTrendingTopics(true)}
          disabled={loading || isRefetching}
          title="Firestore trendlarini yangilash"
          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefetching ? 'animate-spin text-blue-600' : ''}`} />
        </button>
      </div>

      {/* Content State */}
      {loading ? (
        <div className="space-y-3 py-1">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40">
              <div className="space-y-1.5 flex-1">
                <div className="h-2.5 w-16 bg-slate-200 dark:bg-slate-700 rounded-md" />
                <div className="h-3.5 w-28 bg-slate-200 dark:bg-slate-700 rounded-md" />
              </div>
              <div className="h-5 w-12 bg-slate-200 dark:bg-slate-700 rounded-lg" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 rounded-2xl text-[11px] text-rose-600 dark:text-rose-400 text-center">
          {error}
        </div>
      ) : displayList.length === 0 ? (
        <div className="text-center py-6 text-xs text-slate-400">
          Firestore'da hashtaglar topilmadi
        </div>
      ) : (
        <div className="space-y-2">
          {displayList.map((item, idx) => (
            <div
              key={`${item.tag}-${idx}`}
              onClick={() => {
                if (onTagClick) {
                  onTagClick(item.tag);
                } else {
                  setActivePage('explore');
                }
              }}
              className="p-2.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all cursor-pointer flex items-center justify-between group border border-transparent hover:border-slate-200/60 dark:hover:border-slate-700/60"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 group-hover:bg-blue-50 dark:group-hover:bg-blue-950/60 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center justify-center shrink-0 text-xs font-bold">
                  <Hash className="w-3.5 h-3.5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider truncate">
                    {getCategoryText(item)}
                  </span>
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                    {item.tag}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-200/50 dark:border-slate-700/50">
                  {item.postsCount}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 group-hover:text-blue-600 transition-all" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Explore All Button */}
      <button
        onClick={() => setActivePage('explore')}
        className="w-full py-2.5 px-4 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-1.5"
      >
        <span>Barchasini ko'rish</span>
        <ArrowUpRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
