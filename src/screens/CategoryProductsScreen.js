import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import { apiRequest } from '../api/client';

export default function CategoryProductsScreen({ route, navigation }) {
  const { categoryId, categoryName, search } = route.params;
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const query = [];
      if (categoryId) query.push(`category=${encodeURIComponent(categoryId)}`);
      if (search) query.push(`search=${encodeURIComponent(search)}`);
      const data = await apiRequest(`/products?${query.join('&')}`, { auth: false });
      setProducts(data.products);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [categoryId, search]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="arrow-back" size={22} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{categoryName}</Text>
        <View style={{ width: 22 }} />
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>Couldn't load products: {error}</Text>
          <TouchableOpacity onPress={load}>
            <Text style={styles.retryText}>Tap to retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.grid}>
          {products.length === 0 && (
            <Text style={styles.empty}>No products found.</Text>
          )}
          {products.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={styles.card}
              onPress={() => navigation.navigate('ProductDetail', { productId: p.id })}
            >
              <Text style={styles.emoji}>{p.emoji}</Text>
              <Text style={styles.name}>{p.urdu}</Text>
              <Text style={styles.price}>Rs. {p.basePrice}/{p.unit}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 12 },
  empty: { padding: 20, color: colors.textLight, fontSize: 14 },
  card: {
    width: '46%',
    backgroundColor: colors.white,
    borderRadius: 12,
    margin: '2%',
    alignItems: 'center',
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emoji: { fontSize: 40 },
  name: { fontSize: 13, fontWeight: '700', color: colors.textDark, marginTop: 6 },
  price: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
  errorBox: { marginTop: 40, alignItems: 'center', paddingHorizontal: 20 },
  errorText: { color: colors.badge, fontSize: 13, textAlign: 'center' },
  retryText: { color: colors.primary, fontWeight: '700', marginTop: 8 },
});
