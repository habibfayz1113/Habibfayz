import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  linkWithPopup,
  sendPasswordResetEmail,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  runTransaction,
  writeBatch,
  setLogLevel,
  getCountFromServer,
} from 'firebase/firestore';
import firebaseConfigJson from '../../firebase-applet-config.json';
import { samplePosts } from '../data/initialData';

// Suppress transient Firestore connectivity warnings in log output
try {
  setLogLevel('silent');
} catch (e) {
  // ignore
}

// Initialize Firebase App & Services
const app = getApps().length === 0 ? initializeApp(firebaseConfigJson) : getApp();
const auth = getAuth(app);

let db: ReturnType<typeof getFirestore>;
try {
  db = initializeFirestore(
    app,
    {
      experimentalForceLongPolling: true,
    },
    firebaseConfigJson.firestoreDatabaseId || '(default)'
  );
} catch (e) {
  db = getFirestore(app, firebaseConfigJson.firestoreDatabaseId || '(default)');
}

export { app, auth, db };

/**
 * Username format validation
 */
export function validateUsername(username: string): { isValid: boolean; error?: string } {
  const trimmed = username.trim().toLowerCase();
  if (!trimmed) {
    return { isValid: false, error: "Foydalanuvchi nomi kiritilishi shart (Username is required)" };
  }
  if (trimmed.length < 3 || trimmed.length > 30) {
    return { isValid: false, error: "Foydalanuvchi nomi 3 dan 30 belgigacha bo'lishi kerak (3-30 characters required)" };
  }
  const usernameRegex = /^[a-z0-9_]+$/;
  if (!usernameRegex.test(trimmed)) {
    return { isValid: false, error: "Foydalanuvchi nomi faqat kichik harflar, raqamlar va pastki chiziqdan iborat bo'lishi kerak" };
  }
  return { isValid: true };
}

/**
 * Check if a username is available in Firestore
 */
export async function isUsernameAvailable(username: string): Promise<boolean> {
  const normalized = username.trim().toLowerCase();
  const usernameDocRef = doc(db, 'usernames', normalized);
  const snap = await getDoc(usernameDocRef);
  return !snap.exists();
}

export interface RegisterParams {
  fullName: string;
  username: string;
  email: string;
  pass: string;
}

/**
 * Real Firebase User Registration with Atomic Firestore Unique Username Reservation
 */
export async function registerWithFirebase({ fullName, username, email, pass }: RegisterParams) {
  if (!fullName.trim()) {
    throw new Error("To'liq ism kiritilishi shart (Full Name is required)");
  }

  const usernameCheck = validateUsername(username);
  if (!usernameCheck.isValid) {
    throw new Error(usernameCheck.error);
  }

  if (pass.length < 8) {
    throw new Error("Parol kamida 8 ta belgidan iborat bo'lishi kerak (Password must be at least 8 chars)");
  }

  const normalizedUsername = username.trim().toLowerCase();

  // Check username availability prior to user creation for early check
  const available = await isUsernameAvailable(normalizedUsername);
  if (!available) {
    throw new Error("Ushbu foydalanuvchi nomi allaqachon band (Username is already taken)");
  }

  // Create auth account
  const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), pass);
  const user = userCredential.user;

  try {
    // Atomic transaction to write username reservation & user profile document
    const userProfileData = await runTransaction(db, async (transaction) => {
      const usernameRef = doc(db, 'usernames', normalizedUsername);
      const usernameSnap = await transaction.get(usernameRef);

      if (usernameSnap.exists()) {
        throw new Error("Ushbu foydalanuvchi nomi allaqachon band (Username is already taken)");
      }

      transaction.set(usernameRef, {
        uid: user.uid,
        createdAt: serverTimestamp(),
      });

      const userRef = doc(db, 'users', user.uid);
      const profileData = {
        uid: user.uid,
        fullName: fullName.trim(),
        username: normalizedUsername,
        email: email.trim(),
        avatarUrl: '',
        photoURL: '',
        bio: '',
        followersCount: 0,
        followingCount: 0,
        postsCount: 0,
        isVerified: false,
        role: 'user',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      transaction.set(userRef, profileData);
      return profileData;
    });

    return userProfileData;
  } catch (err) {
    // Clean up created auth user if transaction fails
    await user.delete().catch(() => {});
    throw err;
  }
}

/**
 * Real Firebase User Login
 */
