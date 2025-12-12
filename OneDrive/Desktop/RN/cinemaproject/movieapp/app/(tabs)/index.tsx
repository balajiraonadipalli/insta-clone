import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Animated,
  ActivityIndicator,
  RefreshControl,
  Share,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppContext } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import CommentModal from '@/components/CommentModal';

const { width } = Dimensions.get('window');

// Static posts data
const staticPosts = [
  {
    id: 'static-1',
    userId: 'user-1',
    username: 'johndoe',
    userImage: 'https://i.pravatar.cc/150?img=2',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop',
    caption: 'Beautiful sunset at the beach! 🌅 #sunset #beach #nature',
    likes: ['user-2', 'user-3'],
    likesCount: 245,
    comments: [],
    createdAt: { toDate: () => new Date(Date.now() - 2 * 60 * 60 * 1000) }, // 2 hours ago
  },
  {
    id: 'static-2',
    userId: 'user-2',
    username: 'janedoe',
    userImage: 'https://i.pravatar.cc/150?img=3',
    image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&h=800&fit=crop',
    caption: 'Coffee and coding ☕️💻 Perfect way to start the day!',
    likes: ['user-1', 'user-4', 'user-5'],
    likesCount: 189,
    comments: [],
    createdAt: { toDate: () => new Date(Date.now() - 5 * 60 * 60 * 1000) }, // 5 hours ago
  },
  {
    id: 'static-3',
    userId: 'user-3',
    username: 'alex',
    userImage: 'https://i.pravatar.cc/150?img=4',
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=800&fit=crop',
    caption: 'Exploring the forest trails 🌲 #adventure #nature #hiking',
    likes: ['user-1', 'user-2', 'user-6'],
    likesCount: 312,
    comments: [],
    createdAt: { toDate: () => new Date(Date.now() - 8 * 60 * 60 * 1000) }, // 8 hours ago
  },
  {
    id: 'static-4',
    userId: 'user-4',
    username: 'sarah',
    userImage: 'https://i.pravatar.cc/150?img=5',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&h=800&fit=crop',
    caption: 'Morning coffee vibes ☕️✨',
    likes: ['user-1', 'user-3', 'user-5', 'user-7'],
    likesCount: 421,
    comments: [],
    createdAt: { toDate: () => new Date(Date.now() - 12 * 60 * 60 * 1000) }, // 12 hours ago
  },
  {
    id: 'static-5',
    userId: 'user-5',
    username: 'mike',
    userImage: 'https://i.pravatar.cc/150?img=6',
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=800&fit=crop',
    caption: 'City lights never looked better 🌃 #city #night #photography',
    likes: ['user-2', 'user-4', 'user-6'],
    likesCount: 567,
    comments: [],
    createdAt: { toDate: () => new Date(Date.now() - 18 * 60 * 60 * 1000) }, // 18 hours ago
  },
  {
    id: 'static-6',
    userId: 'user-6',
    username: 'emma',
    userImage: 'https://i.pravatar.cc/150?img=7',
    image: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&h=800&fit=crop',
    caption: 'Weekend vibes 🎉 #weekend #fun #friends',
    likes: ['user-1', 'user-3', 'user-5', 'user-7'],
    likesCount: 298,
    comments: [],
    createdAt: { toDate: () => new Date(Date.now() - 24 * 60 * 60 * 1000) }, // 1 day ago
  },
];

