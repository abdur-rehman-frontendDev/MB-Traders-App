import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import { apiRequest } from '../api/client';

const TABS = ['All', 'Pending', 'Processing', 'Delivered'];

const statusColors = {
  Pending: '#FB8C00',
  Packing: '#1E88E5',
  'Out for Delivery': '#8E24AA',
  Delivered: '#2E7D32',
  Cancelled: '#C62828',
};

export default function OrdersScreen() {
  const [activeTab, setActiveTab] = useState('All');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await apiRequest('/orders');
      setOrders(data.orders);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Refetch every time this tab is focused, so a freshly placed order shows up.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const filtered = orders.filter((o) => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Processing') return o.status === 'Packing' || o.status === 'Out for Delivery';
    return o.status === activeTab;
  });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>

      <View style={styles.tabRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : error ? (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <Text style={{ color: colors.badge, textAlign: 'center' }}>Couldn't load orders: {error}</Text>
          <TouchableOpacity onPress={load}>
            <Text style={{ color: colors.primary, fontWeight: '700', marginTop: 8 }}>Tap to retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 14 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
        >
          {filtered.length === 0 && (
            <Text style={styles.empty}>No orders in this category.</Text>
          )}
          {filtered.map((order) => (
            <View key={order._id} style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.orderId}>Order #{order.orderNumber}</Text>
                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: (statusColors[order.status] || colors.primary) + '22' },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: statusColors[order.status] || colors.primary },
                    ]}
                  >
                    {order.status}
                  </Text>
                </View>
              </View>
              <Text style={styles.orderDate}>
                {new Date(order.createdAt).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </Text>
              <Text style={styles.orderTotal}>Rs. {order.total}</Text>
              <View style={styles.cardBottom}>
                <Text style={styles.orderPayment}>{order.paymentMethod}</Text>
                <TouchableOpacity
                  onPress={() =>
                    Alert.alert(
                      `Order #${order.orderNumber}`,
                      `Status: ${order.status}\nItems: ${order.items.map((i) => `${i.name} (${i.weightLabel}) x${i.qty}`).join(', ')}\nDelivery: ${order.addressLine}\nPayment: ${order.paymentMethod}\nTotal: Rs. ${order.total}`
                    )
                  }
                >
                  <Text style={styles.viewDetails}>View Details</Text>
                </TouchableOpacity>
              </View>
            </View>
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
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerTitle: { color: colors.white, fontSize: 17, fontWeight: '800' },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.bg,
  },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 12, fontWeight: '600', color: colors.textMed },
  tabTextActive: { color: colors.white },
  empty: { textAlign: 'center', color: colors.textLight, marginTop: 40 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderId: { fontSize: 14, fontWeight: '800', color: colors.textDark },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 11, fontWeight: '700' },
  orderDate: { fontSize: 11, color: colors.textLight, marginTop: 4 },
  orderTotal: { fontSize: 18, fontWeight: '900', color: colors.textDark, marginTop: 6 },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  orderPayment: { fontSize: 12, color: colors.textMed },
  viewDetails: { fontSize: 12, color: colors.primary, fontWeight: '700' },
});