export async function loginWithFirebase(email: string, pass: string) {
  const userCredential = await signInWithEmailAndPassword(auth, email.trim(), pass);
  const user = userCredential.user;

  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const existing = snap.data();
    await updateDoc(userRef, {
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return existing;
  }

  const newProfile = {
    uid: user.uid,
    fullName: user.displayName || email.split('@')[0],
    username: email.split('@')[0].toLowerCase(),
    email: user.email || email,
    avatarUrl: '',
    photoURL: '',
    provider: 'password',
    providers: ['password'],
    bio: '',
    followersCount: 0,
    followingCount: 0,
    postsCount: 0,
    isVerified: false,
    role: 'user',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  };

  await setDoc(userRef, newProfile);
  return newProfile;
}

/**
 * Handle Social User Authentication and Firestore Profile Management
 */
export async function handleSocialUserAuth(user: FirebaseUser, providerId: string) {
  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);

  const socialProvider = providerId === 'google.com' ? 'google' : providerId;

  if (snap.exists()) {
    const existingData = snap.data() as Record<string, any>;
    const existingProviders: string[] = [...(existingData.providers || [existingData.provider || socialProvider])];
    if (!existingProviders.includes(socialProvider)) {
      existingProviders.push(socialProvider);
    }
    if (socialProvider === 'google' && !existingProviders.includes('google.com')) {
      existingProviders.push('google.com');
    }

    const updateFields = {
      providers: existingProviders,
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await updateDoc(userRef, updateFields);

    const hasValidUsername = Boolean(
      existingData.username &&
      existingData.username.trim() !== '' &&
      !existingData.username.startsWith('user_')
    );

    return {
      fullName: existingData.fullName || user.displayName || 'Foydalanuvchi',
      username: existingData.username || '',
      email: existingData.email || user.email || '',
      phoneNumber: existingData.phoneNumber || user.phoneNumber || '',
      photoURL: existingData.photoURL || user.photoURL || '',
      avatarUrl: existingData.avatarUrl || user.photoURL || '',
      bio: existingData.bio || '',
      followersCount: existingData.followersCount || 0,
      followingCount: existingData.followingCount || 0,
      postsCount: existingData.postsCount || 0,
      isVerified: existingData.isVerified || false,
      role: existingData.role || 'user',
      provider: existingData.provider || socialProvider,
      providers: existingProviders,
      ...existingData,
      ...updateFields,
      uid: user.uid,
      id: user.uid,
      needsUsernameCompletion: !hasValidUsername,
    };
  } else {
    // New Social Profile Creation
    const emailPrefix = user.email ? user.email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '') : '';
    let initialUsername = (emailPrefix.length >= 3 && emailPrefix.length <= 30) ? emailPrefix : '';

    // Check if candidate username is available
    let finalUsername = '';
    if (initialUsername) {
      const avail = await isUsernameAvailable(initialUsername);
      if (avail) {
        finalUsername = initialUsername;
      }
    }

    const newProfile = {
      uid: user.uid,
      fullName: user.displayName || 'Foydalanuvchi',
      username: finalUsername,
      email: user.email || '',
      phoneNumber: user.phoneNumber || '',
      avatarUrl: user.photoURL || '',
      photoURL: user.photoURL || '',
      provider: socialProvider,
      providers: [socialProvider],
      bio: '',
      followersCount: 0,
      followingCount: 0,
      postsCount: 0,
      isVerified: false,
      role: 'user',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    };

    if (finalUsername) {
      const usernameRef = doc(db, 'usernames', finalUsername);
      try {
        await runTransaction(db, async (transaction) => {
          transaction.set(usernameRef, { uid: user.uid, createdAt: serverTimestamp() });
          transaction.set(userRef, newProfile);
        });
      } catch (err) {
        console.warn("Username reservation transaction failed, creating profile without username:", err);
        newProfile.username = '';
        await setDoc(userRef, newProfile);
      }
    } else {
      await setDoc(userRef, newProfile);
    }

    return {
      ...newProfile,
      id: user.uid,
      needsUsernameCompletion: !finalUsername,
    };
  }
}

/**
 * Real Google Login using Firebase GoogleAuthProvider
 */
export async function loginWithGoogle() {
  const googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });

  try {
    const result = await signInWithPopup(auth, googleProvider);
    return await handleSocialUserAuth(result.user, 'google');
  } catch (error: any) {
    console.error("Google Sign-In Error:", error);
    throw new Error(formatFirebaseError(error));
  }
}

/**
 * Real Facebook Login using Firebase FacebookAuthProvider
 */
export async function loginWithFacebook() {
  const facebookProvider = new FacebookAuthProvider();

  try {
    const result = await signInWithPopup(auth, facebookProvider);
    return await handleSocialUserAuth(result.user, 'facebook.com');
  } catch (error: any) {
    if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
      throw new Error("Facebook orqali kirish bekor qilindi");
    }
    if (error.code === 'auth/account-exists-with-different-credential') {
      throw new Error("Ushbu e-pochta bilan boshqa provayder orqali ro'yxatdan o'tilgan.");
    }
    if (error.code === 'auth/permission-denied') {
      throw new Error("Facebook avtorizatsiya ruxsati berilmadi");
    }
    throw error;
  }
}

/**
 * Complete Profile flow for social login users missing a username
 */
export async function completeUserProfile(uid: string, username: string, fullName: string) {
  const usernameCheck = validateUsername(username);
  if (!usernameCheck.isValid) {
    throw new Error(usernameCheck.error);
  }

  if (!fullName.trim()) {
    throw new Error("To'liq ism kiritilishi shart");
  }

  const normalized = username.trim().toLowerCase();
  const usernameRef = doc(db, 'usernames', normalized);
  const userRef = doc(db, 'users', uid);

  await runTransaction(db, async (transaction) => {
    const usernameSnap = await transaction.get(usernameRef);
    if (usernameSnap.exists()) {
      throw new Error("Ushbu foydalanuvchi nomi allaqachon band (Username is already taken)");
    }

    transaction.set(usernameRef, {
      uid,
      createdAt: serverTimestamp(),
    });

    transaction.update(userRef, {
      username: normalized,
      fullName: fullName.trim(),
      updatedAt: serverTimestamp(),
    });
  });

  return { username: normalized, fullName: fullName.trim() };
}

/**
 * Link an additional auth provider to current logged-in account
 */
export async function linkAccountProvider(providerId: string) {
  if (!auth.currentUser) throw new Error("Foydalanuvchi tizimga kirmagan");

  let provider;
  if (providerId === 'google.com') provider = new GoogleAuthProvider();
  else if (providerId === 'facebook.com') provider = new FacebookAuthProvider();
  else throw new Error("Qo'llab-quvvatlanmaydigan provayder");

  const credential = await linkWithPopup(auth.currentUser, provider);
  const userRef = doc(db, 'users', auth.currentUser.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const existingData = snap.data();
    const providers: string[] = existingData.providers || [];
    if (!providers.includes(providerId)) {
      providers.push(providerId);
      await updateDoc(userRef, { providers, updatedAt: serverTimestamp() });
    }
  }

  return credential;
}

/**
 * Real Firebase Logout
 */
export async function logoutFromFirebase() {
  await signOut(auth);
}

/**
 * Fetch User Profile Document from Firestore
 */
export async function getUserProfileDoc(uid: string) {
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data();
    }
    return null;
  } catch (err) {
    console.warn("getUserProfileDoc error:", err);
    return null;
  }
}

