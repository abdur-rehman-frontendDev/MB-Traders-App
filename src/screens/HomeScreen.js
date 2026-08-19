import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import { apiRequest } from '../api/client';
import { useCart } from '../context/CartContext';

export default function HomeScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const { itemCount } = useCart();

  const [bestSelling, setBestSelling] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadBestSelling = useCallback(async () => {
    try {
      setError(null);
      const data = await apiRequest('/products/best-selling', { auth: false });
      setBestSelling(data.products);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBestSelling();
  }, [loadBestSelling]);

  const onRefresh = () => {
    setRefreshing(true);
    loadBestSelling();
  };

  const handleSearchSubmit = () => {
    if (search.trim()) {
      navigation.navigate('CategoryProducts', { search: search.trim(), categoryName: `"${search.trim()}"` });
    }
  };

  const quickCats = [
    { id: 'veg', label: 'تازہ سبزیاں', emoji: '🥬' },
    { id: 'fruit', label: 'تازہ پھل', emoji: '🍇' },
    { id: 'grocery', label: 'گروسری', emoji: '🛒', badge: '5%' },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          <Text style={{ color: colors.gold }}>MB</Text>
          <Text style={{ color: colors.white }}> TRADERS</Text>
        </Text>
        <TouchableOpacity style={styles.bellWrap}>
          <Ionicons name="notifications-outline" size={22} color={colors.white} />
          <View style={styles.bellBadge}>
            <Text style={styles.bellBadgeText}>3</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
      >
        {/* Search */}
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={colors.textLight} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search for vegetables, fruits..."
            placeholderTextColor={colors.textLight}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
          />
        </View>

        {/* Banner */}
        <View style={styles.banner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>Fresh & Healthy{'\n'}Vegetables</Text>
            <Text style={styles.bannerSub}>Delivered to{'\n'}Your Doorstep</Text>
            <TouchableOpacity
              style={styles.shopNowBtn}
              onPress={() => navigation.navigate('Categories')}
            >
              <Text style={styles.shopNowText}>SHOP NOW</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.bannerEmoji}>🧺</Text>
        </View>

        {/* Quick category tiles */}
        <View style={styles.quickRow}>
          {quickCats.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={styles.quickTile}
              onPress={() => navigation.navigate('CategoryProducts', { categoryId: c.id, categoryName: c.label })}
            >
              {c.badge ? (
                <View style={styles.quickBadge}>
                  <Text style={styles.quickBadgeText}>{c.badge}</Text>
                </View>
              ) : null}
              <Text style={styles.quickEmoji}>{c.emoji}</Text>
              <Text style={styles.quickLabel}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Feature strip */}
        <View style={styles.featureStrip}>
          <View style={styles.featureItem}>
            <Ionicons name="leaf-outline" size={16} color={colors.primary} />
            <Text style={styles.featureText}>100% Fresh</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="bicycle-outline" size={16} color={colors.primary} />
            <Text style={styles.featureText}>Fast Delivery</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="ribbon-outline" size={16} color={colors.primary} />
            <Text style={styles.featureText}>Best Quality</Text>
          </View>
        </View>

        {/* Best Selling */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Best Selling</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
            <Text style={styles.viewAll}>View All &gt;</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 30 }} color={colors.primary} />
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>Couldn't load products: {error}</Text>
            <TouchableOpacity onPress={loadBestSelling}>
              <Text style={styles.retryText}>Tap to retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.productGrid}>
            {bestSelling.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={styles.productCard}
                onPress={() => navigation.navigate('ProductDetail', { productId: p.id })}
              >
                <Text style={styles.productEmoji}>{p.emoji}</Text>
                <Text style={styles.productName}>{p.urdu}</Text>
                <Text style={styles.productPrice}>Rs. {p.basePrice}/{p.unit}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={{ height: 24 }} />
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
  headerTitle: { fontSize: 20, fontWeight: '900', letterSpacing: 0.5 },
  bellWrap: { position: 'relative', padding: 4 },
  bellBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: colors.badge,
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadgeText: { color: colors.white, fontSize: 9, fontWeight: '700' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.textDark },
  banner: {
    backgroundColor: colors.primary,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerTitle: { color: colors.white, fontSize: 17, fontWeight: '800', lineHeight: 22 },
  bannerSub: { color: colors.white, fontSize: 13, marginTop: 4, opacity: 0.9 },
  shopNowBtn: {
    backgroundColor: colors.gold,
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 6,
    marginTop: 10,
  },
  shopNowText: { color: colors.primaryDark, fontWeight: '800', fontSize: 11, letterSpacing: 0.5 },
  bannerEmoji: { fontSize: 56 },
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 16,
    gap: 10,
  },
  quickTile: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.border,
    position: 'relative',
  },
  quickBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: colors.badge,
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  quickBadgeText: { color: colors.white, fontSize: 9, fontWeight: '700' },
  quickEmoji: { fontSize: 30, marginBottom: 6 },
  quickLabel: { fontSize: 12, fontWeight: '600', color: colors.textDark },
  featureStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  featureText: { fontSize: 11, color: colors.textMed, fontWeight: '600' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 20,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.textDark },
  viewAll: { fontSize: 12, color: colors.primary, fontWeight: '700' },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 12,
    marginTop: 10,
  },
  productCard: {
    width: '46%',
    backgroundColor: colors.white,
    borderRadius: 12,
    margin: '2%',
    alignItems: 'center',
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  productEmoji: { fontSize: 40 },
  productName: { fontSize: 13, fontWeight: '700', color: colors.textDark, marginTop: 6 },
  productPrice: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
  errorBox: { marginHorizontal: 16, marginTop: 20, alignItems: 'center' },
  errorText: { color: colors.badge, fontSize: 13, textAlign: 'center' },
  retryText: { color: colors.primary, fontWeight: '700', marginTop: 8 },
});
