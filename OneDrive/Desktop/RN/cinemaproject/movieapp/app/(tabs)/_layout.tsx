import React, { useEffect, useRef, useMemo } from 'react'
import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Animated, View, Platform } from 'react-native'
import { useTheme } from '@/context/ThemeContext'

// Animated Tab Icon Component
const AnimatedTabIcon = React.memo(({ 
  focused, 
  iconName, 
  iconNameOutline,
  isAddButton = false,
  colors
}: { 
  focused: boolean
  iconName: string
  iconNameOutline: string
  isAddButton?: boolean
  colors: any
}) => {
  // All hooks must be called before any conditional returns
  // Initialize with default values, not focused state
  const scaleAnim = useRef(new Animated.Value(1)).current
  const opacityAnim = useRef(new Animated.Value(0.6)).current

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: focused ? 1.2 : 1,
        tension: 300,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: focused ? 1 : 0.6,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start()
  }, [focused])

  const iconColor = focused ? colors.primary : colors.textSecondary

  // Move conditional logic to JSX instead of early return
  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }],
        opacity: opacityAnim,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {isAddButton && focused ? (
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: -24,
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.4,
            shadowRadius: 10,
            elevation: 10,
          }}
        >
          <Ionicons name="add" size={28} color="#ffffff" />
        </View>
      ) : (
        <Ionicons 
          name={focused ? iconName : iconNameOutline} 
          size={isAddButton ? 32 : 26} 
          color={iconColor} 
        />
      )}
    </Animated.View>
  )
})

const _layout = () => {
    const { colors } = useTheme()

    return (
        <Tabs screenOptions={{
            tabBarShowLabel: false,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textSecondary,
            tabBarStyle: {
                backgroundColor: colors.card,
                borderTopWidth: 1,
                borderTopColor: colors.border,
                height: Platform.OS === 'ios' ? 85 : 70,
                paddingBottom: Platform.OS === 'ios' ? 25 : 10,
                paddingTop: 10,
                shadowColor: colors.shadow,
                shadowOffset: { width: 0, height: -3 },
                shadowOpacity: 0.15,
                shadowRadius: 10,
                elevation: 15,
            },
            headerShown: false,
        }}>
            <Tabs.Screen
                name="index"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <AnimatedTabIcon 
                            focused={focused} 
                            iconName="home" 
                            iconNameOutline="home-outline"
                            colors={colors}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="addpost"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <AnimatedTabIcon 
                            focused={focused} 
                            iconName="add-circle" 
                            iconNameOutline="add-circle-outline"
                            isAddButton={true}
                            colors={colors}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="Profile"
                options={{
                    tabBarIcon: ({ focused }) => (
                        <AnimatedTabIcon 
                            focused={focused} 
                            iconName="person" 
                            iconNameOutline="person-outline"
                            colors={colors}
                        />
                    ),
                }}
            />
        </Tabs>
    )
}

export default _layout