/**
 * Update User Profile Document in Firestore
 */
export async function updateUserProfileDoc(uid: string, data: Partial<{ fullName: string; bio: string; photoURL: string; avatarUrl: string; location: string; website: string }>) {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Sync post document to Firestore and increment user's postsCount
 */
export async function syncPostToFirestore(postData: any) {
  try {
    const postId = postData.id || ('post_' + Date.now());
    const postRef = doc(db, 'posts', postId);

    await runTransaction(db, async (transaction) => {
      transaction.set(postRef, {
        ...postData,
        id: postId,
        likesCount: postData.likesCount || 0,
        commentsCount: postData.commentsCount || 0,
        sharesCount: postData.sharesCount || 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (postData.userId) {
        const userRef = doc(db, 'users', postData.userId);
        const userSnap = await transaction.get(userRef);
        if (userSnap.exists()) {
          const currentCount = userSnap.data()?.postsCount || 0;
          transaction.update(userRef, {
            postsCount: currentCount + 1,
            updatedAt: serverTimestamp(),
          });
        }
      }
    });

    return { success: true, postId };
  } catch (err) {
    console.error("Firestore post sync error:", err);
    return { success: false, error: err };
  }
}

/**
 * Toggle Like on a Post in Firestore
 * Path: posts/{postId}/likes/{userId}
 */
export async function togglePostLikeInFirestore(postId: string, currentUserId: string, fallbackPost?: any) {
  const likeRef = doc(db, 'posts', postId, 'likes', currentUserId);
  const postRef = doc(db, 'posts', postId);

  let result = { isLiked: false, newLikesCount: 0, postAuthorId: '' };

  await runTransaction(db, async (transaction) => {
    const likeSnap = await transaction.get(likeRef);
    let postSnap = await transaction.get(postRef);

    let currentLikes = 0;
    let authorId = '';

    if (!postSnap.exists()) {
      const fallback = fallbackPost || samplePosts.find(p => p.id === postId);
      if (fallback) {
        const initialPostDoc = {
          id: postId,
          userId: fallback.userId || currentUserId,
          username: fallback.username || 'user',
          userDisplayName: fallback.userDisplayName || 'User',
          userAvatar: fallback.userAvatar || '',
          isVerified: fallback.isVerified || false,
          location: fallback.location || '',
          caption: fallback.caption || '',
          imageUrl: fallback.imageUrl || '',
          videoUrl: fallback.videoUrl || '',
          isVideo: fallback.isVideo || false,
          hashtags: fallback.hashtags || [],
          likesCount: fallback.likesCount || 0,
          commentsCount: fallback.commentsCount || 0,
          sharesCount: fallback.sharesCount || 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          privacy: fallback.privacy || 'public',
        };
        transaction.set(postRef, initialPostDoc);
        currentLikes = initialPostDoc.likesCount;
        authorId = initialPostDoc.userId;
      } else {
        throw new Error("Post topilmadi");
      }
    } else {
      currentLikes = postSnap.data()?.likesCount || 0;
      authorId = postSnap.data()?.userId || '';
    }

    if (likeSnap.exists()) {
      // Remove Like
      transaction.delete(likeRef);
      const updatedCount = Math.max(0, currentLikes - 1);
      transaction.update(postRef, { likesCount: updatedCount, updatedAt: serverTimestamp() });
      result = { isLiked: false, newLikesCount: updatedCount, postAuthorId: authorId };
    } else {
      // Add Like
      transaction.set(likeRef, {
        userId: currentUserId,
        postId,
        createdAt: serverTimestamp(),
      });
      const updatedCount = currentLikes + 1;
      transaction.update(postRef, { likesCount: updatedCount, updatedAt: serverTimestamp() });
      result = { isLiked: true, newLikesCount: updatedCount, postAuthorId: authorId };
    }
  });

  // Create Notification if liked and author is not current user
  if (result.isLiked && result.postAuthorId && result.postAuthorId !== currentUserId) {
    createNotificationInFirestore({
      recipientId: result.postAuthorId,
      senderId: currentUserId,
      type: 'like',
      postId,
    }).catch(e => console.error("Notification creation error:", e));
  }

  return result;
}

/**
 * Check if current user liked a post
 */
export async function checkIsPostLikedInFirestore(postId: string, currentUserId: string): Promise<boolean> {
  if (!currentUserId) return false;
  try {
    const likeRef = doc(db, 'posts', postId, 'likes', currentUserId);
    const snap = await getDoc(likeRef);
    return snap.exists();
  } catch (err) {
    console.warn("checkIsPostLikedInFirestore error:", err);
    return false;
  }
}

/**
 * Add Comment to Post in Firestore
 * Path: posts/{postId}/comments/{commentId}
 */
export interface AddCommentParams {
  postId: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  authorAvatarUrl: string;
  text: string;
  fallbackPost?: any;
}

export async function addCommentToFirestore({
  postId,
  authorId,
  authorUsername,
  authorDisplayName,
  authorAvatarUrl,
  text,
  fallbackPost,
}: AddCommentParams) {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("Fikr matni bo'sh bo'lishi mumkin emas");
  }
  if (trimmed.length > 1000) {
    throw new Error("Fikr matni 1000 belgidan oshmasligi kerak");
  }

  const commentId = 'comment_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
  const commentRef = doc(db, 'posts', postId, 'comments', commentId);
  const postRef = doc(db, 'posts', postId);

  let postAuthorId = '';

  await runTransaction(db, async (transaction) => {
    let postSnap = await transaction.get(postRef);
    let currentComments = 0;

    if (!postSnap.exists()) {
      const fallback = fallbackPost || samplePosts.find(p => p.id === postId);
      if (fallback) {
        const initialPostDoc = {
          id: postId,
          userId: fallback.userId || authorId,
          username: fallback.username || 'user',
          userDisplayName: fallback.userDisplayName || 'User',
          userAvatar: fallback.userAvatar || '',
          isVerified: fallback.isVerified || false,
          location: fallback.location || '',
          caption: fallback.caption || '',
          imageUrl: fallback.imageUrl || '',
          videoUrl: fallback.videoUrl || '',
          isVideo: fallback.isVideo || false,
          hashtags: fallback.hashtags || [],
          likesCount: fallback.likesCount || 0,
          commentsCount: fallback.commentsCount || 0,
          sharesCount: fallback.sharesCount || 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          privacy: fallback.privacy || 'public',
        };
        transaction.set(postRef, initialPostDoc);
        postAuthorId = initialPostDoc.userId;
        currentComments = initialPostDoc.commentsCount;
      } else {
        throw new Error("Post topilmadi");
      }
    } else {
      postAuthorId = postSnap.data()?.userId || '';
      currentComments = postSnap.data()?.commentsCount || 0;
    }

    transaction.set(commentRef, {
      commentId,
      postId,
      authorId,
      authorUsername,
      authorDisplayName,
      authorAvatarUrl: authorAvatarUrl || '',
      text: trimmed,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    transaction.update(postRef, {
      commentsCount: currentComments + 1,
      updatedAt: serverTimestamp(),
    });
  });

  // Notify post author
  if (postAuthorId && postAuthorId !== authorId) {
    createNotificationInFirestore({
      recipientId: postAuthorId,
      senderId: authorId,
      type: 'comment',
      postId,
      commentId,
    }).catch(e => console.error("Notification creation error:", e));
  }

  return {
    id: commentId,
    postId,
    userId: authorId,
    username: authorUsername,
    userAvatar: authorAvatarUrl,
    text: trimmed,
    createdAt: new Date().toISOString(),
    likesCount: 0,
  };
}

/**
 * Delete Comment from Post in Firestore
 */
export async function deleteCommentFromFirestore(postId: string, commentId: string, currentUserId: string) {
  const commentRef = doc(db, 'posts', postId, 'comments', commentId);
  const postRef = doc(db, 'posts', postId);

  await runTransaction(db, async (transaction) => {
    const commentSnap = await transaction.get(commentRef);
    if (!commentSnap.exists()) {
      throw new Error("Izoh topilmadi");
    }

    if (commentSnap.data()?.authorId !== currentUserId) {
      throw new Error("Faqat o'zingizning izohingizni o'chira olasiz");
    }

    const postSnap = await transaction.get(postRef);
    const currentComments = postSnap.exists() ? (postSnap.data()?.commentsCount || 1) : 1;

    transaction.delete(commentRef);
    if (postSnap.exists()) {
      transaction.update(postRef, {
        commentsCount: Math.max(0, currentComments - 1),
        updatedAt: serverTimestamp(),
      });
    }
  });
}

/**
 * Fetch Comments for a Post (limit 30)
 */
export async function getPostCommentsFromFirestore(postId: string, limitNum = 30) {
  try {
    const commentsRef = collection(db, 'posts', postId, 'comments');
    const q = query(commentsRef, orderBy('createdAt', 'desc'), limit(limitNum));
    const snap = await getDocs(q);

    return snap.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        postId,
        userId: data.authorId,
        username: data.authorUsername || 'user',
        userAvatar: data.authorAvatarUrl || '',
        text: data.text || '',
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        likesCount: 0,
      };
    });
  } catch (err) {
    console.error("Error fetching comments:", err);
    return [];
  }
}

/**
 * Follow / Unfollow System
 * Path A: users/{currentUserId}/following/{targetUserId}
 * Path B: users/{targetUserId}/followers/{currentUserId}
 */
export async function toggleFollowInFirestore(currentUserId: string, targetUserId: string) {
  if (currentUserId === targetUserId) {
    throw new Error("O'zingizga obuna bo'la olmaysiz (Cannot follow yourself)");
  }

  const followingRef = doc(db, 'users', currentUserId, 'following', targetUserId);
  const followerRef = doc(db, 'users', targetUserId, 'followers', currentUserId);
  const currentUserRef = doc(db, 'users', currentUserId);
  const targetUserRef = doc(db, 'users', targetUserId);

  let isFollowing = false;

  await runTransaction(db, async (transaction) => {
    const followingSnap = await transaction.get(followingRef);
    const currentUserSnap = await transaction.get(currentUserRef);
    const targetUserSnap = await transaction.get(targetUserRef);

    const currentFollowingCount = currentUserSnap.exists() ? (currentUserSnap.data()?.followingCount || 0) : 0;
    const targetFollowersCount = targetUserSnap.exists() ? (targetUserSnap.data()?.followersCount || 0) : 0;

    if (followingSnap.exists()) {
      // Unfollow
      transaction.delete(followingRef);
      transaction.delete(followerRef);

      if (currentUserSnap.exists()) {
        transaction.update(currentUserRef, {
          followingCount: Math.max(0, currentFollowingCount - 1),
          updatedAt: serverTimestamp(),
        });
      }

      if (targetUserSnap.exists()) {
        transaction.update(targetUserRef, {
          followersCount: Math.max(0, targetFollowersCount - 1),
          updatedAt: serverTimestamp(),
        });
      }

      isFollowing = false;
    } else {
      // Follow
      const now = serverTimestamp();
      transaction.set(followingRef, {
        followerId: currentUserId,
        followingId: targetUserId,
        createdAt: now,
      });

      transaction.set(followerRef, {
        followerId: currentUserId,
        followingId: targetUserId,
        createdAt: now,
      });

      if (currentUserSnap.exists()) {
        transaction.update(currentUserRef, {
          followingCount: currentFollowingCount + 1,
          updatedAt: serverTimestamp(),
        });
      }

      if (targetUserSnap.exists()) {
        transaction.update(targetUserRef, {
          followersCount: targetFollowersCount + 1,
          updatedAt: serverTimestamp(),
        });
      }

      isFollowing = true;
    }
  });

  if (isFollowing) {
    createNotificationInFirestore({
      recipientId: targetUserId,
      senderId: currentUserId,
      type: 'follow',
    }).catch(e => console.error("Follow notification error:", e));
  }

  return { isFollowing };
}

/**
 * Check if current user is following target user
 */
export async function checkIsFollowingInFirestore(currentUserId: string, targetUserId: string): Promise<boolean> {
  if (!currentUserId || !targetUserId || currentUserId === targetUserId) return false;
  const followingRef = doc(db, 'users', currentUserId, 'following', targetUserId);
  const snap = await getDoc(followingRef);
  return snap.exists();
}

/**
 * Get Followers List for User
 */
export async function getFollowersListFromFirestore(userId: string, currentUserId?: string) {
  try {
    const followersRef = collection(db, 'users', userId, 'followers');
    const snap = await getDocs(query(followersRef, limit(30)));

    const list = [];
    for (const d of snap.docs) {
      const followerId = d.data().followerId || d.id;
      const userDoc = await getDoc(doc(db, 'users', followerId));
      if (userDoc.exists()) {
        const uData = userDoc.data();
        let isFollowing = false;
        if (currentUserId && currentUserId !== followerId) {
          isFollowing = await checkIsFollowingInFirestore(currentUserId, followerId);
        }
        list.push({
          id: followerId,
          username: uData.username || 'user',
          displayName: uData.fullName || 'User',
          avatar: uData.photoURL || uData.avatarUrl || '',
          bio: uData.bio || '',
          isFollowing,
        });
      }
    }
    return list;
  } catch (err) {
    console.error("Get followers list error:", err);
    return [];
  }
}

/**
 * Get Following List for User
 */
export async function getFollowingListFromFirestore(userId: string, currentUserId?: string) {
  try {
    const followingRef = collection(db, 'users', userId, 'following');
    const snap = await getDocs(query(followingRef, limit(30)));

    const list = [];
    for (const d of snap.docs) {
      const followingId = d.data().followingId || d.id;
      const userDoc = await getDoc(doc(db, 'users', followingId));
      if (userDoc.exists()) {
        const uData = userDoc.data();
        let isFollowing = true; // By definition in following list
        if (currentUserId && currentUserId !== followingId) {
          isFollowing = await checkIsFollowingInFirestore(currentUserId, followingId);
        }
        list.push({
          id: followingId,
          username: uData.username || 'user',
          displayName: uData.fullName || 'User',
          avatar: uData.photoURL || uData.avatarUrl || '',
          bio: uData.bio || '',
          isFollowing,
        });
      }
    }
    return list;
  } catch (err) {
    console.error("Get following list error:", err);
    return [];
  }
}

/**
 * Toggle Save / Bookmark Post
 * Path: users/{userId}/savedPosts/{postId}
 */
export async function toggleSavePostInFirestore(userId: string, postId: string, fallbackPost?: any) {
  const postRef = doc(db, 'posts', postId);
  const pDoc = await getDoc(postRef);
  if (!pDoc.exists()) {
    const fallback = fallbackPost || samplePosts.find(p => p.id === postId);
    if (fallback) {
      await setDoc(postRef, {
        id: postId,
        userId: fallback.userId || userId,
        username: fallback.username || 'user',
        userDisplayName: fallback.userDisplayName || 'User',
        userAvatar: fallback.userAvatar || '',
        isVerified: fallback.isVerified || false,
        location: fallback.location || '',
        caption: fallback.caption || '',
        imageUrl: fallback.imageUrl || '',
        videoUrl: fallback.videoUrl || '',
        isVideo: fallback.isVideo || false,
        hashtags: fallback.hashtags || [],
        likesCount: fallback.likesCount || 0,
        commentsCount: fallback.commentsCount || 0,
        sharesCount: fallback.sharesCount || 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        privacy: fallback.privacy || 'public',
      }).catch(e => console.error("Auto create post doc error:", e));
    }
  }

  const savedRef = doc(db, 'users', userId, 'savedPosts', postId);
  const snap = await getDoc(savedRef);

  if (snap.exists()) {
    await deleteDoc(savedRef);
    return { isSaved: false };
  } else {
    await setDoc(savedRef, {
      postId,
      userId,
      createdAt: serverTimestamp(),
    });
    return { isSaved: true };
  }
}

/**
 * Check if post is saved
 */
export async function checkIsPostSavedInFirestore(userId: string, postId: string): Promise<boolean> {
  if (!auth.currentUser || auth.currentUser.uid !== userId) {
    return false;
  }
  try {
    const savedRef = doc(db, 'users', userId, 'savedPosts', postId);
    const snap = await getDoc(savedRef);
    return snap.exists();
  } catch (err) {
    console.warn("checkIsPostSavedInFirestore error:", err);
    return false;
  }
}

/**
 * Get Saved Posts for User
 */
export async function getSavedPostsFromFirestore(userId: string) {
  if (!auth.currentUser || auth.currentUser.uid !== userId) {
    return [];
  }
  try {
    const savedRef = collection(db, 'users', userId, 'savedPosts');
    const snap = await getDocs(query(savedRef, orderBy('createdAt', 'desc'), limit(30)));

    const posts = [];
    for (const d of snap.docs) {
      const pid = d.data().postId || d.id;
      const pDoc = await getDoc(doc(db, 'posts', pid));
      if (pDoc.exists()) {
        const pData = pDoc.data();
        posts.push({
          id: pDoc.id,
          userId: pData.userId,
          username: pData.username || 'user',
          userDisplayName: pData.userDisplayName || 'User',
          userAvatar: pData.userAvatar || '',
          caption: pData.caption || '',
          imageUrl: pData.imageUrl || '',
          videoUrl: pData.videoUrl || '',
          isVideo: pData.isVideo || false,
          hashtags: pData.hashtags || [],
          likesCount: pData.likesCount || 0,
          commentsCount: pData.commentsCount || 0,
          sharesCount: pData.sharesCount || 0,
          isLiked: false,
          isSaved: true,
          comments: [],
          createdAt: pData.createdAt?.toDate ? pData.createdAt.toDate().toISOString() : new Date().toISOString(),
          privacy: 'public' as const,
        });
      }
    }
    return posts;
  } catch (err) {
    console.error("Get saved posts error:", err);
    return [];
  }
}

/**
 * Create Notification
 * Path: notifications/{notificationId}
 */
export interface CreateNotificationParams {
  recipientId: string;
  senderId: string;
  type: 'like' | 'comment' | 'follow';
  postId?: string;
  commentId?: string;
}

export async function createNotificationInFirestore({
  recipientId,
  senderId,
  type,
  postId,
  commentId,
}: CreateNotificationParams) {
  if (!recipientId || recipientId === senderId) return;

  const notificationId = 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
  const notifRef = doc(db, 'notifications', notificationId);

  await setDoc(notifRef, {
    notificationId,
    recipientId,
    senderId,
    type,
    postId: postId || null,
    commentId: commentId || null,
    createdAt: serverTimestamp(),
    read: false,
  });
}

/**
 * Fetch Notifications for User
 */
export async function getNotificationsFromFirestore(recipientId: string) {
  if (!auth.currentUser || auth.currentUser.uid !== recipientId) {
    return [];
  }
  try {
    const notifRef = collection(db, 'notifications');
    const q = query(notifRef, where('recipientId', '==', recipientId), orderBy('createdAt', 'desc'), limit(30));
    const snap = await getDocs(q);

    const list = [];
    for (const d of snap.docs) {
      const data = d.data();
      let senderData = null;
      try {
        const senderDoc = await getDoc(doc(db, 'users', data.senderId));
        senderData = senderDoc.exists() ? senderDoc.data() : null;
      } catch (e) {
        console.warn("Sender doc fetch error:", e);
      }

      let textUz = '';
      if (data.type === 'like') textUz = "postizga 'like' bosdi";
      else if (data.type === 'comment') textUz = "postizga izoh qoldirdi";
      else if (data.type === 'follow') textUz = "sizga obuna bo'ldi";

      list.push({
        id: d.id,
        type: data.type as 'like' | 'comment' | 'follow',
        actorId: data.senderId,
        actorUsername: senderData?.username || 'user',
        actorAvatar: senderData?.photoURL || senderData?.avatarUrl || '',
        targetPostId: data.postId || undefined,
        textUz,
        textRu: textUz,
        textEn: textUz,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        isRead: !!data.read,
      });
    }
    return list;
  } catch (err) {
    console.warn("Get notifications error:", err);
    return [];
  }
}

/**
 * Mark Single Notification as Read
 */
export async function markNotificationReadInFirestore(notificationId: string) {
  const notifRef = doc(db, 'notifications', notificationId);
  await updateDoc(notifRef, { read: true });
}

/**
 * Mark All Notifications as Read
 */
export async function markAllNotificationsReadInFirestore(recipientId: string) {
  if (!auth.currentUser || auth.currentUser.uid !== recipientId) {
    return;
  }
  try {
    const notifRef = collection(db, 'notifications');
    const q = query(notifRef, where('recipientId', '==', recipientId), where('read', '==', false));
    const snap = await getDocs(q);

    const batch = writeBatch(db);
    snap.docs.forEach(d => {
      batch.update(d.ref, { read: true });
    });
    await batch.commit();
  } catch (err) {
    console.warn("Mark all notifications read error:", err);
  }
}

/**
 * Fetch Main Feed Posts from Firestore
 */
export async function getPostsFromFirestore(currentUserId?: string) {
  try {
    const postsRef = collection(db, 'posts');
    const q = query(postsRef, orderBy('createdAt', 'desc'), limit(20));
    let snap = await getDocs(q);

    if (snap.empty && samplePosts.length > 0 && auth.currentUser) {
      try {
        const batch = writeBatch(db);
        for (const sp of samplePosts) {
          const pRef = doc(db, 'posts', sp.id);
          batch.set(pRef, {
            id: sp.id,
            userId: sp.userId,
            username: sp.username,
            userDisplayName: sp.userDisplayName,
            userAvatar: sp.userAvatar,
            isVerified: sp.isVerified || false,
            location: sp.location || '',
            caption: sp.caption || '',
            imageUrl: sp.imageUrl || '',
            videoUrl: sp.videoUrl || '',
            isVideo: sp.isVideo || false,
            hashtags: sp.hashtags || [],
            likesCount: sp.likesCount || 0,
            commentsCount: sp.commentsCount || 0,
            sharesCount: sp.sharesCount || 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            privacy: sp.privacy || 'public',
          });
        }
        await batch.commit();
        snap = await getDocs(q);
      } catch (seedErr) {
        console.warn("Error seeding sample posts:", seedErr);
      }
    }

    if (snap.empty) {
      return samplePosts;
    }

    const posts = [];
    for (const d of snap.docs) {
      const data = d.data();
      const pid = d.id;

      let isLiked = false;
      let isSaved = false;

      if (currentUserId) {
        try {
          isLiked = await checkIsPostLikedInFirestore(pid, currentUserId);
        } catch (e) {
          isLiked = false;
        }
        try {
          isSaved = await checkIsPostSavedInFirestore(currentUserId, pid);
        } catch (e) {
          isSaved = false;
        }
      }

      posts.push({
        id: pid,
        userId: data.userId || '',
        username: data.username || 'user',
        userDisplayName: data.userDisplayName || 'User',
        userAvatar: data.userAvatar || '',
        isVerified: data.isVerified || false,
        location: data.location || '',
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        imageUrl: data.imageUrl || '',
        videoUrl: data.videoUrl || '',
        isVideo: data.isVideo || false,
        caption: data.caption || '',
        hashtags: data.hashtags || [],
        likesCount: data.likesCount || 0,
        commentsCount: data.commentsCount || 0,
        sharesCount: data.sharesCount || 0,
        isLiked,
        isSaved,
        comments: [],
        privacy: (data.privacy || 'public') as 'public' | 'followers' | 'private',
      });
    }

    return posts;
  } catch (err) {
    console.warn("Get posts error, using fallback posts:", err);
    return samplePosts;
  }
}

/**
 * Translate Firebase Auth and Firestore Errors into friendly UI messages
 */
export function formatFirebaseError(error: any): string {
  if (typeof error === 'string') return error;
  const code = error?.code || '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return "Google orqali kirish oynasi yopildi";
    case 'auth/popup-blocked':
      return "Brauzeringiz avtorizatsiya oynasini blokladi. Iltimos, pop-up ruxsatini bering";
    case 'auth/account-exists-with-different-credential':
      return "Ushbu e-pochta manzili bilan boshqa usul orqali ro'yxatdan o'tilgan";
    case 'auth/network-request-failed':
      return "Tarmoq ulanishida xatolik yuz berdi. Internet aloqasini tekshiring";
    case 'auth/unauthorized-domain':
      return "Ushbu domen Firebase konsolida ruxsat berilgan domenlar ro'yxatiga kiritilmagan";
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return "Google orqali kirish sozlanmagan yoki o'chirilgan";
    case 'auth/email-already-in-use':
      return "Bu e-pochta manzili allaqachon ro'yxatdan o'tgan";
    case 'auth/invalid-email':
      return "Noto'g'ri e-pochta manzili kiritildi";
    case 'auth/weak-password':
      return "Parol juda zaif, kamida 8 ta belgi bo'lishi kerak";
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return "E-pochta yoki parol noto'g'ri";
    case 'permission-denied':
      return "Ruxsat etilmadi";
    default:
      return error?.message || "Xatolik yuz berdi, qaytadan urinib ko'ring";
  }
}

