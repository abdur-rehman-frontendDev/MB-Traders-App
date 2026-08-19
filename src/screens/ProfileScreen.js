import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import { useAuth } from '../context/AuthContext';

const MENU = [
  { icon: 'location-outline', label: 'My Addresses' },
  { icon: 'card-outline', label: 'Payment Methods' },
  { icon: 'receipt-outline', label: 'My Orders' },
  { icon: 'heart-outline', label: 'My Wishlist' },
  { icon: 'gift-outline', label: 'Refer & Earn' },
  { icon: 'help-circle-outline', label: 'Help & Support' },
];

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
        <Ionicons name="settings-outline" size={20} color={colors.white} />
      </View>

      <ScrollView>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={30} color={colors.white} />
          </View>
          <View>
            <Text style={styles.name}>{user?.name || 'Guest'}</Text>
            <Text style={styles.phone}>{user?.phone || ''}</Text>
          </View>
        </View>

        <View style={styles.menuWrap}>
          {MENU.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.menuItem}
              onPress={() => {
                if (item.label === 'My Orders') {
                  navigation.navigate('Orders');
                } else {
                  Alert.alert(item.label, 'This section is a demo placeholder.');
                }
              }}
            >
              <Ionicons name={item.icon} size={20} color={colors.primary} />
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textLight} />
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={[styles.menuItem, { borderBottomWidth: 0 }]} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={colors.badge} />
            <Text style={[styles.menuLabel, { color: colors.badge }]}>Logout</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textLight} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerTitle: { color: colors.white, fontSize: 17, fontWeight: '800' },
  profileCard: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 6,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.gold,
  },
  name: { color: colors.white, fontSize: 17, fontWeight: '800' },
  phone: { color: colors.white, fontSize: 13, opacity: 0.85, marginTop: 2 },
  menuWrap: {
    backgroundColor: colors.white,
    marginHorizontal: 14,
    marginTop: -14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.textDark },
});
