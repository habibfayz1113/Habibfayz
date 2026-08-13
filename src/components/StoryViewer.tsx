import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Story, StorySlide } from '../types';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Pause,
  Play,
} from 'lucide-react';

interface StoryViewerProps {
  stories: Story[];
  initialStoryIndex: number;
  onClose: () => void;
}

export const StoryViewer: React.FC<StoryViewerProps> = ({
  stories,
  initialStoryIndex,
  onClose,
}) => {
  const { showToast } = useApp();
  const [currentStoryIndex, setCurrentStoryIndex] = useState<number>(initialStoryIndex);
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);

  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isHolding, setIsHolding] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);

  const [progress, setProgress] = useState<number>(0); // 0 to 100
  const [reactionText, setReactionText] = useState<string>('');
  const [isLiked, setIsLiked] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const currentStory: Story = stories[currentStoryIndex] || stories[0];

  // Resolve slides array: use currentStory.slides or fallback to single slide
  const slides: StorySlide[] = (currentStory.slides && currentStory.slides.length > 0)
    ? currentStory.slides
    : [
        {
          id: currentStory.id,
          type: currentStory.isVideo ? 'video' : 'image',
          mediaUrl: currentStory.mediaUrl,
          caption: 'Habibfayz Social Story',
          duration: 5,
        },
      ];

  const currentSlide: StorySlide = slides[currentSlideIndex] || slides[0];
  const slideDurationSec = currentSlide.duration || 5;

  // Clear running timers
  const clearProgressTimer = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  };

  // Move to Next Slide or Next User's Story
  const handleNext = useCallback(() => {
    clearProgressTimer();
    setProgress(0);
    setIsLiked(false);

    if (currentSlideIndex < slides.length - 1) {
      // Advance to next slide in current story
      setCurrentSlideIndex((prev) => prev + 1);
    } else if (currentStoryIndex < stories.length - 1) {
      // Advance to next user's story
      setCurrentStoryIndex((prev) => prev + 1);
      setCurrentSlideIndex(0);
    } else {
      // Reached the end of all stories
      onClose();
    }
  }, [currentSlideIndex, currentStoryIndex, slides.length, stories.length, onClose]);

  // Move to Previous Slide or Previous User's Story
  const handlePrev = useCallback(() => {
    clearProgressTimer();
    setProgress(0);
    setIsLiked(false);

    if (currentSlideIndex > 0) {
      // Go to previous slide in current story
      setCurrentSlideIndex((prev) => prev - 1);
    } else if (currentStoryIndex > 0) {
      // Go to previous user's story (at its last slide)
      const prevStoryIndex = currentStoryIndex - 1;
      const prevStorySlides = stories[prevStoryIndex]?.slides;
      const lastSlideIndex = prevStorySlides && prevStorySlides.length > 0 ? prevStorySlides.length - 1 : 0;
      setCurrentStoryIndex(prevStoryIndex);
      setCurrentSlideIndex(lastSlideIndex);
    }
  }, [currentSlideIndex, currentStoryIndex, stories]);

  // Handle slide timer progression
  useEffect(() => {
    clearProgressTimer();
    setProgress(0);

    if (isPaused || isHolding) return;

    const intervalMs = 50; // update progress every 50ms
    const totalSteps = (slideDurationSec * 1000) / intervalMs;
    let stepCount = 0;

    progressIntervalRef.current = setInterval(() => {
      stepCount++;
      const currentPct = Math.min(100, (stepCount / totalSteps) * 100);
      setProgress(currentPct);

      if (currentPct >= 100) {
        clearProgressTimer();
        handleNext();
      }
    }, intervalMs);

    return () => clearProgressTimer();
  }, [currentStoryIndex, currentSlideIndex, isPaused, isHolding, slideDurationSec, handleNext]);

  // Keyboard accessibility navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, onClose]);

  // Handle tap on left/right areas of viewer
  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;

    if (clickX < width * 0.35) {
      handlePrev();
    } else {
      handleNext();
    }
  };

  const handleSendReaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (reactionText.trim()) {
      showToast(`Javob yuborildi: ${reactionText}`);
      setReactionText('');
    }
  };

  const sendQuickEmoji = (emoji: string) => {
    showToast(`Reaksiya bildirildi: ${emoji}`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-0 sm:p-4 select-none">
      {/* Background blurred ambiance */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-25 filter blur-3xl scale-125 transition-all duration-700 pointer-events-none"
        style={{ backgroundImage: `url(${currentSlide.mediaUrl})` }}
      />

      {/* Desktop Previous Story Navigation Button */}
      {currentStoryIndex > 0 || currentSlideIndex > 0 ? (
        <button
          onClick={handlePrev}
          className="hidden md:flex absolute left-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 items-center justify-center transition-transform hover:scale-110 active:scale-95 shadow-xl"
          aria-label="Previous story slide"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      ) : null}

      {/* Desktop Next Story Navigation Button */}
      {currentStoryIndex < stories.length - 1 || currentSlideIndex < slides.length - 1 ? (
        <button
          onClick={handleNext}
          className="hidden md:flex absolute right-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 items-center justify-center transition-transform hover:scale-110 active:scale-95 shadow-xl"
          aria-label="Next story slide"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      ) : null}

      {/* Main Fullscreen Story Container */}
      <div
        className="relative w-full max-w-sm h-full sm:h-[88vh] sm:rounded-3xl overflow-hidden bg-slate-950 flex flex-col justify-between shadow-2xl border border-white/10"
        onMouseDown={() => setIsHolding(true)}
        onMouseUp={() => setIsHolding(false)}
        onTouchStart={() => setIsHolding(true)}
        onTouchEnd={() => setIsHolding(false)}
      >
        {/* MEDIA DISPLAY (IMAGE / VIDEO) */}
        <div
          onClick={handleContainerClick}
          className="absolute inset-0 w-full h-full cursor-pointer overflow-hidden flex items-center justify-center bg-black"
        >
          {currentSlide.type === 'video' ? (
            <video
              ref={videoRef}
              src={currentSlide.mediaUrl}
              autoPlay
              loop
              playsInline
              muted={isMuted}
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={currentSlide.mediaUrl}
              alt="Story slide"
              className="w-full h-full object-cover transition-opacity duration-300"
            />
          )}

          {/* Top & Bottom Dark Gradients for contrast */}
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 via-black/30 to-transparent pointer-events-none z-10" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none z-10" />
        </div>

        {/* TOP HEADER CONTROLS & PROGRESS BARS */}
        <div
          className={`relative z-20 p-4 space-y-3 transition-opacity duration-200 ${
            isHolding ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {/* Progress Bars for each slide in sequence */}
          <div className="flex gap-1.5">
            {slides.map((s, idx) => {
              let fillWidth = '0%';
              if (idx < currentSlideIndex) {
                fillWidth = '100%';
              } else if (idx === currentSlideIndex) {
                fillWidth = `${progress}%`;
              }

              return (
                <div
                  key={s.id || idx}
                  className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden backdrop-blur-sm"
                >
                  <div
                    className="h-full bg-white transition-all duration-75 ease-linear"
                    style={{ width: fillWidth }}
                  />
                </div>
              );
            })}
          </div>

          {/* User Profile Bar & Actions */}
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-2.5">
              <img
                src={currentStory.userAvatar}
                alt={currentStory.username}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-500/80 shadow-md"
              />
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-white drop-shadow">
                    @{currentStory.username}
                  </span>
                  <Sparkles className="w-3 h-3 text-amber-400" />
                </div>
                <span className="text-[10px] text-slate-300 font-medium">
                  {currentStory.createdAt}
                </span>
              </div>
            </div>

            {/* Controls (Mute, Pause, Close) */}
            <div className="flex items-center gap-2">
              {currentSlide.type === 'video' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMuted((prev) => !prev);
                  }}
                  className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition-all"
                  title={isMuted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              )}

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPaused((prev) => !prev);
                }}
                className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition-all"
                title={isPaused ? 'Davom ettirish' : 'Pauza'}
              >
                {isPaused ? <Play className="w-4 h-4 fill-white" /> : <Pause className="w-4 h-4" />}
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition-all"
                title="Yopish"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* BOTTOM INTERACTIVE CAPTION & REPLY BAR */}
        <div
          className={`relative z-20 p-4 space-y-3 transition-opacity duration-200 ${
            isHolding ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {/* Slide Caption */}
          {currentSlide.caption && (
            <div className="bg-black/40 backdrop-blur-md border border-white/10 px-3.5 py-2 rounded-2xl text-white text-xs font-medium max-w-full leading-relaxed drop-shadow">
              {currentSlide.caption}
            </div>
          )}

          {/* Quick Emoji Reaction Pills */}
          <div className="flex items-center justify-between px-1">
            {['❤️', '🔥', '😂', '👏', '😮', '🎉'].map((emoji) => (
              <button
                key={emoji}
                onClick={(e) => {
                  e.stopPropagation();
                  sendQuickEmoji(emoji);
                }}
                className="text-lg hover:scale-125 transition-transform active:scale-95 p-1 rounded-full hover:bg-white/10"
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Reply Form */}
          <form
            onSubmit={(e) => {
              e.stopPropagation();
              handleSendReaction(e);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={reactionText}
              onChange={(e) => setReactionText(e.target.value)}
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
              placeholder={`@${currentStory.username} ga javob yozing...`}
              className="flex-1 bg-white/15 border border-white/20 rounded-full px-4 py-2.5 text-xs text-white placeholder-white/60 outline-none focus:bg-white/25 focus:border-white/40 transition-all backdrop-blur-md"
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsLiked(!isLiked);
                if (!isLiked) {
                  sendQuickEmoji('❤️');
                }
              }}
              className={`p-2.5 rounded-full backdrop-blur-md border border-white/10 transition-transform active:scale-125 ${
                isLiked
                  ? 'bg-rose-500/80 text-rose-200 border-rose-400'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-200' : ''}`} />
            </button>

            <button
              type="submit"
              disabled={!reactionText.trim()}
              className="p-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 disabled:hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-600/30"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