/**
 * Server/Service-side equivalent check in Firestore:
 * Verifies that the requesting user's document in the 'users' collection has 'role' == 'admin'.
 * Throws an explicit error if the user is not authenticated or does not have admin permissions.
 */
export async function assertAdminRoleInFirestore(requestingUid?: string): Promise<boolean> {
  const currentUid = requestingUid || auth.currentUser?.uid;
  if (!currentUid) {
    throw new Error("Administrative check failed: User is not authenticated.");
  }

  const userRef = doc(db, 'users', currentUid);
  const snap = await getDoc(userRef);

  if (!snap.exists() || snap.data()?.role !== 'admin') {
    throw new Error("Administrative check failed: Access denied. Only users with 'admin' role can perform administrative actions.");
  }

  return true;
}

/**
 * ADMIN: Fetch all users from Firestore with server-side role verification
 */
export async function getAllUsersFromFirestore() {
  try {
    // Perform server-side equivalent role check
    await assertAdminRoleInFirestore();

    const usersCol = collection(db, 'users');
    const q = query(usersCol, limit(100));
    const snap = await getDocs(q);
    const usersList: any[] = [];
    
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      usersList.push({
        id: docSnap.id,
        uid: docSnap.id,
        displayName: d.fullName || d.displayName || 'Foydalanuvchi',
        username: d.username || 'user',
        email: d.email || '',
        phoneNumber: d.phoneNumber || '',
        avatar: d.avatarUrl || d.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        bio: d.bio || '',
        followersCount: d.followersCount || 0,
        followingCount: d.followingCount || 0,
        postsCount: d.postsCount || 0,
        isVerified: d.isVerified || false,
        role: d.role || 'user',
        provider: d.provider || 'email',
        createdAt: d.createdAt,
        lastLoginAt: d.lastLoginAt,
      });
    });

    return usersList;
  } catch (err) {
    console.error("Failed to fetch users for Admin panel:", err);
    return [];
  }
}

