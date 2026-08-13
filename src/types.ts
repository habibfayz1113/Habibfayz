export type Language = 'uz' | 'ru' | 'en';

export type Theme = 'light' | 'dark';

export type Page = 'home' | 'explore' | 'create' | 'notifications' | 'profile' | 'login' | 'register' | 'admin' | 'settings';

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  coverImage?: string;
  bio: string;
  location?: string;
  website?: string;
  email?: string;
  isVerified?: boolean;
  role?: 'admin' | 'user' | string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isFollowing?: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  username: string;
  userAvatar: string;
  text: string;
  createdAt: string;
  likesCount: number;
  isLiked?: boolean;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  userDisplayName: string;
  userAvatar: string;
  isVerified?: boolean;
  location?: string;
  createdAt: string;
  imageUrl?: string;
  videoUrl?: string;
  isVideo?: boolean;
  caption: string;
  hashtags: string[];
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
  isSaved: boolean;
  comments: Comment[];
  privacy: 'public' | 'followers' | 'private';
}

export interface StorySlide {
  id: string;
  type: 'image' | 'video';
  mediaUrl: string;
  caption?: string;
  duration?: number; // duration in seconds (default 5s)
}

export interface Story {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  mediaUrl: string;
  isVideo?: boolean;
  slides?: StorySlide[];
  hasUnseen: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'mention';
  actorId: string;
  actorUsername: string;
  actorAvatar: string;
  targetPostId?: string;
  targetPostImage?: string;
  textUz: string;
  textRu: string;
  textEn: string;
  createdAt: string;
  isRead: boolean;
}

export interface TrendingHashtag {
  tag: string;
  postsCount: string;
  categoryUz: string;
  categoryRu: string;
  categoryEn: string;
}

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  username: string;
  avatarUrl?: string;
}
