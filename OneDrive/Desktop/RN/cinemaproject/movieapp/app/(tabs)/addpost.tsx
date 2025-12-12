import { storage } from '@/config/firebase';
import { useAppContext } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function AddPost() {
  const [image, setImage] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const { addPost, currentUser } = useAppContext();
  const { colors } = useTheme();
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);
  const captionInputRef = useRef<TextInput>(null);
  
  const imageScale = useRef(new Animated.Value(1)).current;
  const captionOpacity = useRef(new Animated.Value(0)).current;
  const uploadProgress = useRef(new Animated.Value(0)).current;
  const emptyStateScale = useRef(new Animated.Value(1)).current; // Start visible

  // Animate image when selected
  useEffect(() => {
    if (image) {
      Animated.parallel([
        Animated.spring(imageScale, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(captionOpacity, {
          toValue: 1,
          duration: 400,
          delay: 150,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      imageScale.setValue(1);
      captionOpacity.setValue(0);
    }
  }, [image]);

  // Animate upload progress
  useEffect(() => {
    if (uploading) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(uploadProgress, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(uploadProgress, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      uploadProgress.setValue(0);
    }
  }, [uploading]);

  if (!currentUser) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need access to your photos to add posts.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      ...(ImagePicker.MediaTypeOptions && { mediaTypes: ImagePicker.MediaTypeOptions.Images }),
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri: string): Promise<string> => {
    try {
      console.log('Starting image upload...');
      
      const blob = await new Promise<Blob>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.onload = function() {
          if (xhr.status === 200) {
            resolve(xhr.response);
          } else {
            reject(new Error(`Failed to load image: HTTP ${xhr.status}`));
          }
        };
        xhr.onerror = function() {
          reject(new Error('Network error: Failed to load image'));
        };
        xhr.ontimeout = function() {
          reject(new Error('Request timeout: Image loading took too long'));
        };
        xhr.responseType = 'blob';
        xhr.timeout = 30000; // 30 second timeout
        xhr.open('GET', uri, true);
        xhr.send(null);
      });

      console.log('Image converted to blob, uploading to Firebase Storage...');
      const filename = `posts/${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
      const storageRef = ref(storage, filename);
      
      await uploadBytes(storageRef, blob);
      console.log('Image uploaded, getting download URL...');
      const downloadURL = await getDownloadURL(storageRef);
      console.log('Image upload successful!');
      return downloadURL;
    } catch (error: any) {
      console.error('Error uploading image:', error);
      console.error('Error details:', {
        code: error.code,
        message: error.message,
        stack: error.stack,
      });
      
      if (error.code === 'storage/unauthorized') {
        throw new Error('Storage permission denied. Please check Firebase Storage rules.');
      } else if (error.code === 'storage/quota-exceeded') {
        throw new Error('Storage quota exceeded. Please check your Firebase plan.');
      } else if (error.code === 'storage/unauthenticated') {
        throw new Error('User is not authenticated. Please log in again.');
      } else if (error.code === 'storage/unknown') {
        throw new Error('Storage error. Please ensure Firebase Storage is enabled and rules are configured.');
      } else if (error.message?.includes('timeout')) {
        throw new Error('Upload timeout. Please check your internet connection and try again.');
      } else if (error.message?.includes('Network')) {
        throw new Error('Network error. Please check your internet connection.');
      }
      throw new Error(`Upload failed: ${error.message || 'Unknown error. Please try again.'}`);
    }
  };

  const handlePost = async () => {
    if (!image) {
      Alert.alert('No Image', 'Please select an image first.');
      return;
    }

    // Caption is now optional - allow empty caption
    const finalCaption = caption.trim() || '';

    console.log('Starting post creation...', { hasImage: !!image, captionLength: finalCaption.length });
    setUploading(true);
    
    try {
      // Upload image to Firebase Storage
      console.log('Step 1: Uploading image...');
      const imageUrl = await uploadImage(image);
      console.log('Step 2: Image uploaded, URL:', imageUrl);
      
      // Add post to Firestore
      console.log('Step 3: Adding post to Firestore...');
      await addPost(imageUrl, finalCaption);
      console.log('Step 4: Post added successfully!');
      
      // Reset form with animation
      Animated.parallel([
        Animated.timing(imageScale, {
          toValue: 0.9,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(captionOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setImage(null);
        setCaption('');
      });
      
      // Show success message and navigate to home
      Alert.alert(
        'Success! 🎉', 
        'Your post has been shared!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Navigate to home tab
              router.replace('/(tabs)');
            }
          }
        ]
      );
    } catch (error: any) {
      console.error('Error posting:', error);
      console.error('Error details:', {
        code: error.code,
        message: error.message,
        name: error.name,
      });
      
      let errorMessage = 'Failed to post. Please try again.';
      
      // Provide more specific error messages
      if (error.message) {
        errorMessage = error.message;
      } else if (error.code === 'storage/unauthorized') {
        errorMessage = 'Storage permission denied. Please check Firebase Storage rules.';
      } else if (error.code === 'permission-denied') {
        errorMessage = 'Permission denied. Please check your Firebase permissions.';
      } else if (error.code === 'unavailable') {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (error.code === 'storage/object-not-found') {
        errorMessage = 'Image not found. Please try selecting the image again.';
      }
      
      Alert.alert(
        'Error', 
        errorMessage,
        [
          { text: 'OK', style: 'default' },
          { 
            text: 'Retry', 
            onPress: () => handlePost(),
            style: 'default'
          }
        ]
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Enhanced Header */}
      <View 
        className="flex-row items-center justify-between px-4 py-3"
        style={{
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3,
        }}
      >
          <TouchableOpacity 
            activeOpacity={0.6}
            onPress={() => {
              if (image || caption) {
                Alert.alert(
                  'Discard Post?',
                  'Are you sure you want to discard this post?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Discard',
                      style: 'destructive',
                      onPress: () => {
                        setImage(null);
                        setCaption('');
                        router.replace('/(tabs)');
                      },
                    },
                  ]
                );
              } else {
                router.replace('/(tabs)');
              }
            }}
          >
            <Ionicons name="close" size={28} color={colors.text} />
          </TouchableOpacity>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: colors.text }}>New Post</Text>
          <TouchableOpacity
            onPress={handlePost}
            disabled={uploading || !image}
            activeOpacity={0.7}
            style={{ 
              opacity: uploading || !image ? 0.5 : 1,
              paddingHorizontal: 8,
              paddingVertical: 4,
            }}
          >
            {uploading ? (
              <View className="flex-row items-center" style={{ gap: 8 }}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 16 }}>Sharing...</Text>
              </View>
            ) : (
              <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 16 }}>Share</Text>
            )}
          </TouchableOpacity>
        </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          ref={scrollViewRef}
          style={{ flex: 1, backgroundColor: colors.background }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={true}
          onContentSizeChange={() => {
            // Scroll to bottom when content size changes (keyboard opens)
            if (captionInputRef.current) {
              setTimeout(() => {
                scrollViewRef.current?.scrollToEnd({ animated: true });
              }, 100);
            }
          }}
        >
          {/* Enhanced Image Preview */}
          <View
            style={{
              backgroundColor: colors.surface,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {image ? (
              <>
                <Animated.Image
                  source={{ uri: image }}
                  style={{ 
                    width: '100%', 
                    height: width,
                    transform: [{ scale: imageScale }],
                  }}
                  resizeMode="cover"
                />
                {/* Upload Progress Overlay */}
                {uploading && (
                  <Animated.View
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: 'rgba(0, 0, 0, 0.6)',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: uploadProgress.interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: [0.4, 0.6, 0.4],
                      }),
                    }}
                  >
                    <ActivityIndicator size="large" color="#ffffff" />
                    <Text style={{ color: '#ffffff', marginTop: 16, fontWeight: '600', fontSize: 16 }}>Uploading...</Text>
                  </Animated.View>
                )}
              </>
            ) : (
              <TouchableOpacity
                onPress={pickImage}
                activeOpacity={0.9}
                style={{ 
                  minHeight: width,
                  width: '100%',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 32,
                }}
              >
                <View
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <View
                    style={{
                      backgroundColor: colors.primary,
                      borderRadius: 60,
                      padding: 24,
                      marginBottom: 24,
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.3,
                      shadowRadius: 8,
                      elevation: 8,
                    }}
                  >
                    <Ionicons name="images-outline" size={80} color="#ffffff" />
                  </View>
                  <Text style={{ 
                    color: colors.text, 
                    fontSize: 24, 
                    fontWeight: 'bold', 
                    marginBottom: 8,
                    textAlign: 'center',
                  }}>
                    Select a Photo
                  </Text>
                  <Text style={{ 
                    color: colors.textSecondary, 
                    fontSize: 16, 
                    textAlign: 'center', 
                    marginBottom: 32,
                    lineHeight: 22,
                  }}>
                    Choose a photo from your gallery to share with your friends
                  </Text>
                  <TouchableOpacity
                    onPress={pickImage}
                    activeOpacity={0.8}
                    style={{
                      backgroundColor: colors.primary,
                      paddingHorizontal: 32,
                      paddingVertical: 16,
                      borderRadius: 12,
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.4,
                      shadowRadius: 6,
                      elevation: 6,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="image" size={22} color="#ffffff" />
                      <Text style={{ color: '#ffffff', fontWeight: '600', fontSize: 16 }}>
                        Choose Photo
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            )}
          </View>

          {/* Enhanced Caption Input - Only show when image is selected */}
          {image && (
            <Animated.View 
              style={{
                paddingHorizontal: 16,
                paddingVertical: 20,
                backgroundColor: colors.card,
                opacity: captionOpacity,
                borderTopWidth: 1,
                borderTopColor: colors.border,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                <View
                  style={{
                    shadowColor: colors.shadow,
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 3,
                    elevation: 3,
                  }}
                >
                  <Image
                    source={{ uri: currentUser?.userImage || 'https://i.pravatar.cc/150?img=1' }}
                    style={{ 
                      width: 44, 
                      height: 44,
                      borderRadius: 22,
                      borderWidth: 2,
                      borderColor: colors.card,
                      marginRight: 12,
                    }}
                  />
                </View>
                <Text style={{ fontWeight: '600', fontSize: 16, color: colors.text }}>
                  {currentUser?.username || 'user'}
                </Text>
              </View>
              <TextInput
                ref={captionInputRef}
                placeholder="Write a caption... (optional)"
                placeholderTextColor={colors.textSecondary}
                value={caption}
                onChangeText={setCaption}
                multiline
                onFocus={() => {
                  // Scroll to caption input when focused
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 300);
                }}
                style={{ 
                  minHeight: 120, 
                  maxHeight: 200,
                  textAlignVertical: 'top',
                  fontSize: 16,
                  lineHeight: 22,
                  color: colors.text,
                  paddingBottom: 20,
                }}
              />
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 16 }}>
                <TouchableOpacity 
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                  activeOpacity={0.6}
                >
                  <Ionicons name="location-outline" size={20} color={colors.primary} />
                  <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Add Location</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                  activeOpacity={0.6}
                >
                  <Ionicons name="people-outline" size={20} color={colors.primary} />
                  <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Tag People</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}

          {/* Enhanced Change Image Button */}
          {image && !uploading && (
            <Animated.View 
              style={{ 
                paddingHorizontal: 16, 
                paddingBottom: 16,
                opacity: captionOpacity,
              }}
            >
              <TouchableOpacity
                onPress={pickImage}
                activeOpacity={0.7}
                style={{
                  backgroundColor: colors.surface,
                  paddingVertical: 14,
                  borderRadius: 12,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 16 }}>
                  Change Image
                </Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