/**
 * ADMIN: Update a user's role in Firestore
 */
export async function updateUserRoleInFirestore(targetUid: string, newRole: 'admin' | 'user') {
  await assertAdminRoleInFirestore();
  const userRef = doc(db, 'users', targetUid);
  await updateDoc(userRef, {
    role: newRole,
    updatedAt: serverTimestamp(),
  });
}

/**
 * ADMIN: Toggle user verification status in Firestore
 */
export async function toggleUserVerificationInFirestore(targetUid: string, isVerified: boolean) {
  await assertAdminRoleInFirestore();
  const userRef = doc(db, 'users', targetUid);
  await updateDoc(userRef, {
    isVerified,
    updatedAt: serverTimestamp(),
  });
}

/**
 * ADMIN: Delete user document by Admin in Firestore
 */
export async function deleteUserByAdminInFirestore(targetUid: string) {
  await assertAdminRoleInFirestore();
  const userRef = doc(db, 'users', targetUid);
  await deleteDoc(userRef);
}

/**
 * ADMIN: Delete post by ID in Firestore
 */
export async function deletePostByAdminInFirestore(postId: string) {
  await assertAdminRoleInFirestore();
  const postRef = doc(db, 'posts', postId);
  await deleteDoc(postRef);
}

/**
 * Send Password Reset Email via Firebase Auth
 */
