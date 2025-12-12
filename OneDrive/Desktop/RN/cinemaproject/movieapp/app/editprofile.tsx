import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAppContext } from '@/context/AppContext';
import { useTheme } from '@/context/ThemeContext';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, db, storage } from '@/config/firebase';

export default function EditProfile() {
  const { currentUser, setAuthUser } = useAppContext();
  const { colors } = useTheme();
  const router = useRouter();
  
  const [username, setUsername] = useState(currentUser?.username || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [fullName, setFullName] = useState((currentUser as any)?.fullName || '');
  const [profileImage, setProfileImage] = useState(currentUser?.userImage || '');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const imageScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(fadeAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (profileImage) {
      Animated.spring(imageScale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();
    }
  }, [profileImage]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need access to your photos to change your profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions?.Images || ImagePicker.MediaType.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri: string): Promise<string> => {
    try {
      const blob = await new Promise<Blob>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.onload = function() {
          resolve(xhr.response);
        };
        xhr.onerror = function() {
          reject(new Error('Failed to load image from URI.'));
        };
        xhr.ontimeout = function() {
          reject(new Error('Image load timed out.'));
        };
        xhr.responseType = 'blob';
        xhr.open('GET', uri, true);
        xhr.timeout = 30000;
        xhr.send(null);
      });

      const filename = `profile/${currentUser?.id}_${Date.now()}.jpg`;
      const storageRef = ref(storage, filename);
      
      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    } catch (error: any) {
      console.error('Error uploading image:', error);
      throw new Error(`Upload failed: ${error.message || 'Unknown error'}`);
    }
  };

  const handleSave = async () => {
    if (!username.trim()) {
      Alert.alert('Error', 'Username cannot be empty');
      return;
    }

    if (username.length < 3) {
      Alert.alert('Error', 'Username must be at least 3 characters');
      return;
    }

    if (!currentUser) {
      Alert.alert('Error', 'User not found');
      return;
    }

    setLoading(true);
    try {
      let imageUrl = profileImage;

      // Upload new image if it's a local URI
      if (profileImage && profileImage.startsWith('file://') || profileImage.startsWith('content://')) {
        setUploading(true);
        imageUrl = await uploadImage(profileImage);
        setUploading(false);
      }

      // Update Firebase Auth profile
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: username.trim(),
          photoURL: imageUrl,
        });
      }

      // Update Firestore user document
      const userRef = doc(db, 'users', currentUser.id);
      const updateData: any = {
        username: username.trim(),
        bio: bio.trim(),
        userImage: imageUrl,
      };

      if (fullName.trim()) {
        updateData.fullName = fullName.trim();
      }

      await updateDoc(userRef, updateData);

      // Update local state
      const updatedUser = {
        ...currentUser,
        username: username.trim(),
        bio: bio.trim(),
        userImage: imageUrl,
        ...(fullName.trim() && { fullName: fullName.trim() }),
      };

      await setAuthUser(updatedUser);

      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', error.message || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  if (!currentUser) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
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
        <TouchableOpacity 
          onPress={() => router.back()}
          activeOpacity={0.6}
        >
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: colors.text }}>Edit Profile</Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={loading || uploading}
          activeOpacity={0.6}
          style={{ opacity: loading || uploading ? 0.5 : 1 }}
        >
          {loading || uploading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 16 }}>Done</Text>
          )}
        </TouchableOpacity>
      </Animated.View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View style={{ opacity: fadeAnim }}>
            {/* Profile Image Section */}
            <View style={{ alignItems: 'center', paddingVertical: 32 }}>
              <Animated.View
                style={{
                  transform: [{ scale: imageScale }],
                  shadowColor: colors.shadow,
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.2,
                  shadowRadius: 8,
                  elevation: 5,
                }}
              >
                <View
                  style={{
                    borderWidth: 3,
                    borderColor: colors.primary,
                    borderRadius: 70,
                    padding: 3,
                  }}
                >
                  <Image
                    source={{ uri: profileImage }}
                    style={{
                      width: 140,
                      height: 140,
                      borderRadius: 70,
                      backgroundColor: colors.surface,
                    }}
                  />
                  {uploading && (
                    <View
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        borderRadius: 70,
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ActivityIndicator size="large" color="#ffffff" />
                    </View>
                  )}
                </View>
              </Animated.View>
              <TouchableOpacity
                onPress={pickImage}
                activeOpacity={0.7}
                style={{
                  marginTop: 16,
                  paddingHorizontal: 24,
                  paddingVertical: 10,
                  borderRadius: 8,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 14 }}>
                  Change Profile Photo
                </Text>
              </TouchableOpacity>
            </View>

            {/* Form Fields */}
            <View style={{ paddingHorizontal: 16, gap: 20 }}>
              {/* Full Name */}
              <View>
                <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8 }}>
                  Full Name
                </Text>
                <TextInput
                  placeholder="Full Name"
                  placeholderTextColor={colors.textSecondary}
                  value={fullName}
                  onChangeText={setFullName}
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: 8,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 16,
                    color: colors.text,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                />
              </View>

              {/* Username */}
              <View>
                <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8 }}>
                  Username *
                </Text>
                <TextInput
                  placeholder="Username"
                  placeholderTextColor={colors.textSecondary}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: 8,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 16,
                    color: colors.text,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                />
                <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>
                  Username must be at least 3 characters
                </Text>
              </View>

              {/* Bio */}
              <View>
                <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8 }}>
                  Bio
                </Text>
                <TextInput
                  placeholder="Write a bio..."
                  placeholderTextColor={colors.textSecondary}
                  value={bio}
                  onChangeText={setBio}
                  multiline
                  numberOfLines={4}
                  maxLength={150}
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: 8,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 16,
                    color: colors.text,
                    borderWidth: 1,
                    borderColor: colors.border,
                    minHeight: 100,
                    textAlignVertical: 'top',
                  }}
                />
                <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4, textAlign: 'right' }}>
                  {bio.length}/150
                </Text>
              </View>

              {/* Save Button */}
              <TouchableOpacity
                onPress={handleSave}
                disabled={loading || uploading}
                activeOpacity={0.7}
                style={{
                  backgroundColor: colors.primary,
                  borderRadius: 8,
                  paddingVertical: 14,
                  alignItems: 'center',
                  marginTop: 20,
                  opacity: loading || uploading ? 0.5 : 1,
                  shadowColor: colors.primary,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.3,
                  shadowRadius: 4,
                  elevation: 4,
                }}
              >
                {loading || uploading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={{ color: '#ffffff', fontWeight: '600', fontSize: 16 }}>
                    Save Changes
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

