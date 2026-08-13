import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Upload, MapPin, Hash, Globe, Lock, Users, Sparkles, Image as ImageIcon } from 'lucide-react';

export const CreatePostModal: React.FC = () => {
  const { isCreateModalOpen, setIsCreateModalOpen, addNewPost, t, currentUser } = useApp();

  const [imageUrl, setImageUrl] = useState<string>('');
  const [caption, setCaption] = useState<string>('');
  const [hashtagsStr, setHashtagsStr] = useState<string>('#HabibfayzSocial, #Toshkent');
  const [location, setLocation] = useState<string>("Toshkent, O'zbekiston");
  const [privacy, setPrivacy] = useState<'public' | 'followers' | 'private'>('public');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sample presets for quick selection if user doesn't upload custom file
  const sampleImages = [
    'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
  ];

  if (!isCreateModalOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          setImageUrl(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) return;

    setIsSubmitting(true);

    const hashtagArray = hashtagsStr
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
      .map(tag => (tag.startsWith('#') ? tag : `#${tag}`));

    await addNewPost({
      imageUrl: imageUrl || sampleImages[0],
      caption,
      hashtags: hashtagArray,
      location,
      privacy,
    });

    setIsSubmitting(false);
    setIsCreateModalOpen(false);

    // Reset state
    setImageUrl('');
    setCaption('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-bold text-slate-900 dark:text-white text-base">{t.createNewPost}</h2>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(false)}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* User Badge */}
          <div className="flex items-center gap-3">
            <img
              src={currentUser.avatar}
              alt={currentUser.displayName}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500/20"
            />
            <div className="flex flex-col">
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                {currentUser.displayName}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">@{currentUser.username}</span>
            </div>
          </div>

          {/* Media Upload Area */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              {t.uploadPhotoVideo}
            </label>

            {imageUrl ? (
              <div className="relative w-full h-64 rounded-2xl overflow-hidden group bg-slate-950">
                <img src={imageUrl} alt="Uploaded preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-2xl cursor-pointer bg-slate-50/50 dark:bg-slate-800/40 transition-colors p-4 text-center">
                <Upload className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-2" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {t.selectFile}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {t.dragDropText}
                </span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            )}

            {/* Quick Sample Presets */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5" /> Quick Presets:
              </span>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {sampleImages.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`Sample ${idx}`}
                    onClick={() => setImageUrl(url)}
                    className={`w-14 h-14 rounded-xl object-cover cursor-pointer border-2 transition-all hover:scale-105 ${
                      imageUrl === url
                        ? 'border-blue-600 dark:border-blue-400 ring-2 ring-blue-500/20'
                        : 'border-transparent'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Caption Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              {t.caption}
            </label>
            <textarea
              rows={3}
              value={caption}
              onChange={e => setCaption(e.target.value)}
              placeholder={t.captionPlaceholder}
              className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-blue-500"
              required
            />
          </div>

          {/* Hashtags Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Hash className="w-3.5 h-3.5 text-blue-500" />
              {t.hashtagsLabel}
            </label>
            <input
              type="text"
              value={hashtagsStr}
              onChange={e => setHashtagsStr(e.target.value)}
              placeholder="#Toshkent, #Uzbekistan, #ToshkentVibe"
              className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
            />
          </div>

          {/* Location Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              {t.locationLabel}
            </label>
            <input
              type="text"
              value={location}
              onChange={e => setLocation(e.target.value)}
              placeholder={t.locationPlaceholder}
              className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
            />
          </div>

          {/* Privacy Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              {t.privacyLabel}
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPrivacy('public')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl text-xs font-semibold border transition-all ${
                  privacy === 'public'
                    ? 'bg-blue-50 dark:bg-blue-900/40 border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{t.privacyPublic}</span>
              </button>

              <button
                type="button"
                onClick={() => setPrivacy('followers')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl text-xs font-semibold border transition-all ${
                  privacy === 'followers'
                    ? 'bg-blue-50 dark:bg-blue-900/40 border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>{t.privacyFollowers}</span>
              </button>

              <button
                type="button"
                onClick={() => setPrivacy('private')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl text-xs font-semibold border transition-all ${
                  privacy === 'private'
                    ? 'bg-blue-50 dark:bg-blue-900/40 border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{t.privacyPrivate}</span>
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting || !caption.trim()}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-blue-500/20 transition-all"
            >
              {isSubmitting ? t.publishing : t.publish}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