export async function sendPasswordResetEmailHandler(email: string) {
  if (!email || !email.includes('@')) {
    throw new Error("Iltimos, to'g'ri e-pochta manzilini kiriting");
  }
  await sendPasswordResetEmail(auth, email.trim());
}

/**
 * ADMIN: Promote current user to Admin in Firestore
 */
export async function promoteUserToAdminInFirestore(uid: string) {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    role: 'admin',
    updatedAt: serverTimestamp(),
  });
}

/**
 * FETCH & AGGREGATE TRENDING HASHTAGS FROM FIRESTORE 'posts' COLLECTION
 * Uses Firestore queries and getCountFromServer aggregation queries to calculate popular hashtags across posts.
 */
export async function getTrendingHashtagsFromFirestore() {
  try {
    const postsRef = collection(db, 'posts');
    const postsSnap = await getDocs(query(postsRef, limit(100)));

    const tagCountsMap = new Map<string, number>();

    // Step 1: Scan posts to aggregate hashtag frequencies
    postsSnap.docs.forEach((docSnap) => {
      const data = docSnap.data();
      const tags: string[] = Array.isArray(data.hashtags) ? data.hashtags : [];
      
      const caption = data.caption || '';
      const captionMatches = caption.match(/#[\w\u0400-\u04FF_]+/g) || [];
      const combined = Array.from(new Set([...tags, ...captionMatches]));

      combined.forEach((rawTag) => {
        let cleanTag = rawTag.trim();
        if (!cleanTag.startsWith('#')) {
          cleanTag = '#' + cleanTag;
        }
        if (cleanTag.length > 1) {
          tagCountsMap.set(cleanTag, (tagCountsMap.get(cleanTag) || 0) + 1);
        }
      });
    });

    // Step 2: Extract sorted unique tags
    const sortedTags = Array.from(tagCountsMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([tag]) => tag);

    const defaultSampleTags = ['#HabibfayzSocial', '#ToshkentCity', '#UzbekistanStartups', '#SamarkandTravel', '#UzbekStyle'];
    const candidates = Array.from(new Set([...sortedTags, ...defaultSampleTags])).slice(0, 8);

    const aggregatedResults = [];

    for (const tag of candidates) {
      let count = tagCountsMap.get(tag) || 0;

      // Execute Firestore Count Aggregation Query for posts containing this hashtag
      try {
        const countQuery = query(postsRef, where('hashtags', 'array-contains', tag));
        const countSnap = await getCountFromServer(countQuery);
        const serverCount = countSnap.data().count;
        if (serverCount > 0) {
          count = Math.max(count, serverCount);
        }
      } catch (err) {
        // Fallback count if query/index not present
      }

      let formattedCount = count + ' ta post';
      if (count >= 1000) {
        formattedCount = (count / 1000).toFixed(1) + 'K post';
      }

      let categoryUz = 'Trending';
      let categoryRu = 'Тренды';
      let categoryEn = 'Trending';

      const lowerTag = tag.toLowerCase();
      if (lowerTag.includes('tech') || lowerTag.includes('social') || lowerTag.includes('it') || lowerTag.includes('code')) {
        categoryUz = 'Texnologiya & IT';
        categoryRu = 'Технологии & IT';
        categoryEn = 'Tech & IT';
      } else if (lowerTag.includes('city') || lowerTag.includes('tashkent') || lowerTag.includes('toshkent')) {
        categoryUz = 'Shahar & Hayot';
        categoryRu = 'Город и жизнь';
        categoryEn = 'City & Life';
      } else if (lowerTag.includes('travel') || lowerTag.includes('samarkand') || lowerTag.includes('bukhara')) {
        categoryUz = 'Sayohat & Turizm';
        categoryRu = 'Путешествия';
        categoryEn = 'Travel & Tourism';
      } else if (lowerTag.includes('food') || lowerTag.includes('osh') || lowerTag.includes('plov') || lowerTag.includes('cuisine')) {
        categoryUz = 'Pazandachilik';
        categoryRu = 'Кулинария';
        categoryEn = 'Food & Cuisine';
      } else if (lowerTag.includes('art') || lowerTag.includes('design') || lowerTag.includes('style')) {
        categoryUz = 'San\'at va Dizayn';
        categoryRu = 'Искусство и дизайн';
        categoryEn = 'Art & Design';
      }

      aggregatedResults.push({
        tag,
        postsCount: formattedCount,
        categoryUz,
        categoryRu,
        categoryEn,
      });
    }

    return aggregatedResults;
  } catch (err) {
    console.error("Error in getTrendingHashtagsFromFirestore:", err);
    return [
      { tag: '#HabibfayzSocial', postsCount: '12.4K post', categoryUz: 'Texnologiya & IT', categoryRu: 'Технологии', categoryEn: 'Technology' },
      { tag: '#ToshkentCity', postsCount: '48.2K post', categoryUz: 'Shahar & Hayot', categoryRu: 'Город и жизнь', categoryEn: 'City Life' },
      { tag: '#UzbekistanStartups', postsCount: '9.1K post', categoryUz: 'Biznes va IT', categoryRu: 'Бизнес и IT', categoryEn: 'Business & IT' },
      { tag: '#SamarkandTravel', postsCount: '23.8K post', categoryUz: 'Sayohat', categoryRu: 'Путешествия', categoryEn: 'Travel' },
    ];
  }
}

export interface FirestoreUserSearchResult {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio?: string;
  isVerified?: boolean;
  followersCount?: number;
  followingCount?: number;
  role?: string;
}

/**
 * Dedicated User Search querying Firestore 'users' collection by username or full name (displayName)
 */
export async function searchUsersInFirestore(searchQuery: string): Promise<FirestoreUserSearchResult[]> {
  const cleanQuery = searchQuery.trim().toLowerCase();
  if (!cleanQuery) return [];

  try {
    const usersCol = collection(db, 'users');
    const snap = await getDocs(query(usersCol, limit(50)));
    
    const results: FirestoreUserSearchResult[] = [];
    snap.docs.forEach((docSnap) => {
      const data = docSnap.data();
      const username = (data.username || '').toLowerCase();
      const displayName = (data.displayName || '').toLowerCase();
      
      // Query match by username or full name (displayName)
      if (username.includes(cleanQuery) || displayName.includes(cleanQuery)) {
        results.push({
          id: docSnap.id,
          username: data.username || docSnap.id,
          displayName: data.displayName || data.username || 'Foydalanuvchi',
          avatar: data.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${docSnap.id}`,
          bio: data.bio || '',
          isVerified: Boolean(data.isVerified),
          followersCount: data.followersCount || 0,
          followingCount: data.followingCount || 0,
          role: data.role || 'user',
        });
      }
    });

    return results;
  } catch (err) {
    console.error("Error searching users in Firestore:", err);
    return [];
  }
}