export default function HomeFeed() {
  const { posts, currentUser, toggleLike, loading } = useAppContext();
  const { colors } = useTheme();
  const animationsRef = useRef<{ [key: string]: Animated.Value }>({});
  const fadeAnimRef = useRef<{ [key: string]: Animated.Value }>({});
  const [commentModalVisible, setCommentModalVisible] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [doubleTapLike, setDoubleTapLike] = useState<string | null>(null);
  const doubleTapTimer = useRef<NodeJS.Timeout | null>(null);
  const headerScrollY = useRef(new Animated.Value(0)).current;
  const [staticPostsLikes, setStaticPostsLikes] = useState<{ [key: string]: { likes: string[], likesCount: number } }>({});

  // Merge static posts with Firebase posts
  const allPosts = useMemo(() => {
    // Combine static posts with Firebase posts, avoiding duplicates
    const firebasePostIds = new Set(posts.map(p => p.id));
    const uniqueStaticPosts = staticPosts.map(post => {
      const likeData = staticPostsLikes[post.id];
      return {
        ...post,
        likes: likeData?.likes || post.likes,
        likesCount: likeData?.likesCount ?? post.likesCount,
      };
    }).filter(p => !firebasePostIds.has(p.id));
    
    return [...posts, ...uniqueStaticPosts].sort((a, b) => {
      const dateA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
      const dateB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
      return dateB - dateA; // Sort by newest first
    });
  }, [posts, staticPostsLikes]);

  // Animate posts on mount with smoother stagger effect
  useEffect(() => {
    allPosts.forEach((post, index) => {
      if (!fadeAnimRef.current[post.id]) {
        fadeAnimRef.current[post.id] = new Animated.Value(0);
        // Smoother spring animation with better parameters
        Animated.spring(fadeAnimRef.current[post.id], {
          toValue: 1,
          tension: 65, // Increased for snappier feel
          friction: 8, // Better damping
          delay: index * 60, // Faster stagger
          useNativeDriver: true,
        }).start();
      }
    });
  }, [allPosts]);

  const handleLike = async (postId: string) => {
    if (!currentUser) return;
    
    // Haptic feedback for better feel
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    // Enhanced like animation with heart burst
    if (!animationsRef.current[postId]) {
      animationsRef.current[postId] = new Animated.Value(1);
    }

    // Show heart animation on double tap
    setDoubleTapLike(postId);
    setTimeout(() => setDoubleTapLike(null), 800);

    // Smoother spring animation for like button
    Animated.sequence([
      Animated.spring(animationsRef.current[postId], {
        toValue: 1.4,
        tension: 300,
        friction: 4,
        useNativeDriver: true,
      }),
      Animated.spring(animationsRef.current[postId], {
        toValue: 1,
        tension: 300,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();

    // Handle static posts locally
    if (postId.startsWith('static-')) {
      const post = allPosts.find(p => p.id === postId);
      if (post) {
        const isLiked = post.likes.includes(currentUser.id);
        const newLikes = isLiked
          ? post.likes.filter(id => id !== currentUser.id)
          : [...post.likes, currentUser.id];
        const newLikesCount = isLiked ? post.likesCount - 1 : post.likesCount + 1;
        
        setStaticPostsLikes(prev => ({
          ...prev,
          [postId]: {
            likes: newLikes,
            likesCount: newLikesCount,
          },
        }));
      }
    } else {
      // Handle Firebase posts
      await toggleLike(postId);
    }
  };

  const handleDoubleTap = useCallback((postId: string) => {
    if (doubleTapTimer.current) {
      clearTimeout(doubleTapTimer.current);
      // Haptic feedback for double tap
      if (Platform.OS === 'ios') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      handleLike(postId);
      doubleTapTimer.current = null;
    } else {
      doubleTapTimer.current = setTimeout(() => {
        doubleTapTimer.current = null;
      }, 300);
    }
  }, [currentUser]);

  const handleShare = async (post: any) => {
    try {
      const shareContent = {
        message: `${post.username}: ${post.caption}\n\nCheck out this post on Instagram Clone!`,
        url: post.image, // Share the image URL
        title: `Post by ${post.username}`,
      };

      const result = await Share.share(shareContent);
      
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Shared with activity type of result.activityType
          console.log('Shared with activity type:', result.activityType);
        } else {
          // Shared
          console.log('Post shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        // Dismissed
        console.log('Share dismissed');
      }
    } catch (error: any) {
      console.error('Error sharing post:', error);
      Alert.alert(
        'Share Error',
        'Unable to share this post. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  };

  // Story bar data with animations
  const stories = useMemo(() => [
    { id: '1', username: 'Your Story', image: currentUser?.userImage || 'https://i.pravatar.cc/150?img=1', isOwn: true },
    { id: '2', username: 'johndoe', image: 'https://i.pravatar.cc/150?img=2' },
    { id: '3', username: 'janedoe', image: 'https://i.pravatar.cc/150?img=3' },
    { id: '4', username: 'alex', image: 'https://i.pravatar.cc/150?img=4' },
    { id: '5', username: 'sarah', image: 'https://i.pravatar.cc/150?img=5' },
    { id: '6', username: 'mike', image: 'https://i.pravatar.cc/150?img=6' },
    { id: '7', username: 'emma', image: 'https://i.pravatar.cc/150?img=7' },
  ], [currentUser?.userImage]);

  if (!currentUser) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Enhanced Header with gradient shadow */}
      <Animated.View 
        className="flex-row items-center justify-between px-4 py-3"
        style={{
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        <Text 
          className="text-3xl font-bold" 
          style={{ 
            fontFamily: 'serif',
            letterSpacing: -0.5,
            color: colors.text,
          }}
        >
          Instagram
        </Text>
        <View className="flex-row items-center" style={{ gap: 20 }}>
          <TouchableOpacity 
            activeOpacity={0.6}
            className="relative"
          >
            <Ionicons name="heart-outline" size={26} color={colors.text} />
            <View 
              className="absolute -top-0.5 -right-0.5 bg-red-500 rounded-full"
              style={{ width: 8, height: 8 }}
            />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.6}>
            <Ionicons name="chatbubble-outline" size={26} color={colors.text} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={colors.text}
            colors={[colors.primary]}
          />
        }
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: headerScrollY } } }],
          { 
            useNativeDriver: false,
          }
        )}
        scrollEventThrottle={8}
        bounces={true}
        decelerationRate="normal"
      >
        {/* Enhanced Stories Bar with gradient border */}
        <View 
          className="border-b pb-4 pt-3"
          style={{
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            borderBottomWidth: 1,
            shadowColor: colors.shadow,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.03,
            shadowRadius: 2,
            elevation: 1,
          }}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8 }}
          >
            {stories.map((story, index) => {
              const storyAnim = useMemo(() => {
                const anim = new Animated.Value(0);
                Animated.spring(anim, {
                  toValue: 1,
                  tension: 50,
                  friction: 6,
                  delay: index * 60,
                  useNativeDriver: true,
                }).start();
                return anim;
              }, [index]);

              return (
                <Animated.View
                  key={story.id}
                  style={{
                    opacity: storyAnim,
                    transform: [{
                      scale: storyAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.7, 1],
                      }),
                    }],
                  }}
                  className="items-center mr-4"
                >
                  <TouchableOpacity 
                    activeOpacity={0.8}
                    style={{
                      shadowColor: story.isOwn ? '#000' : '#ff3040',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 4,
                      elevation: 3,
                    }}
                  >
                    <View 
                      className={`rounded-full p-0.5 ${
                        story.isOwn 
                          ? 'border-2 border-gray-300' 
                          : 'border-2 border-pink-500'
                      }`}
                      style={{
                        background: story.isOwn 
                          ? 'transparent' 
                          : 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                      }}
                    >
                      <Image
                        source={{ uri: story.image }}
                        className="rounded-full bg-gray-200"
                        style={{ width: 72, height: 72 }}
                      />
                    </View>
                    {story.isOwn && (
                      <View 
                        className="absolute bottom-0 right-0 bg-blue-500 rounded-full border-2 border-white"
                        style={{
                          width: 24,
                          height: 24,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                      >
                        <Ionicons name="add" size={14} color="#fff" />
                      </View>
                    )}
                  </TouchableOpacity>
                  <Text 
                    style={{ 
                      color: colors.text,
                      fontSize: 12,
                      marginTop: 6,
                      fontWeight: '500',
                      maxWidth: 70,
                      textAlign: 'center',
                    }}
                    numberOfLines={1}
                  >
                    {story.username}
                  </Text>
                </Animated.View>
              );
            })}
          </ScrollView>
        </View>

        {/* Enhanced Posts */}
        {allPosts.length === 0 ? (
          <View className="flex-1 items-center justify-center py-32">
            <Animated.View
              style={{
                opacity: fadeAnimRef.current['empty'] || 1,
              }}
            >
              <Ionicons name="images-outline" size={80} color={colors.border} />
              <Text style={{ color: colors.textSecondary, marginTop: 24, fontSize: 20, fontWeight: '600' }}>No posts yet</Text>
              <Text style={{ color: colors.textSecondary, marginTop: 8, fontSize: 16 }}>Start by adding a post!</Text>
            </Animated.View>
          </View>
        ) : (
          allPosts.map((post) => {
            const isLiked = currentUser ? post.likes.includes(currentUser.id) : false;
            if (!animationsRef.current[post.id]) {
              animationsRef.current[post.id] = new Animated.Value(1);
            }
            const scaleAnim = animationsRef.current[post.id];
            const fadeAnim = fadeAnimRef.current[post.id] || new Animated.Value(1);
            
            return (
              <PostCard
                key={post.id}
                post={post}
                isLiked={isLiked}
                scaleAnim={scaleAnim}
                fadeAnim={fadeAnim}
                handleLike={handleLike}
                handleDoubleTap={handleDoubleTap}
                doubleTapLike={doubleTapLike}
                setSelectedPostId={setSelectedPostId}
                setCommentModalVisible={setCommentModalVisible}
                colors={colors}
                handleShare={handleShare}
              />
            );
          })
        )}
      </ScrollView>

      {/* Comment Modal */}
      <CommentModal
        visible={commentModalVisible}
        onClose={() => {
          setCommentModalVisible(false);
          setSelectedPostId(null);
        }}
        postId={selectedPostId || ''}
        comments={[]}
      />
    </SafeAreaView>
  );
}

