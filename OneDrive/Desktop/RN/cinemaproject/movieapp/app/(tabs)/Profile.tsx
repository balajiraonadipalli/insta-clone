import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
  Animated,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppContext } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';

const { width } = Dimensions.get('window');
const POST_SIZE = (width - 4) / 3;

export default function Profile() {
  const { currentUser, posts, loading, logout } = useAppContext();
  const { theme, colors, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const router = useRouter();
  const userPosts = posts.filter(post => post.userId === currentUser?.id);

  const [activeTab, setActiveTab] = useState<'posts' | 'saved'>('posts');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const profileImageScale = useRef(new Animated.Value(0.8)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const gridAnimRef = useRef<{ [key: string]: Animated.Value }>({});

  // Animate profile on mount
  useEffect(() => {
    Animated.parallel([
      Animated.spring(fadeAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.spring(profileImageScale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        delay: 100,
        useNativeDriver: true,
      }),
      Animated.timing(statsAnim, {
        toValue: 1,
        duration: 600,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Animate grid items
  useEffect(() => {
    userPosts.forEach((post, index) => {
      if (!gridAnimRef.current[post.id]) {
        gridAnimRef.current[post.id] = new Animated.Value(0);
        Animated.spring(gridAnimRef.current[post.id], {
          toValue: 1,
          tension: 50,
          friction: 7,
          delay: index * 50,
          useNativeDriver: true,
        }).start();
      }
    });
  }, [userPosts, activeTab]);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/login');
          }
        }
      ]
    );
  };

  const handleTabChange = (tab: 'posts' | 'saved') => {
    setActiveTab(tab);
    // Reset grid animations on tab change
    Object.keys(gridAnimRef.current).forEach(key => {
      gridAnimRef.current[key].setValue(0);
    });
  };

  if (loading || !currentUser) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Enhanced Header */}
      <Animated.View 
        className="flex-row items-center justify-between px-4 py-3"
        style={{
          opacity: fadeAnim,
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
        <View className="flex-row items-center">
          <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.text }}>{currentUser.username}</Text>
          <TouchableOpacity className="ml-2" activeOpacity={0.6}>
            <Ionicons name="chevron-down" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
        <View className="flex-row items-center" style={{ gap: 20 }}>
          <TouchableOpacity activeOpacity={0.6}>
            <Ionicons name="add-circle-outline" size={28} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.6}>
            <Ionicons name="menu" size={28} color={colors.text} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Enhanced Profile Info */}
        <Animated.View 
          className="px-4 py-6"
          style={{ opacity: fadeAnim }}
        >
          <View className="flex-row items-center justify-between mb-6">
            {/* Enhanced Profile Image */}
            <Animated.View
              style={{
                transform: [{ scale: profileImageScale }],
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 8,
                elevation: 5,
              }}
            >
              <View 
                style={{
                  borderWidth: 2,
                  borderColor: colors.primary,
                  borderRadius: 50,
                  padding: 2,
                }}
              >
                <Image
                  source={{ uri: currentUser.userImage }}
                  style={{ 
                    width: 100, 
                    height: 100,
                    borderRadius: 50,
                    backgroundColor: colors.surface,
                  }}
                />
              </View>
            </Animated.View>

            {/* Enhanced Stats with Animation */}
            <Animated.View 
              className="flex-row items-center"
              style={{ 
                opacity: statsAnim,
                gap: 32,
              }}
            >
              <View className="items-center">
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.text }}>{userPosts.length}</Text>
                <Text style={{ fontSize: 14, color: colors.textSecondary, marginTop: 4 }}>Posts</Text>
              </View>
              <View className="items-center">
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.text }}>0</Text>
                <Text style={{ fontSize: 14, color: colors.textSecondary, marginTop: 4 }}>Followers</Text>
              </View>
              <View className="items-center">
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.text }}>0</Text>
                <Text style={{ fontSize: 14, color: colors.textSecondary, marginTop: 4 }}>Following</Text>
              </View>
            </Animated.View>
          </View>

          {/* Enhanced Username and Bio */}
          <View className="mb-5">
            <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 8, color: colors.text }}>{currentUser.username}</Text>
            <Text style={{ fontSize: 14, color: colors.textSecondary, lineHeight: 20 }}>{currentUser.bio}</Text>
          </View>

          {/* Theme Toggle */}
          <View 
            style={{ 
              flexDirection: 'row', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              backgroundColor: colors.surface,
              padding: 16,
              borderRadius: 12,
              marginBottom: 10,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons 
                name={isDark ? 'moon' : 'sunny'} 
                size={24} 
                color={colors.primary} 
              />
              <View>
                <Text style={{ fontWeight: '600', fontSize: 16, color: colors.text }}>
                  {isDark ? 'Dark Mode' : 'Light Mode'}
                </Text>
                <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                  {isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#e0e0e0', true: colors.primary }}
              thumbColor={isDark ? '#ffffff' : '#ffffff'}
              ios_backgroundColor="#e0e0e0"
            />
          </View>

          {/* Enhanced Buttons */}
          <View style={{ gap: 10 }}>
            <TouchableOpacity 
              onPress={() => router.push('/editprofile')}
              style={{
                backgroundColor: colors.surface,
                paddingVertical: 12,
                borderRadius: 8,
                alignItems: 'center',
                shadowColor: colors.shadow,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
                elevation: 2,
              }}
              activeOpacity={0.7}
            >
              <Text style={{ fontWeight: '600', color: colors.text }}>Edit Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={{
                backgroundColor: colors.surface,
                paddingVertical: 12,
                borderRadius: 8,
                alignItems: 'center',
                shadowColor: colors.shadow,
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
                elevation: 2,
              }}
              activeOpacity={0.7}
            >
              <Text style={{ fontWeight: '600', color: colors.text }}>Share Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={handleLogout}
              className="bg-red-50 py-3 rounded-lg items-center border border-red-200"
              activeOpacity={0.7}
            >
              <Text className="font-semibold text-red-500">Logout</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Enhanced Tabs with Animation */}
        <View 
          className="flex-row"
          style={{
            backgroundColor: colors.card,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            shadowColor: colors.shadow,
            shadowOffset: { width: 0, height: -1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 2,
          }}
        >
          <TouchableOpacity
            onPress={() => handleTabChange('posts')}
            className="flex-1 items-center py-4"
            style={{
              borderBottomWidth: 2,
              borderBottomColor: activeTab === 'posts' ? colors.primary : 'transparent',
            }}
            activeOpacity={0.7}
          >
            <Ionicons
              name="grid"
              size={24}
              color={activeTab === 'posts' ? colors.primary : colors.textSecondary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleTabChange('saved')}
            className="flex-1 items-center py-4"
            style={{
              borderBottomWidth: 2,
              borderBottomColor: activeTab === 'saved' ? colors.primary : 'transparent',
            }}
            activeOpacity={0.7}
          >
            <Ionicons
              name="bookmark-outline"
              size={24}
              color={activeTab === 'saved' ? colors.primary : colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {/* Enhanced Posts Grid */}
        {activeTab === 'posts' ? (
          userPosts.length === 0 ? (
            <Animated.View 
              className="items-center justify-center py-32"
              style={{ opacity: fadeAnim }}
            >
              <Ionicons name="image-outline" size={80} color={colors.border} />
              <Text style={{ color: colors.textSecondary, marginTop: 24, fontSize: 20, fontWeight: '600' }}>No posts yet</Text>
              <Text style={{ color: colors.textSecondary, marginTop: 8, fontSize: 16 }}>Share your first post!</Text>
            </Animated.View>
          ) : (
            <View className="flex-row flex-wrap" style={{ paddingTop: 2 }}>
              {userPosts.map((post, index) => {
                const gridAnim = gridAnimRef.current[post.id] || new Animated.Value(1);
                return (
                  <Animated.View
                    key={post.id}
                    style={{
                      width: POST_SIZE,
                      height: POST_SIZE,
                      marginRight: (index + 1) % 3 === 0 ? 0 : 2,
                      marginBottom: 2,
                      opacity: gridAnim,
                      transform: [{
                        scale: gridAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.8, 1],
                        }),
                      }],
                    }}
                  >
                    <TouchableOpacity
                      activeOpacity={0.9}
                      style={{
                        width: '100%',
                        height: '100%',
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.1,
                        shadowRadius: 2,
                        elevation: 2,
                      }}
                    >
                      <Image
                        source={{ uri: post.image }}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="cover"
                      />
                      {/* Overlay on hover/press */}
                      <View 
                        className="absolute inset-0 bg-black opacity-0"
                        style={{ opacity: 0 }}
                      />
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>
          )
        ) : (
          <Animated.View 
            className="items-center justify-center py-32"
            style={{ opacity: fadeAnim }}
          >
            <Ionicons name="bookmark-outline" size={80} color={colors.border} />
            <Text style={{ color: colors.textSecondary, marginTop: 24, fontSize: 20, fontWeight: '600' }}>No saved posts</Text>
            <Text style={{ color: colors.textSecondary, marginTop: 8, fontSize: 16 }}>Save posts to view them here</Text>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
