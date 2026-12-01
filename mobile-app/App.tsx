import 'react-native-gesture-handler';

import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import RootNavigator from './src/navigation/RootNavigator';
import { AuthProvider } from './src/context/AuthContext';
import api from './src/api/apiClient';

const PUSH_IDENTITY_KEY = 'push_contact_identity';

interface PushIdentity {
  name: string;
  mobileNumber: string;
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [identity, setIdentity] = useState<PushIdentity | null>(null);
  const [identityLoaded, setIdentityLoaded] = useState(false);
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [identityError, setIdentityError] = useState('');
  const [savingIdentity, setSavingIdentity] = useState(false);

  useEffect(() => {
    let active = true;

    const loadIdentity = async () => {
      try {
        const savedIdentity = await SecureStore.getItemAsync(PUSH_IDENTITY_KEY);
        if (!active || !savedIdentity) return;

        const parsedIdentity = JSON.parse(savedIdentity) as PushIdentity;
        if (parsedIdentity.name && parsedIdentity.mobileNumber) {
          setIdentity(parsedIdentity);
          setName(parsedIdentity.name);
          setMobileNumber(parsedIdentity.mobileNumber);
        }
      } catch (error) {
        console.error('[Push] Failed to load saved contact identity:', error);
      } finally {
        if (active) setIdentityLoaded(true);
      }
    };

    void loadIdentity();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android' || !identity) return;

    let active = true;

    const syncPushToken = async (token: string) => {
      try {
        const response = await api.post('/notifications/register-device', {
          token,
          platform: 'android',
          name: identity.name,
          mobileNumber: identity.mobileNumber,
        });
        console.info('[Push] Backend registered device token', {
          registered: response.data?.data?.registered === true,
          matchedContact: Boolean(response.data?.data?.contactId),
        });
      } catch (error: any) {
        console.error('[Push] Backend device-token registration failed', {
          status: error.response?.status,
          code: error.response?.data?.error?.code,
          message: error.response?.data?.error?.message || error.message,
        });
        throw error;
      }
    };

    const registerForPushNotifications = async () => {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Default',
          importance: Notifications.AndroidImportance.MAX,
        });
      }

      let permission = await Notifications.getPermissionsAsync();
      if (permission.status !== 'granted') {
        permission = await Notifications.requestPermissionsAsync();
      }
      if (!active || permission.status !== 'granted') return;

      const deviceToken = await Notifications.getDevicePushTokenAsync();
      if (active) await syncPushToken(deviceToken.data);
    };

    const tokenListener = Notifications.addPushTokenListener((deviceToken: Notifications.DevicePushToken) => {
      if (active) {
        void syncPushToken(deviceToken.data).catch((error) => {
          console.error('Failed to sync refreshed push token:', error);
        });
      }
    });

    void registerForPushNotifications().catch((error) => {
      console.error('Failed to register for push notifications:', error);
    });

    return () => {
      active = false;
      tokenListener.remove();
    };
  }, [identity]);

  const saveIdentity = async () => {
    const normalizedName = name.trim().replace(/\s+/g, ' ');
    const normalizedMobileNumber = mobileNumber.trim();
    if (!normalizedName || !normalizedMobileNumber) {
      setIdentityError('Enter the contact name and mobile number.');
      return;
    }

    setSavingIdentity(true);
    setIdentityError('');
    try {
      const response = await api.get('/contacts');
      const contacts = response.data?.data || [];
      const normalizePhone = (value: string) => value.replace(/\D/g, '');
      const matches = contacts.filter((contact: { name: string; mobileNumber: string }) => (
        contact.name.trim().replace(/\s+/g, ' ').toLowerCase() === normalizedName.toLowerCase()
        && normalizePhone(contact.mobileNumber) === normalizePhone(normalizedMobileNumber)
      ));

      if (matches.length !== 1) {
        setIdentityError(matches.length
          ? 'More than one contact has these details. Make the saved contacts distinct first.'
          : 'These details do not match an emergency contact. Check the name and number in the dashboard.');
        return;
      }

      const matchedIdentity = {
        name: matches[0].name,
        mobileNumber: matches[0].mobileNumber,
      };
      await SecureStore.setItemAsync(PUSH_IDENTITY_KEY, JSON.stringify(matchedIdentity));
      setIdentity(matchedIdentity);
    } catch (error: any) {
      setIdentityError(error.response?.data?.error?.message || error.message || 'Could not verify this contact.');
    } finally {
      setSavingIdentity(false);
    }
  };

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <View style={styles.root}>
          {Platform.OS !== 'android' || (identityLoaded && identity) ? (
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          ) : !identityLoaded ? (
            <View style={styles.loading}>
              <ActivityIndicator color="#0891b2" />
            </View>
          ) : (
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.identityScreen}
            >
              <ScrollView contentContainerStyle={styles.identityContent} keyboardShouldPersistTaps="handled">
                <Text style={styles.identityTitle}>Connect this phone to a contact</Text>
                <Text style={styles.identityDescription}>
                  Enter the name and number exactly as saved in Emergency Contacts. This phone's newest push token will be matched to that contact.
                </Text>
                <Text style={styles.identityLabel}>Contact name</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Vasanth"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="words"
                  style={styles.identityInput}
                  accessibilityLabel="Emergency contact name"
                />
                <Text style={styles.identityLabel}>Mobile number</Text>
                <TextInput
                  value={mobileNumber}
                  onChangeText={setMobileNumber}
                  placeholder="e.g. +911234567890"
                  placeholderTextColor="#94a3b8"
                  keyboardType="phone-pad"
                  style={styles.identityInput}
                  accessibilityLabel="Emergency contact mobile number"
                />
                {identityError ? <Text style={styles.identityError}>{identityError}</Text> : null}
                <TouchableOpacity
                  onPress={saveIdentity}
                  disabled={savingIdentity}
                  style={[styles.identityButton, savingIdentity && styles.identityButtonDisabled]}
                >
                  <Text style={styles.identityButtonText}>
                    {savingIdentity ? 'Checking contact...' : 'Continue'}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </KeyboardAvoidingView>
          )}
          <StatusBar style="light" />
        </View>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f8fafc' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  identityScreen: { flex: 1 },
  identityContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  identityTitle: { color: '#0f172a', fontSize: 24, fontWeight: '700' },
  identityDescription: { color: '#475569', fontSize: 15, lineHeight: 22, marginTop: 10, marginBottom: 24 },
  identityLabel: { color: '#0f172a', fontSize: 14, fontWeight: '600', marginBottom: 6 },
  identityInput: {
    backgroundColor: '#ffffff',
    borderColor: '#cbd5e1',
    borderRadius: 8,
    borderWidth: 1,
    color: '#0f172a',
    fontSize: 16,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  identityError: { color: '#b91c1c', fontSize: 14, marginBottom: 12 },
  identityButton: { alignItems: 'center', backgroundColor: '#0891b2', borderRadius: 8, marginTop: 4, padding: 14 },
  identityButtonDisabled: { opacity: 0.6 },
  identityButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
});