// Enhanced Post Card Component
function PostCard({ 
  post, 
  isLiked, 
  scaleAnim, 
  fadeAnim, 
  handleLike,
  handleDoubleTap,
  doubleTapLike,
  setSelectedPostId,
  setCommentModalVisible,
  colors,
  handleShare
}: any) {
  const [imageLoading, setImageLoading] = useState(true);
  const heartScale = useRef(new Animated.Value(0)).current;
  const shareScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (doubleTapLike === post.id) {
      heartScale.setValue(0);
      Animated.sequence([
        Animated.spring(heartScale, {
          toValue: 1.2,
          tension: 100,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.spring(heartScale, {
          toValue: 0,
          tension: 100,
          friction: 3,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [doubleTapLike, post.id]);

  const imageOpacity = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    if (!imageLoading) {
      Animated.timing(imageOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [imageLoading]);

  return (
    <Animated.View
      style={{
        marginBottom: 4,
        backgroundColor: colors.card,
        opacity: fadeAnim,
        transform: [{
          translateY: fadeAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [20, 0],
          }),
        }, {
          scale: fadeAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [0.95, 1],
          }),
        }],
      }}
    >
      {/* Enhanced Post Header */}
      <View 
        className="flex-row items-center justify-between px-4 py-3"
        style={{
          borderBottomWidth: 0.5,
          borderBottomColor: colors.border,
        }}
      >
        <View className="flex-row items-center flex-1">
          <View
            style={{
              shadowColor: colors.shadow,
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.1,
              shadowRadius: 2,
              elevation: 2,
            }}
          >
            <Image
              source={{ uri: post.userImage }}
              style={{ 
                width: 42, 
                height: 42,
                borderRadius: 21,
                marginRight: 12,
                backgroundColor: colors.surface,
                borderWidth: 2, 
                borderColor: colors.card,
              }}
            />
          </View>
          <View className="flex-1">
            <Text style={{ fontWeight: '600', fontSize: 16, color: colors.text }}>{post.username}</Text>
            <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
              {post.createdAt?.toDate ? 
                (() => {
                  const date = new Date(post.createdAt.toDate());
                  const now = new Date();
                  const diff = now.getTime() - date.getTime();
                  const minutes = Math.floor(diff / 60000);
                  const hours = Math.floor(diff / 3600000);
                  const days = Math.floor(diff / 86400000);
                  
                  if (minutes < 1) return 'Just now';
                  if (minutes < 60) return `${minutes}m`;
                  if (hours < 24) return `${hours}h`;
                  if (days < 7) return `${days}d`;
                  return date.toLocaleDateString();
                })() : 
                'Just now'}
            </Text>
          </View>
        </View>
        <TouchableOpacity className="p-2" activeOpacity={0.6}>
          <Ionicons name="ellipsis-horizontal" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Enhanced Post Image with Double Tap */}
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => handleDoubleTap(post.id)}
      >
        <View style={{ position: 'relative', backgroundColor: colors.surface }}>
          {imageLoading && (
            <View 
              style={{ 
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: colors.surface,
                width, 
                height: width 
              }}
            >
              <ActivityIndicator size="large" color={colors.textSecondary} />
            </View>
          )}
          <Animated.Image
            source={{ uri: post.image }}
            style={{ 
              width, 
              height: width,
              opacity: imageOpacity,
            }}
            resizeMode="cover"
            onLoad={() => setImageLoading(false)}
          />
          {/* Enhanced Double Tap Heart Animation */}
          {doubleTapLike === post.id && (
            <Animated.View
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                marginLeft: -60,
                marginTop: -60,
                transform: [{ scale: heartScale }],
              }}
            >
              <Ionicons 
                name="heart" 
                size={120} 
                color="#fff" 
                style={{
                  textShadowColor: 'rgba(0, 0, 0, 0.4)',
                  textShadowOffset: { width: 0, height: 2 },
                  textShadowRadius: 8,
                }} 
              />
            </Animated.View>
          )}
        </View>
      </TouchableOpacity>

      {/* Enhanced Post Actions */}
      <View className="px-4 py-3">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center" style={{ gap: 18 }}>
                <TouchableOpacity 
                  onPress={() => {
                    if (Platform.OS === 'ios') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    handleLike(post.id);
                  }}
                  activeOpacity={0.7}
                >
                  <Animated.View 
                    style={{ 
                      transform: [{ scale: scaleAnim }],
                    }}
                  >
                    <Ionicons
                      name={isLiked ? 'heart' : 'heart-outline'}
                      size={28}
                      color={isLiked ? '#ff3040' : colors.text}
                    />
                  </Animated.View>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (Platform.OS === 'ios') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    setSelectedPostId(post.id);
                    setCommentModalVisible(true);
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="chatbubble-outline" size={26} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity 
                  activeOpacity={0.7}
                  onPress={() => {
                    if (Platform.OS === 'ios') {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    // Smoother share button animation
                    Animated.sequence([
                      Animated.spring(shareScale, {
                        toValue: 1.2,
                        tension: 400,
                        friction: 4,
                        useNativeDriver: true,
                      }),
                      Animated.spring(shareScale, {
                        toValue: 1,
                        tension: 400,
                        friction: 5,
                        useNativeDriver: true,
                      }),
                    ]).start();
                    handleShare(post);
                  }}
                >
              <Animated.View style={{ transform: [{ scale: shareScale }] }}>
                <Ionicons name="paper-plane-outline" size={26} color={colors.text} />
              </Animated.View>
            </TouchableOpacity>
          </View>
          <TouchableOpacity activeOpacity={0.6}>
            <Ionicons name="bookmark-outline" size={26} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Enhanced Likes Count */}
        {post.likesCount > 0 && (
          <Text style={{ fontWeight: 'bold', marginBottom: 8, fontSize: 16, color: colors.text }}>
            {post.likesCount.toLocaleString()} {post.likesCount === 1 ? 'like' : 'likes'}
          </Text>
        )}

        {/* Enhanced Caption */}
        <View style={{ marginBottom: 8 }}>
          <Text style={{ fontSize: 16, lineHeight: 22, color: colors.text }}>
            <Text style={{ fontWeight: 'bold', marginRight: 8 }}>{post.username}</Text>
            <Text>{post.caption}</Text>
          </Text>
        </View>

        {/* Enhanced Comments */}
        <TouchableOpacity 
          style={{ marginBottom: 8 }}
          onPress={() => {
            setSelectedPostId(post.id);
            setCommentModalVisible(true);
          }}
          activeOpacity={0.6}
        >
          <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
            View all comments
          </Text>
        </TouchableOpacity>

        {/* Enhanced Time */}
        <Text style={{ color: colors.textSecondary, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>
          {post.createdAt?.toDate ? 
            (() => {
              const date = new Date(post.createdAt.toDate());
              const now = new Date();
              const diff = now.getTime() - date.getTime();
              const minutes = Math.floor(diff / 60000);
              const hours = Math.floor(diff / 3600000);
              const days = Math.floor(diff / 86400000);
              
              if (minutes < 1) return 'Just now';
              if (minutes < 60) return `${minutes} minutes ago`;
              if (hours < 24) return `${hours} hours ago`;
              if (days < 7) return `${days} days ago`;
              return date.toLocaleDateString();
            })() : 
            'Just now'}
        </Text>
      </View>
    </Animated.View>
  );
}
