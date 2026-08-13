import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, Theme, Page, User, Post, Story, NotificationItem, TrendingHashtag } from '../types';
import { currentUserProfile, sampleUsers, samplePosts, sampleStories, sampleNotifications, sampleTrendingHashtags } from '../data/initialData';
import { getTranslation } from '../i18n/translations';
import {
  auth,
  loginWithFirebase,
  registerWithFirebase,
  logoutFromFirebase,
  getUserProfileDoc,
  updateUserProfileDoc,
  syncPostToFirestore,
  togglePostLikeInFirestore,
  toggleSavePostInFirestore,
  addCommentToFirestore,
  deleteCommentFromFirestore,
  getPostCommentsFromFirestore,
  toggleFollowInFirestore,
  getNotificationsFromFirestore,
  markAllNotificationsReadInFirestore,
  getPostsFromFirestore,
  loginWithGoogle,
  loginWithFacebook,
} from '../services/firebase';
import { mailRuAuthProvider, myGovAuthProvider } from '../services/authProviders';
import { CompleteProfileModal } from '../components/CompleteProfileModal';
import { onAuthStateChanged } from 'firebase/auth';

interface AppContextType {
  activePage: Page;
  setActivePage: (page: Page) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  t: ReturnType<typeof getTranslation>;

  // User state
  currentUser: User;
  setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
  isAuthenticated: boolean;
  authLoading: boolean;
  isAdmin: boolean;
  loginUser: (email: string, pass: string) => Promise<boolean>;
  registerUser: (fullName: string, username: string, email: string, pass: string) => Promise<boolean>;
  logoutUser: () => Promise<void>;
  loginWithGoogleHandler: () => Promise<void>;
  loginWithFacebookHandler: () => Promise<void>;
  loginWithMailRuHandler: () => Promise<void>;
  loginWithMyGovHandler: () => Promise<void>;

  // Social Data State
  posts: Post[];
  stories: Story[];
  notifications: NotificationItem[];
  trendingTags: TrendingHashtag[];
  usersList: User[];

  // Actions
  toggleLikePost: (postId: string) => Promise<void>;
  toggleSavePost: (postId: string) => Promise<void>;
  addCommentToPost: (postId: string, commentText: string) => Promise<void>;
  deleteCommentFromPost: (postId: string, commentId: string) => Promise<void>;
  fetchPostComments: (postId: string) => Promise<void>;
  addNewPost: (postData: { imageUrl?: string; caption: string; hashtags: string[]; location?: string; privacy: 'public' | 'followers' | 'private' }) => Promise<void>;
  toggleFollowUser: (targetUserId: string) => Promise<void>;
  updateUserProfile: (data: Partial<User>) => Promise<void>;
  markNotificationsAsRead: () => Promise<void>;
  clearNotifications: () => void;
  refreshFeed: () => Promise<void>;
  
  // Modals & UI helpers
  activeCommentPostId: string | null;
  setActiveCommentPostId: (postId: string | null) => void;
  activeSharePost: Post | null;
  setActiveSharePost: (post: Post | null) => void;
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<Page>('home');
  const [language, setLanguage] = useState<Language>('uz');
  const [theme, setTheme] = useState<Theme>('light');
  
  const [currentUser, setCurrentUser] = useState<User>(currentUserProfile);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const [posts, setPosts] = useState<Post[]>(samplePosts);
  const [stories, setStories] = useState<Story[]>(sampleStories);
  const [notifications, setNotifications] = useState<NotificationItem[]>(sampleNotifications);
  const [trendingTags] = useState<TrendingHashtag[]>(sampleTrendingHashtags);
  const [usersList, setUsersList] = useState<User[]>(sampleUsers);

  // Modals
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [activeSharePost, setActiveSharePost] = useState<Post | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const t = getTranslation(language);

  // Sync dark class on root document
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Load Feed Posts and Notifications from Firestore
  const refreshFeed = async () => {
    try {
      const realPosts = await getPostsFromFirestore(currentUser.id);
      if (realPosts.length > 0) {
        setPosts(realPosts);
      }
    } catch (err) {
      console.error("Failed to load posts from Firestore:", err);
    }
  };

  const refreshNotifications = async (uid: string) => {
    try {
      const notifs = await getNotificationsFromFirestore(uid);
      if (notifs.length > 0) {
        setNotifications(notifs);
      }
    } catch (err) {
      console.error("Failed to load notifications from Firestore:", err);
    }
  };

