import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';

const PAYMENT_METHODS = [
  { id: 'Cash on Delivery', label: 'Cash on Delivery', icon: 'cash-outline' },
  { id: 'JazzCash', label: 'JazzCash', icon: 'phone-portrait-outline' },
  { id: 'Easypaisa', label: 'Easypaisa', icon: 'wallet-outline' },
];

export default function CheckoutScreen({ navigation }) {
  const { total, items, placeOrder } = useCart();
  const { user } = useAuth();

  const [method, setMethod] = useState('Cash on Delivery');
  const [contactName, setContactName] = useState(user?.name || '');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [addressLine, setAddressLine] = useState('');
  const [loadingAddress, setLoadingAddress] = useState(true);
  const [placing, setPlacing] = useState(false);

  const loadDefaultAddress = useCallback(async () => {
    try {
      const data = await apiRequest('/addresses');
      const defaultAddr = data.addresses.find((a) => a.isDefault) || data.addresses[0];
      if (defaultAddr) setAddressLine(defaultAddr.line);
    } catch (err) {
      // No saved addresses yet is fine — they'll just type one in.
    } finally {
      setLoadingAddress(false);
    }
  }, []);

  useEffect(() => {
    loadDefaultAddress();
  }, [loadDefaultAddress]);

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      Alert.alert('Cart is empty', 'Add items before placing an order.');
      return;
    }
    if (!addressLine.trim() || !contactName.trim() || !contactPhone.trim()) {
      Alert.alert('Missing info', 'Please fill in your name, phone, and delivery address.');
      return;
    }

    setPlacing(true);
    try {
      const order = await placeOrder({
        paymentMethod: method,
        addressLine: addressLine.trim(),
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
      });

      // Save this address for next time, best-effort (ignore failure).
      apiRequest('/addresses', {
        method: 'POST',
        body: { line: addressLine.trim(), isDefault: true },
      }).catch(() => {});

      Alert.alert('Order Placed!', `Order #${order.orderNumber} has been placed successfully.`, [
        {
          text: 'View Orders',
          onPress: () => navigation.navigate('MainTabs', { screen: 'Orders' }),
        },
      ]);
    } catch (err) {
      Alert.alert('Could not place order', err.message);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="arrow-back" size={22} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 22 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          <Text style={styles.sectionTitle}>Contact Info</Text>
          <TextInput
            style={styles.input}
            placeholder="Full name"
            placeholderTextColor={colors.textLight}
            value={contactName}
            onChangeText={setContactName}
          />
          <TextInput
            style={[styles.input, { marginTop: 10 }]}
            placeholder="Phone number"
            placeholderTextColor={colors.textLight}
            keyboardType="phone-pad"
            value={contactPhone}
            onChangeText={setContactPhone}
          />

          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Delivery Address</Text>
          {loadingAddress ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 10 }} />
          ) : (
            <TextInput
              style={[styles.input, styles.addressInput]}
              placeholder="House No., Street, Area, City"
              placeholderTextColor={colors.textLight}
              multiline
              value={addressLine}
              onChangeText={setAddressLine}
            />
          )}

          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Select Payment Method</Text>
          {PAYMENT_METHODS.map((m) => (
            <TouchableOpacity
              key={m.id}
              style={[styles.paymentCard, method === m.id && styles.paymentCardActive]}
              onPress={() => setMethod(m.id)}
            >
              <Ionicons name={m.icon} size={20} color={colors.textDark} />
              <Text style={styles.paymentLabel}>{m.label}</Text>
              <View style={styles.radioOuter}>
                {method === m.id && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalValue}>Rs. {total}</Text>
        </View>
        <TouchableOpacity style={styles.placeBtn} onPress={handlePlaceOrder} disabled={placing}>
          {placing ? <ActivityIndicator color={colors.white} /> : <Text style={styles.placeBtnText}>Place Order</Text>}
        </TouchableOpacity>
        <Text style={styles.footerNote}>
          {method === 'Cash on Delivery'
            ? 'You will pay when your order is delivered'
            : `You will be redirected to ${method} to complete payment`}
        </Text>
      </View>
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
  sectionTitle: { fontSize: 14, fontWeight: '800', color: colors.textDark, marginBottom: 8 },
  input: {
    backgroundColor: colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.textDark,
  },
  addressInput: { minHeight: 70, textAlignVertical: 'top' },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    gap: 10,
  },
  paymentCardActive: { borderColor: colors.primary, backgroundColor: '#EAF5EE' },
  paymentLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.textDark },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  footer: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: 18,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  totalLabel: { fontSize: 15, fontWeight: '700', color: colors.textDark },
  totalValue: { fontSize: 18, fontWeight: '900', color: colors.primary },
  placeBtn: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    minHeight: 48,
  },
  placeBtnText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  footerNote: { textAlign: 'center', fontSize: 11, color: colors.textLight, marginTop: 8 },
});
