import React from 'react';
import { View, StyleSheet } from 'react-native';

interface InstagramIconProps {
  size?: number;
  color?: string;
}

export default function InstagramIcon({ size = 100, color = '#E91E63' }: InstagramIconProps) {
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Instagram camera icon shape */}
      <View style={[styles.outerSquare, { borderColor: color }]}>
        <View style={[styles.innerCircle, { borderColor: color }]}>
          <View style={[styles.lens, { backgroundColor: color }]} />
        </View>
        <View style={[styles.cornerDot, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerSquare: {
    width: '80%',
    height: '80%',
    borderRadius: 20,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  innerCircle: {
    width: '60%',
    height: '60%',
    borderRadius: 1000,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lens: {
    width: '40%',
    height: '40%',
    borderRadius: 1000,
  },
  cornerDot: {
    position: 'absolute',
    top: '15%',
    right: '15%',
    width: '20%',
    height: '20%',
    borderRadius: 1000,
  },
});

