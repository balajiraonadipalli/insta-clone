import { auth, db } from '@/config/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { addDoc, arrayRemove, arrayUnion, collection, doc, getDoc, onSnapshot, orderBy, query, Timestamp, updateDoc } from 'firebase/firestore';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

export interface Post {
  id: string;
  userId: string;
  username: string;
  userImage: string;
  image: string;
  caption: string;
  likes: string[];
  likesCount: number;
  comments: any[];
  createdAt: any;
}

export interface User {
  id: string;
  email?: string;
  username: string;
  userImage: string;
  bio: string;
}

interface AppContextType {
  posts: Post[];
  currentUser: User | null;
  user: any; // Firebase auth user
  isAuthenticated: boolean;
  authLoading: boolean;
  addPost: (image: string, caption: string) => Promise<void>;
  toggleLike: (postId: string) => Promise<void>;
  setAuthUser: (userData: User) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(true);

  // Load cached user first for faster initial render
  useEffect(() => {
    const loadCachedUser = async () => {
      try {
        const cachedUser = await AsyncStorage.getItem('currentUser');
        if (cachedUser) {
          const userData = JSON.parse(cachedUser);
          setCurrentUser(userData);
          setIsAuthenticated(true); // Assume authenticated if cached user exists
          setAuthLoading(false); // Show UI faster with cached data
        }
      } catch (error) {
        console.error('Error loading cached user:', error);
      }
    };
    loadCachedUser();
  }, []);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setIsAuthenticated(true);
        
        // Create user object from Firebase Auth data first (always available)
        const defaultUserObj: User = {
          id: firebaseUser.uid,
          email: firebaseUser.email || '',
          username: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'user',
          userImage: firebaseUser.photoURL || 'https://i.pravatar.cc/150?img=1',
          bio: 'Welcome to my profile! 📸'
        };

        // Set user immediately from Auth data (non-blocking)
        setCurrentUser(defaultUserObj);
        setAuthLoading(false);

        // Try to load user data from Firestore in background (non-blocking)
        // This will update the user data if Firestore is available
        getDoc(doc(db, 'users', firebaseUser.uid))
          .then((userDoc) => {
            if (userDoc.exists()) {
              const userData = userDoc.data();
              const userObj: User = {
                id: firebaseUser.uid,
                email: firebaseUser.email || '',
                username: userData.username || firebaseUser.displayName || 'user',
                userImage: userData.userImage || firebaseUser.photoURL || 'https://i.pravatar.cc/150?img=1',
                bio: userData.bio || 'Welcome to my profile! 📸'
              };
              setCurrentUser(userObj);
              AsyncStorage.setItem('currentUser', JSON.stringify(userObj));
            } else {
              // User doesn't exist in Firestore, use default and save it
              AsyncStorage.setItem('currentUser', JSON.stringify(defaultUserObj));
            }
          })
          .catch((error: any) => {
            // Silently handle offline/errors - we already have user data from Auth
            if (error.code !== 'unavailable' && !error.message?.includes('offline')) {
              console.log('Firestore user data fetch failed (non-critical):', error.message);
            }
            // Save default user data to cache
            AsyncStorage.setItem('currentUser', JSON.stringify(defaultUserObj));
          });
      } else {
        setUser(null);
        setIsAuthenticated(false);
        setCurrentUser(null);
        await AsyncStorage.removeItem('currentUser');
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const setAuthUser = async (userData: User) => {
    setCurrentUser(userData);
    await AsyncStorage.setItem('currentUser', JSON.stringify(userData));
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setUser(null);
      setIsAuthenticated(false);
      await AsyncStorage.removeItem('currentUser');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  // Listen to posts from Firestore with limit for better performance
  useEffect(() => {
    try {
      const postsRef = collection(db, 'posts');
      const q = query(postsRef, orderBy('createdAt', 'desc'));

      // Set loading to false immediately to show UI faster
      // Posts will update when they arrive
      setLoading(false);

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const postsData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            likes: doc.data().likes || [],
            likesCount: doc.data().likesCount || 0,
            comments: doc.data().comments || [],
          })) as Post[];
          setPosts(postsData);
        },
        (error) => {
          console.error('Error fetching posts:', error);
          // Handle offline errors gracefully
          if (error.code === 'unavailable' || error.message?.includes('offline')) {
            console.log('Firestore is offline. App will work with cached data.');
            // Keep existing posts if available
          }
        }
      );

      return () => unsubscribe();
    } catch (error) {
      console.error('Firebase not configured:', error);
      setLoading(false);
    }
  }, []);

  const addPost = async (image: string, caption: string) => {
    if (!currentUser) {
      throw new Error('User not authenticated');
    }
    try {
      const newPost = {
        userId: currentUser.id,
        username: currentUser.username,
        userImage: currentUser.userImage,
        image,
        caption,
        likes: [],
        likesCount: 0,
        comments: [],
        createdAt: Timestamp.now()
      };

      await addDoc(collection(db, 'posts'), newPost);
    } catch (error) {
      console.error('Error adding post:', error);
      throw error;
    }
  };

  const toggleLike = async (postId: string) => {
    if (!currentUser) return;
    try {
      const post = posts.find(p => p.id === postId);
      if (!post) return;

      const postRef = doc(db, 'posts', postId);
      const isLiked = post.likes.includes(currentUser.id);

      if (isLiked) {
        await updateDoc(postRef, {
          likes: arrayRemove(currentUser.id),
          likesCount: post.likesCount - 1
        });
      } else {
        await updateDoc(postRef, {
          likes: arrayUnion(currentUser.id),
          likesCount: post.likesCount + 1
        });
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  return (
    <AppContext.Provider value={{ 
      posts, 
      currentUser, 
      user,
      isAuthenticated,
      authLoading,
      addPost, 
      toggleLike, 
      setAuthUser,
      logout,
      loading 
    }}>
      {children}
    </AppContext.Provider>
  );
};

