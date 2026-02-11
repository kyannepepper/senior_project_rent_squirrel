

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { Landlord, Property, Tenant } from '../../types/models';


const TenantRentScreen = () => {
  const { currentUser } = useAuth();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [property, setProperty] = useState<Property | null>(null);
  const [landlord, setLandlord] = useState<Landlord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [daysUntilDue, setDaysUntilDue] = useState<number>(0);

  // Helper to get next due date based on last payment's paidAt (simpler and more robust)
  const calculateDueDate = (lastPaidAtIso?: string) => {
    // If we have a last paidAt, use that to compute the next due (1st of next month after last paid)
    if (lastPaidAtIso) {
      const lastPaid = new Date(lastPaidAtIso);
      if (!isNaN(lastPaid.getTime())) {
        const year = lastPaid.getFullYear();
        const month = lastPaid.getMonth();
        // next due is 1st of (month + 1)
        const nextMonth = new Date(year, month + 1, 1);
        return nextMonth;
      }
    }
    // No previous payment or parse failed: set due to the upcoming 1st (next month)
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 1);
  };

  useEffect(() => {
    const loadTenantData = async () => {
      try {
        const tenantsRaw = await AsyncStorage.getItem("@tenants");
        if (tenantsRaw && currentUser?.userId) {
          const tenants: Tenant[] = JSON.parse(tenantsRaw);
          const currentTenant = tenants.find(t => t.email === currentUser.email) || null;
          setTenant(currentTenant);
          if (currentTenant) {
            const propertiesRaw = await AsyncStorage.getItem("@properties");
            if (propertiesRaw) {
              const properties: Property[] = JSON.parse(propertiesRaw);
              const prop = properties.find(p => p.propertyId === currentTenant.propertyId) || null;
              setProperty(prop);
              if (prop) {
                const landlordsRaw = await AsyncStorage.getItem("@landlords");
                if (landlordsRaw) {
                  const landlords: Landlord[] = JSON.parse(landlordsRaw);
                  const l = landlords.find(l => l.landlordId === prop.landlordId) || null;
                  setLandlord(l);
                }
              }
            }
          }
        }
        // Load payment history for this tenant (only their payments)
        const paymentsRaw = await AsyncStorage.getItem("@rent_payments");
        const allPayments = paymentsRaw ? JSON.parse(paymentsRaw) : [];
        const tenantPayments = allPayments.filter((p: any) => p.tenantId === currentUser?.userId || p.tenantId === tenant?.tenantId);
        // sort by paidAt descending (most recent first)
        tenantPayments.sort((a: any, b: any) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime());
        setPaymentHistory(tenantPayments);
        // Calculate due date and countdown based on last payment's paidAt
        const lastPaidAt = tenantPayments.length > 0 ? tenantPayments[0].paidAt : undefined;
        const due = calculateDueDate(lastPaidAt);
        setDueDate(due);
        const now = new Date();
        const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        setDaysUntilDue(diff);
      } catch (error) {
        console.error("Error loading rent payment data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadTenantData();
  }, [currentUser]);

  // Handle rent payment
    const handlePaidRent = async () => {
      if (!tenant || !property || !landlord || !dueDate) return;
      Alert.alert(
        'Confirm Payment',
        'Are you sure you have paid your rent?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Yes',
            onPress: async () => {
              try {
                // Determine if payment is on time
                const paidAtDate = new Date();
                // Defensive: ensure dueDate is valid
                let safeDueDate = dueDate;
                if (isNaN(safeDueDate.getTime())) {
                  // fallback to current month
                  const now = new Date();
                  safeDueDate = new Date(now.getFullYear(), now.getMonth(), 1);
                }
                const paymentDueDate = new Date(safeDueDate.getFullYear(), safeDueDate.getMonth(), 1);
                const onTime = paidAtDate <= paymentDueDate ? 'On Time' : 'Late';
                const payment = {
                  id: `${tenant.tenantId}_${safeDueDate.toISOString()}`,
                  amount: property.rent,
                  month: safeDueDate.toLocaleString('default', { month: 'long', year: 'numeric' }),
                  paidAt: paidAtDate.toISOString(),
                  tenantId: tenant.tenantId,
                  propertyId: property.propertyId,
                  landlordId: landlord.landlordId,
                  status: 'completed',
                  onTime,
                };
                // Save to AsyncStorage
                const paymentsRaw = await AsyncStorage.getItem("@rent_payments");
                const payments = paymentsRaw ? JSON.parse(paymentsRaw) : [];
                payments.push(payment);
                await AsyncStorage.setItem("@rent_payments", JSON.stringify(payments));
                // Update to next month's due date
                const nextDue = new Date(dueDate);
                nextDue.setMonth(nextDue.getMonth() + 1);
                setDueDate(nextDue);
                const now = new Date();
                const diff = Math.ceil((nextDue.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                setDaysUntilDue(diff);
                // Show success alert
                Alert.alert('Success', 'Your landlord has been notified of your rent payment.');
              } catch (error) {
                console.error("Error saving rent payment:", error);
              }
            },
          },
        ]
      );
    };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <PageHeader title="Rent Payment" showBackButton={true} />
        <Text style={styles.infoText}>Loading rent payment details...</Text>
      </View>
    );
  }

  if (!tenant || !property || !landlord) {
    return (
      <View style={styles.container}>
        <PageHeader title="Rent Payment" showBackButton={true} />
        <Text style={styles.infoText}>Unable to load rent payment details.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f1f2f4" }}>
      <PageHeader title="Rent"/>
  
      <KeyboardAwareScrollView
        style={{ flex: 1, backgroundColor: "#f1f2f4" }}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={150}
        enableOnAndroid={true}
      >
      <View style={styles.section}>
        <Text style={styles.label}>Monthly Rent Amount:</Text>
        <Text style={styles.value}>${property.rent.toFixed(2)}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>Next Rent Payment Due:</Text>
        {dueDate && (
          <>
            <Text style={styles.value}>
              Due on {dueDate.getDate()} {dueDate.toLocaleString('default', { month: 'long' })} {dueDate.getFullYear()} ({daysUntilDue} days left)
            </Text>
            <Text style={styles.lateWarning}>
              If rent is not paid by the due date, it will be considered late.
            </Text>
            <Pressable style={styles.payButton} onPress={handlePaidRent}>
              <Text style={styles.payButtonText}>I Paid My Rent</Text>
            </Pressable>
          </>
        )}
  </View>
  <View style={styles.section}>
        <Text style={styles.label}>Payment Method:</Text>
        <Text style={styles.value}>{landlord.payment_type ? landlord.payment_type : 'Not specified'}</Text>
      </View>
      {landlord.payment_description && (
        <View style={styles.section}>
          <Text style={styles.label}>Payment Instructions:</Text>
          <Text style={styles.value}>{landlord.payment_description}</Text>
        </View>
      )}
      <View style={styles.section}>
        <Text style={styles.infoText}>
          Please follow the instructions above to pay your rent. If you have any questions, contact your landlord.
        </Text>
      </View>

      {/* Payment History Section */}
      <View style={styles.section}>
        <Text style={styles.label}>Payment History</Text>
        {paymentHistory.length === 0 ? (
          <Text style={styles.infoText}>No payments yet.</Text>
        ) : (
          paymentHistory.map((payment, idx) => {
            const paidDate = new Date(payment.paidAt);
            // Ensure unique key: if duplicate id, append idx
            let key = payment.id;
            if (paymentHistory.filter(p => p.id === payment.id).length > 1) {
              key = `${payment.id}_${idx}`;
            }
            return (
              <View key={key} style={styles.paymentRow}>
                <Text style={styles.paymentText}>
                  {payment.month}: ${payment.amount.toFixed(2)}
                </Text>
                <Text style={[styles.paymentText, { color: payment.onTime === 'On Time' ? '#10b981' : '#dc2626' }]}> 
                  {payment.onTime}
                </Text>
                <Text style={styles.paymentDate}>
                  Paid: {paidDate.toLocaleDateString()} {paidDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            );
          })
        )}
      </View>
      </KeyboardAwareScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  section: {
    marginVertical: 16,
    padding: 16,
    backgroundColor: '#f3f4f6',
    borderRadius: 5,
  },
  label: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: '#374151',
  },
  paymentRow: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  paymentText: {
    fontSize: 15,
    fontWeight: '500',
  },
  paymentDate: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  infoText: {
    fontSize: 15,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
  },
  lateWarning: {
    fontSize: 14,
    color: '#dc2626',
    marginTop: 6,
    fontWeight: '500',
  },
  payButton: {
    marginTop: 14,
    backgroundColor: '#10b981',
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: 'center',
  },
  payButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default TenantRentScreen;
