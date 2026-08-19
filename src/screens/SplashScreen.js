import React, { useEffect } from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import colors from '../theme/colors';
import { useAuth } from '../context/AuthContext';

export default function SplashScreen({ navigation }) {
  const { loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (loading) return; // wait for the saved-session check to finish first

    const timer = setTimeout(() => {
      navigation.replace(isAuthenticated ? 'MainTabs' : 'Login');
    }, 1200);
    return () => clearTimeout(timer);
  }, [loading, isAuthenticated]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.logoCircle}>
        <Text style={styles.logoMB}>
          <Text style={{ color: colors.white }}>M</Text>
          <Text style={{ color: colors.red }}>B</Text>
        </Text>
        <Text style={styles.brandTag}>MASOOMI BRAND</Text>
      </View>
      <Text style={styles.traders}>TRADERS</Text>
      <Text style={styles.subtitle}>QUALITY • TRUST • SERVICE</Text>

      <View style={styles.footer}>
        <Text style={styles.tagline}>Fresh Vegetables{'\n'}& Fruits</Text>
        <Text style={styles.leaf}>🌿</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 4,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    marginBottom: 12,
  },
  logoMB: {
    fontSize: 64,
    fontWeight: '900',
  },
  brandTag: {
    color: colors.gold,
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 4,
    fontWeight: '600',
  },
  traders: {
    color: colors.white,
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: 4,
    marginTop: 20,
    borderTopWidth: 2,
    borderColor: colors.gold,
    paddingTop: 10,
  },
  subtitle: {
    color: colors.gold,
    fontSize: 12,
    letterSpacing: 3,
    marginTop: 6,
  },
  footer: {
    position: 'absolute',
    bottom: 70,
    alignItems: 'center',
  },
  tagline: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 26,
  },
  leaf: {
    fontSize: 28,
    marginTop: 12,
  },
});