  // Protected navigation handler for Admin security
  const handleSetActivePage = (page: Page) => {
    if (page === 'admin' && currentUser.role !== 'admin') {
      showToast("Ruxsat etilmadi: Ushbu sahifaga faqat Adminlar kura oladi");
      return;
    }
    setActivePage(page);
  };

  const isAdmin = currentUser.role === 'admin';

  // Listen to real Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await getUserProfileDoc(firebaseUser.uid);
          if (profile) {
            setCurrentUser({
              id: profile.uid,
              displayName: profile.fullName || firebaseUser.displayName || 'Foydalanuvchi',
              username: profile.username || 'user',
              email: profile.email || firebaseUser.email || '',
              avatar: profile.photoURL || profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
              bio: profile.bio || '',
              followersCount: profile.followersCount || 0,
              followingCount: profile.followingCount || 0,
              postsCount: profile.postsCount || 0,
              isVerified: profile.isVerified || false,
              role: profile.role || 'user',
            });
          } else {
            setCurrentUser({
              id: firebaseUser.uid,
              displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Foydalanuvchi',
              username: firebaseUser.email?.split('@')[0] || 'user',
              email: firebaseUser.email || '',
              avatar: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
              bio: '',
              followersCount: 0,
              followingCount: 0,
              postsCount: 0,
              isVerified: false,
              role: 'user',
            });
          }
          setIsAuthenticated(true);
          refreshFeed();
          refreshNotifications(firebaseUser.uid);
        } catch (err) {
          console.error("Error loading user profile:", err);
          setIsAuthenticated(true);
        }
      } else {
        setIsAuthenticated(false);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Atomic Toggle Like
  const toggleLikePost = async (postId: string) => {
    const targetPost = posts.find(p => p.id === postId);

    // Optimistic UI Update
    setPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          const isLikedNow = !p.isLiked;
          return {
            ...p,
            isLiked: isLikedNow,
            likesCount: isLikedNow ? p.likesCount + 1 : Math.max(0, p.likesCount - 1),
          };
        }
        return p;
      })
    );

    try {
      const res = await togglePostLikeInFirestore(postId, currentUser.id, targetPost);
      setPosts(prev =>
        prev.map(p => {
          if (p.id === postId) {
            return {
              ...p,
              isLiked: res.isLiked,
              likesCount: res.newLikesCount,
            };
          }
          return p;
        })
      );
    } catch (err) {
      console.error("Failed to toggle like in Firestore:", err);
    }
  };

  // Atomic Toggle Save / Bookmark
  const toggleSavePost = async (postId: string) => {
    const targetPost = posts.find(p => p.id === postId);

    // Optimistic UI Update
    setPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          const isSavedNow = !p.isSaved;
          showToast(isSavedNow ? t.saved : t.save);
          return {
            ...p,
            isSaved: isSavedNow,
          };
        }
        return p;
      })
    );

    try {
      await toggleSavePostInFirestore(currentUser.id, postId, targetPost);
    } catch (err) {
      console.error("Failed to toggle save post in Firestore:", err);
    }
  };

  // Fetch comments from Firestore for a post
  const fetchPostComments = async (postId: string) => {
    try {
      const firestoreComments = await getPostCommentsFromFirestore(postId);
      setPosts(prev =>
        prev.map(p => {
          if (p.id === postId) {
            return {
              ...p,
              comments: firestoreComments,
            };
          }
          return p;
        })
      );
    } catch (err) {
      console.error("Error fetching comments:", err);
    }
  };

  // Add comment to Firestore
  const addCommentToPost = async (postId: string, commentText: string) => {
    if (!commentText.trim()) return;
    const targetPost = posts.find(p => p.id === postId);

    try {
      const newComment = await addCommentToFirestore({
        postId,
        authorId: currentUser.id,
        authorUsername: currentUser.username,
        authorDisplayName: currentUser.displayName,
        authorAvatarUrl: currentUser.avatar,
        text: commentText,
        fallbackPost: targetPost,
      });

      setPosts(prev =>
        prev.map(p => {
          if (p.id === postId) {
            return {
              ...p,
              commentsCount: p.commentsCount + 1,
              comments: [newComment, ...p.comments],
            };
          }
          return p;
        })
      );
      showToast("Izoh qoldirildi");
    } catch (err: any) {
      console.error("Failed to add comment:", err);
      showToast(err?.message || "Izoh yuborishda xatolik");
    }
  };

  // Delete comment from Firestore
  const deleteCommentFromPost = async (postId: string, commentId: string) => {
    try {
      await deleteCommentFromFirestore(postId, commentId, currentUser.id);
      setPosts(prev =>
        prev.map(p => {
          if (p.id === postId) {
            return {
              ...p,
              commentsCount: Math.max(0, p.commentsCount - 1),
              comments: p.comments.filter(c => c.id !== commentId),
            };
          }
          return p;
        })
      );
      showToast("Izoh o'chirildi");
    } catch (err: any) {
      console.error("Failed to delete comment:", err);
      showToast(err?.message || "O'chirishda xatolik");
    }
  };

  const addNewPost = async (postData: {
    imageUrl?: string;
    caption: string;
    hashtags: string[];
    location?: string;
    privacy: 'public' | 'followers' | 'private';
  }) => {
    const newPost: Post = {
      id: 'post_' + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      userDisplayName: currentUser.displayName,
      userAvatar: currentUser.avatar,
      isVerified: currentUser.isVerified,
      location: postData.location || "Toshkent, O'zbekiston",
      createdAt: t.justNow,
      imageUrl: postData.imageUrl || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
      caption: postData.caption,
      hashtags: postData.hashtags.length > 0 ? postData.hashtags : ['#HabibfayzSocial'],
      likesCount: 1,
      commentsCount: 0,
      sharesCount: 0,
      isLiked: true,
      isSaved: false,
      privacy: postData.privacy,
      comments: [],
    };

    setPosts(prev => [newPost, ...prev]);
    setCurrentUser(prev => ({
      ...prev,
      postsCount: prev.postsCount + 1,
    }));

    await syncPostToFirestore(newPost);
    showToast(t.postSuccess);
  };

  // Atomic Toggle Follow
  const toggleFollowUser = async (targetUserId: string) => {
    if (!targetUserId || targetUserId === currentUser.id) return;

    try {
      const res = await toggleFollowInFirestore(currentUser.id, targetUserId);

      setUsersList(prev =>
        prev.map(u => {
          if (u.id === targetUserId) {
            return {
              ...u,
              isFollowing: res.isFollowing,
              followersCount: res.isFollowing ? u.followersCount + 1 : Math.max(0, u.followersCount - 1),
            };
          }
          return u;
        })
      );

      setCurrentUser(prev => ({
        ...prev,
        followingCount: res.isFollowing ? prev.followingCount + 1 : Math.max(0, prev.followingCount - 1),
      }));

      showToast(res.isFollowing ? "Obuna bo'lindi" : "Obuna bekor qilindi");
    } catch (err: any) {
      console.error("Failed to toggle follow:", err);
      showToast(err?.message || "Xatolik yuz berdi");
    }
  };

  const updateUserProfile = async (data: Partial<User>) => {
    setCurrentUser(prev => ({ ...prev, ...data }));
    if (currentUser.id) {
      try {
        await updateUserProfileDoc(currentUser.id, {
          fullName: data.displayName,
          bio: data.bio,
          photoURL: data.avatar,
          avatarUrl: data.avatar,
          location: data.location,
          website: data.website,
        });
      } catch (err) {
        console.error("Failed to update profile in Firestore:", err);
      }
    }
    showToast(t.postSuccess);
  };

  const markNotificationsAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    if (currentUser.id) {
      await markAllNotificationsReadInFirestore(currentUser.id);
    }
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const loginUser = async (email: string, pass: string): Promise<boolean> => {
    const profile = await loginWithFirebase(email, pass);
    setCurrentUser({
      id: profile.uid,
      displayName: profile.fullName || email.split('@')[0],
      username: profile.username || email.split('@')[0],
      avatar: profile.photoURL || profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      bio: profile.bio || '',
      followersCount: profile.followersCount || 0,
      followingCount: profile.followingCount || 0,
      postsCount: profile.postsCount || 0,
      isVerified: profile.isVerified || false,
    });
    setIsAuthenticated(true);
    refreshFeed();
    refreshNotifications(profile.uid);
    showToast(t.loginSuccess);
    setActivePage('home');
    return true;
  };

  const registerUser = async (fullName: string, username: string, email: string, pass: string): Promise<boolean> => {
    const profile = await registerWithFirebase({ fullName, username, email, pass });
    setCurrentUser({
      id: profile.uid,
      displayName: profile.fullName,
      username: profile.username,
      avatar: profile.photoURL || profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      bio: profile.bio || '',
      followersCount: 0,
      followingCount: 0,
      postsCount: 0,
      isVerified: false,
    });
    setIsAuthenticated(true);
    refreshFeed();
    showToast(t.registerSuccess);
    setActivePage('home');
    return true;
  };

  const [completeProfileState, setCompleteProfileState] = useState<{
    isOpen: boolean;
    uid: string;
    fullName: string;
  }>({
    isOpen: false,
    uid: '',
    fullName: '',
  });

  const loginWithGoogleHandler = async () => {
    const profile = await loginWithGoogle();
    setCurrentUser({
      id: profile.uid,
      displayName: profile.fullName || 'Foydalanuvchi',
      username: profile.username || '',
      avatar: profile.photoURL || profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      bio: profile.bio || '',
      followersCount: profile.followersCount || 0,
      followingCount: profile.followingCount || 0,
      postsCount: profile.postsCount || 0,
      isVerified: profile.isVerified || false,
    });
    setIsAuthenticated(true);
    refreshFeed();
    refreshNotifications(profile.uid);

    if (profile.needsUsernameCompletion) {
      setCompleteProfileState({
        isOpen: true,
        uid: profile.uid,
        fullName: profile.fullName || '',
      });
    } else {
      showToast("Google orqali tizimga kirdingiz");
      setActivePage('home');
    }
  };

  const loginWithFacebookHandler = async () => {
    const profile = await loginWithFacebook();
    setCurrentUser({
      id: profile.uid,
      displayName: profile.fullName || 'Foydalanuvchi',
      username: profile.username || '',
      avatar: profile.photoURL || profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      bio: profile.bio || '',
      followersCount: profile.followersCount || 0,
      followingCount: profile.followingCount || 0,
      postsCount: profile.postsCount || 0,
      isVerified: profile.isVerified || false,
    });
    setIsAuthenticated(true);
    refreshFeed();
    refreshNotifications(profile.uid);

    if (profile.needsUsernameCompletion) {
      setCompleteProfileState({
        isOpen: true,
        uid: profile.uid,
        fullName: profile.fullName || '',
      });
    } else {
      showToast("Facebook orqali tizimga kirdingiz");
      setActivePage('home');
    }
  };

  const loginWithMailRuHandler = async () => {
    try {
      await mailRuAuthProvider.login();
    } catch (err: any) {
      showToast(err.message || "Mail.ru autentifikatsiyasi sozlangan emas");
      throw err;
    }
  };

  const loginWithMyGovHandler = async () => {
    try {
      await myGovAuthProvider.login();
    } catch (err: any) {
      showToast(err.message || "my.gov.uz autentifikatsiyasi sozlangan emas");
      throw err;
    }
  };

  const onProfileCompleted = (username: string, fullName: string) => {
    setCurrentUser(prev => ({
      ...prev,
      username,
      displayName: fullName,
    }));
    setCompleteProfileState({ isOpen: false, uid: '', fullName: '' });
    setActivePage('home');
  };

  const logoutUser = async () => {
    await logoutFromFirebase();
    setIsAuthenticated(false);
    setActivePage('login');
    showToast(t.logout);
  };

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage: handleSetActivePage,
        language,
        setLanguage,
        theme,
        setTheme,
        toggleTheme,
        t,
        currentUser,
        setCurrentUser,
        isAuthenticated,
        authLoading,
        isAdmin,
        loginUser,
        registerUser,
        logoutUser,
        loginWithGoogleHandler,
        loginWithFacebookHandler,
        loginWithMailRuHandler,
        loginWithMyGovHandler,
        posts,
        stories,
        notifications,
        trendingTags,
        usersList,
        toggleLikePost,
        toggleSavePost,
        addCommentToPost,
        deleteCommentFromPost,
        fetchPostComments,
        addNewPost,
        toggleFollowUser,
        updateUserProfile,
        markNotificationsAsRead,
        clearNotifications,
        refreshFeed,
        activeCommentPostId,
        setActiveCommentPostId,
        activeSharePost,
        setActiveSharePost,
        isCreateModalOpen,
        setIsCreateModalOpen,
        toastMessage,
        showToast,
      }}
    >
      <CompleteProfileModal
        isOpen={completeProfileState.isOpen}
        uid={completeProfileState.uid}
        initialFullName={completeProfileState.fullName}
        onComplete={onProfileCompleted}
      />
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
