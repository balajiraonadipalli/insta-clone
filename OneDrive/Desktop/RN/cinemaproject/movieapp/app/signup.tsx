import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { useTheme } from '@/context/ThemeContext';

export default function SignUp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { colors } = useTheme();

  const validateForm = () => {
    if (!email.trim() || !password.trim() || !username.trim() || !fullName.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return false;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return false;
    }

    if (username.length < 3) {
      Alert.alert('Error', 'Username must be at least 3 characters');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return false;
    }

    return true;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Create user with email and password
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const user = userCredential.user;

      // Update user profile
      await updateProfile(user, {
        displayName: username.trim(),
        photoURL: 'https://i.pravatar.cc/150?img=1'
      });

      // Create user document in Firestore
      const userData = {
        id: user.uid,
        email: email.trim(),
        username: username.trim(),
        fullName: fullName.trim(),
        userImage: 'https://i.pravatar.cc/150?img=1',
        bio: 'Welcome to my profile! 📸',
        createdAt: new Date()
      };

      await setDoc(doc(db, 'users', user.uid), userData);

      // Navigation will be handled by auth state change in _layout.tsx
    } catch (error: any) {
      console.error('Sign up error:', error);
      let errorMessage = 'Failed to create account. Please try again.';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already registered. Please login instead.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak.';
      } else if (error.code === 'auth/configuration-not-found') {
        errorMessage = 'Firebase Authentication is not enabled. Please enable it in Firebase Console:\n\n1. Go to Firebase Console\n2. Build → Authentication\n3. Click "Get started"\n4. Enable "Email/Password" provider';
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage = 'Email/Password authentication is not enabled. Please enable it in Firebase Console.';
      }
      
      Alert.alert('Sign Up Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={{ 
            flexGrow: 1,
            paddingVertical: 40,
            paddingHorizontal: 32,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={true}
          bounces={true}
        >
          <View style={{ flex: 1, justifyContent: 'center', minHeight: 700 }}>
            {/* Logo/Title */}
            <View style={{ alignItems: 'center', marginBottom: 32 }}>
              <Text 
                style={{ 
                  fontSize: 40, 
                  fontWeight: 'bold', 
                  marginBottom: 8,
                  fontFamily: 'serif',
                  color: colors.text,
                }}
              >
                Instagram
              </Text>
              <Text style={{ color: colors.textSecondary, textAlign: 'center', fontSize: 14 }}>
                Sign up to see photos and videos from your friends.
              </Text>
            </View>

            {/* Full Name Input */}
            <View style={{ marginBottom: 16 }}>
              <TextInput
                placeholder="Full Name"
                placeholderTextColor={colors.textSecondary}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                style={{ 
                  backgroundColor: colors.surface,
                  borderRadius: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 16,
                  color: colors.text,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
            </View>

            {/* Username Input */}
            <View style={{ marginBottom: 16 }}>
              <TextInput
                placeholder="Username"
                placeholderTextColor={colors.textSecondary}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoComplete="username"
                style={{ 
                  backgroundColor: colors.surface,
                  borderRadius: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 16,
                  color: colors.text,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
            </View>

            {/* Email Input */}
            <View style={{ marginBottom: 16 }}>
              <TextInput
                placeholder="Email"
                placeholderTextColor={colors.textSecondary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                style={{ 
                  backgroundColor: colors.surface,
                  borderRadius: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 16,
                  color: colors.text,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
            </View>

            {/* Password Input */}
            <View style={{ marginBottom: 24, position: 'relative' }}>
              <TextInput
                placeholder="Password"
                placeholderTextColor={colors.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="password-new"
                style={{ 
                  backgroundColor: colors.surface,
                  borderRadius: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  paddingRight: 48,
                  fontSize: 16,
                  color: colors.text,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={{ 
                  position: 'absolute', 
                  right: 16, 
                  top: 14,
                  padding: 4,
                }}
              >
                <Ionicons
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={24}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            {/* Sign Up Button */}
            <TouchableOpacity
              onPress={handleSignUp}
              disabled={loading}
              style={{
                backgroundColor: colors.primary,
                borderRadius: 8,
                paddingVertical: 14,
                alignItems: 'center',
                marginBottom: 16,
                opacity: loading ? 0.5 : 1,
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 4,
              }}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={{ color: '#ffffff', fontWeight: '600', fontSize: 16 }}>Sign Up</Text>
              )}
            </TouchableOpacity>

            {/* Terms */}
            <Text style={{ 
              fontSize: 12, 
              color: colors.textSecondary, 
              textAlign: 'center', 
              marginBottom: 24,
              paddingHorizontal: 16,
              lineHeight: 18,
            }}>
              By signing up, you agree to our Terms, Privacy Policy and Cookies Policy.
            </Text>

            {/* Divider */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 32 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
              <Text style={{ marginHorizontal: 16, color: colors.textSecondary }}>OR</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
            </View>

            {/* Login Link */}
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingBottom: 20 }}>
              <Text style={{ color: colors.textSecondary }}>Have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/login')}>
                <Text style={{ color: colors.primary, fontWeight: '600' }}>Log In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

