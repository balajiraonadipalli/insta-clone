import { Stack } from "expo-router";
import "./globals.css"
import { AppProvider, useAppContext } from "@/context/AppContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { useEffect } from "react";
import { useRouter, useSegments } from "expo-router";
import { ActivityIndicator, View, Text } from "react-native";
import InstagramIcon from "@/components/InstagramIcon";

// Instagram Loading Component
function InstagramLoading() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
      <InstagramIcon size={120} color={colors.primary} />
      <Text 
        style={{ 
          fontSize: 48, 
          fontWeight: 'bold', 
          fontFamily: 'serif',
          letterSpacing: -1,
          marginTop: 30,
          marginBottom: 20,
          color: colors.text,
        }}
      >
        Instagram
      </Text>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

function RootLayoutNav() {
  const { isAuthenticated, authLoading, currentUser } = useAppContext();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Wait for auth to finish loading
    if (authLoading) return;

    const inAuthGroup = segments[0] === '(tabs)';
    const inAuthScreen = segments[0] === 'login' || segments[0] === 'signup';

    if (!isAuthenticated && !currentUser) {
      // Not authenticated - redirect to login if in tabs or not in auth screen
      if (inAuthGroup || (!inAuthScreen && segments.length > 0)) {
        router.replace('/login');
      }
    } else if (isAuthenticated || currentUser) {
      // Authenticated - redirect to tabs if in auth screen
      if (inAuthScreen) {
        router.replace('/(tabs)');
      }
    }
  }, [isAuthenticated, authLoading, currentUser, segments]);

  // Only show loading if we truly don't have any user data
  if (authLoading && !currentUser) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff' }}>
        <InstagramIcon size={120} color="#E91E63" />
        <Text 
          style={{ 
            fontSize: 48, 
            fontWeight: 'bold', 
            fontFamily: 'serif',
            letterSpacing: -1,
            marginTop: 30,
            marginBottom: 20,
            color: '#1a1a1a',
          }}
        >
          Instagram
        </Text>
        <ActivityIndicator size="large" color="#E91E63" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen 
        name="editprofile" 
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppProvider>
        <RootLayoutNav />
      </AppProvider>
    </ThemeProvider>
  );
}
