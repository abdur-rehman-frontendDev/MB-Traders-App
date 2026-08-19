import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import { apiRequest } from '../api/client';
import { useCart } from '../context/CartContext';

export default function ProductDetailScreen({ route, navigation }) {
  const { productId } = route.params;
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [weightIndex, setWeightIndex] = useState(2); // default 1 KG
  const [qty, setQty] = useState(1);
  const [liked, setLiked] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await apiRequest(`/products/${productId}`, { auth: false });
      setProduct(data.product);
      // Default to '1 KG' if present, otherwise the middle option.
      const oneKgIndex = data.product.weights.findIndex((w) => w.label === '1 KG');
      setWeightIndex(oneKgIndex >= 0 ? oneKgIndex : Math.floor(data.product.weights.length / 2));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView style={[styles.safe, { justifyContent: 'center', alignItems: 'center', padding: 20 }]}>
        <Text style={{ color: colors.badge, textAlign: 'center', marginBottom: 10 }}>
          {error || 'Product not found.'}
        </Text>
        <TouchableOpacity onPress={load}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>Tap to retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const selectedWeight = product.weights[weightIndex];

  const handleAddToCart = async () => {
    setAddingToCart(true);
    try {
      await addToCart(product, selectedWeight, qty);
      Alert.alert('Added to Cart', `${product.urdu} (${selectedWeight.label}) x${qty}`, [
        { text: 'Keep Shopping', style: 'cancel' },
        {
          text: 'Go to Cart',
          onPress: () => navigation.navigate('MainTabs', { screen: 'Cart' }),
        },
      ]);
    } catch (err) {
      Alert.alert('Could not add to cart', err.message);
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.circleBtn}>
            <Ionicons name="arrow-back" size={20} color={colors.textDark} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setLiked(!liked)} style={styles.circleBtn}>
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={20}
              color={liked ? colors.badge : colors.textDark}
            />
          </TouchableOpacity>
        </View>

        {/* Image */}
        <View style={styles.imageWrap}>
          <Text style={styles.bigEmoji}>{product.emoji}</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>
              {product.urdu} ({product.name})
            </Text>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{product.tag}</Text>
            </View>
          </View>
          <Text style={styles.price}>
            Rs. {selectedWeight.price} / {selectedWeight.label === '1 KG' ? 'KG' : selectedWeight.label}
          </Text>

          <Text style={styles.sectionLabel}>Select Weight</Text>
          <View style={styles.weightRow}>
            {product.weights.map((w, idx) => (
              <TouchableOpacity
                key={w.label}
                style={[
                  styles.weightBox,
                  idx === weightIndex && styles.weightBoxActive,
                ]}
                onPress={() => setWeightIndex(idx)}
              >
                <Text
                  style={[
                    styles.weightLabel,
                    idx === weightIndex && styles.weightLabelActive,
                  ]}
                >
                  {w.label}
                </Text>
                <Text
                  style={[
                    styles.weightPrice,
                    idx === weightIndex && styles.weightLabelActive,
                  ]}
                >
                  Rs. {w.price}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionLabel}>Quantity</Text>
          <View style={styles.qtyRow}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQty(Math.max(1, qty - 1))}
            >
              <Ionicons name="remove" size={18} color={colors.white} />
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{qty}</Text>
            <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty(qty + 1)}>
              <Ionicons name="add" size={18} color={colors.white} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.addBtn} onPress={handleAddToCart} disabled={addingToCart}>
            {addingToCart ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <Ionicons name="cart" size={18} color={colors.white} />
                <Text style={styles.addBtnText}>Add to Cart</Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.sectionLabel}>Product Description</Text>
          <Text style={styles.description}>{product.description}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  bigEmoji: { fontSize: 130 },
  content: { paddingHorizontal: 20, paddingTop: 6 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 20, fontWeight: '800', color: colors.textDark, flexShrink: 1 },
  tag: {
    backgroundColor: colors.success,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  price: { fontSize: 22, fontWeight: '900', color: colors.primary, marginTop: 8 },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textDark,
    marginTop: 20,
    marginBottom: 10,
  },
  weightRow: { flexDirection: 'row', gap: 10 },
  weightBox: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  weightBoxActive: {
    borderColor: colors.primary,
    backgroundColor: '#EAF5EE',
  },
  weightLabel: { fontSize: 13, fontWeight: '700', color: colors.textDark },
  weightPrice: { fontSize: 11, color: colors.textLight, marginTop: 2 },
  weightLabelActive: { color: colors.primary },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: { fontSize: 18, fontWeight: '800', color: colors.textDark, minWidth: 24, textAlign: 'center' },
  addBtn: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    marginTop: 22,
    minHeight: 48,
  },
  addBtnText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  description: { fontSize: 13, color: colors.textMed, lineHeight: 20, textAlign: 'right' },
});
