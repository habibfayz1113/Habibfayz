import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { StoryViewer } from './StoryViewer';

export const StoriesRow: React.FC = () => {
  const { stories, currentUser, t, setIsCreateModalOpen } = useApp();
  const [selectedStoryIndex, setSelectedStoryIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -240 : 240;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative bg-white dark:bg-slate-900 rounded-3xl p-4 border border-[#ececec] dark:border-slate-800 shadow-sm transition-colors group/container">
      {/* Scroll Left Button */}
      <button
        onClick={() => handleScroll('left')}
        className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-white border border-[#ececec] dark:border-slate-700 items-center justify-center shadow-md opacity-0 group-hover/container:opacity-100 transition-opacity hover:scale-110"
        aria-label="Scroll left"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* Horizontal Scrolling Stories Container */}
      <div
        ref={scrollRef}
        className="flex items-center gap-4 overflow-x-auto no-scrollbar py-1 scroll-smooth"
      >
        {/* Add My Story Button */}
        <div
          onClick={() => setIsCreateModalOpen(true)}
          className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group"
        >
          <div className="relative w-16 h-16 rounded-full p-0.5 border-2 border-dashed border-indigo-500 dark:border-indigo-400 flex items-center justify-center group-hover:scale-105 transition-transform bg-indigo-50/50 dark:bg-indigo-950/30">
            <img
              src={currentUser.avatar}
              alt={currentUser.displayName}
              className="w-full h-full rounded-full object-cover"
            />
            <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm">
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#1a1a1a] dark:text-slate-300 max-w-[72px] truncate text-center">
            {t.addStory}
          </span>
        </div>

        {/* Stories List */}
        {stories.map((story, index) => (
          <div
            key={story.id}
            onClick={() => setSelectedStoryIndex(index)}
            className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group"
          >
            <div
              className={`relative w-16 h-16 rounded-full p-[2.5px] group-hover:scale-105 transition-transform ${
                story.hasUnseen
                  ? 'bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 shadow-sm shadow-indigo-500/20'
                  : 'bg-gray-300 dark:bg-slate-700'
              }`}
            >
              <img
                src={story.userAvatar}
                alt={story.username}
                className="w-full h-full rounded-full object-cover border-2 border-white dark:border-slate-900"
              />
              {story.hasUnseen && (
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
              )}
            </div>
            <span className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 max-w-[72px] truncate text-center">
              @{story.username}
            </span>
          </div>
        ))}
      </div>

      {/* Scroll Right Button */}
      <button
        onClick={() => handleScroll('right')}
        className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-white border border-[#ececec] dark:border-slate-700 items-center justify-center shadow-md opacity-0 group-hover/container:opacity-100 transition-opacity hover:scale-110"
        aria-label="Scroll right"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Fullscreen Interactive Story Viewer Component */}
      {selectedStoryIndex !== null && (
        <StoryViewer
          stories={stories}
          initialStoryIndex={selectedStoryIndex}
          onClose={() => setSelectedStoryIndex(null)}
        />
      )}
    </div>
  );
};
