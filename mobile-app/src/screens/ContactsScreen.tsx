import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  FlatList,
  Keyboard,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import api, { ApiResponse } from '../api/apiClient';
import { maskPhoneNumber, validatePhoneNumber } from '../utils/phoneMask';

// Types
interface EmergencyContact {
  id: string;
  slot: 'PRIMARY' | 'SECONDARY';
  name: string;
  mobileNumber: string;
  maskedMobile: string;
}

export default function ContactsScreen() {
  const { token } = useAuth();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [form, setForm] = useState({ slot: 'primary', name: '', mobileNumber: '' });
  const [error, setError] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const navigation = useNavigation();

  const loadContacts = async () => {
    try {
      const res = await api.get('/contacts');
      const data = res.data?.data || [];
      setContacts(data as EmergencyContact[]);
    } catch (err: any) {
      console.error('Failed to load contacts', err);
    }
  };

  useEffect(() => {
    loadContacts();
  }, [token]);

  const saveContact = async () => {
    setError('');

    if (!form.name.trim() || !form.mobileNumber.trim()) {
      setError('Name and mobile number are required');
      return;
    }

    if (!validatePhoneNumber(form.mobileNumber)) {
      setError('Invalid phone number format. Use E.164 format (e.g., +911234567890)');
      return;
    }

    setIsSaving(true);
    try {
      const res = await api.put(`/contacts/${form.slot}`, {
        name: form.name,
        mobileNumber: form.mobileNumber,
      });
      const json = res.data;

      if (res.status >= 200 && res.status < 300) {
        setForm({ slot: 'primary', name: '', mobileNumber: '' });
        setError('');
        loadContacts();
      } else {
        setError(json.error?.message || 'Failed to save contact');
      }
    } catch (err: any) {
      setError('Failed to save contact: ' + (err.message || 'Unknown error'));
    } finally {
      setIsSaving(false);
      Keyboard.dismiss();
    }
  };

  const removeContact = async (slot: 'PRIMARY' | 'SECONDARY') => {
    Alert.alert(
      'Delete contact',
      `Are you sure you want to delete the ${slot.toLowerCase()} contact?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/contacts/${slot.toLowerCase()}`);
              setError('');
              loadContacts();
            } catch (err: any) {
              setError('Failed to delete contact: ' + (err.message || 'Unknown error'));
            }
          },
        },
      ]
    );
  };

  const formatMaskedNumber = (mobileNumber: string): string => {
    return maskPhoneNumber(mobileNumber);
  };

  const handleSlotChange = (slot: 'PRIMARY' | 'SECONDARY') => {
    setForm({ ...form, slot });
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Emergency Contacts</Text>
        <Text style={styles.headerSub}>Manage the two contacts notified in case of a gas leak.</Text>
      </View>

      <View style={styles.formSection}>
        <Text style={styles.formLabel}>Add / Update Contact</Text>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Slot</Text>
          <View style={styles.formControl}>
            <TextInput
              value={form.slot}
              onChangeText={(text: string) => {
                if (text === 'primary' || text === 'secondary') {
                  setForm({ ...form, slot: text });
                }
              }}
              placeholder="primary or secondary"
              style={styles.input}
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Name</Text>
          <TextInput
            value={form.name}
            onChangeText={(text: string) => setForm({ ...form, name: text })}
            placeholder="Contact name"
            style={styles.input}
            required
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Mobile Number</Text>
          <TextInput
            value={form.mobileNumber}
            onChangeText={(text: string) => setForm({ ...form, mobileNumber: text })}
            placeholder="+911234567890"
            style={styles.input}
            keyboardType="phone-pad"
            autoCapitalize="none"
            autoCompleteType="off"
            returnKeyType="done"
          />
          {error && <Text style={styles.formError}>{error}</Text>}
        </View>

        <View style={styles.formActions}>
          <TouchableOpacity onPress={saveContact} disabled={isSaving}>
            <Text style={styles.saveButton}>
              {isSaving ? 'Saving...' : 'Save Contact'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Saved Contacts</Text>

        {contacts.length === 0 ? (
          <Text style={styles.emptyState}>No emergency contacts yet.</Text>
        ) : (
          <FlatList
            data={contacts}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.contactItem}>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactName}>{item.name}</Text>
                  <Text style={styles.contactMasked}>
                    {formatMaskedNumber(item.mobileNumber)} ·
                    <Text style={styles.contactSlot}>{item.slot}</Text>
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.contactDeleteBtn}
                  onPress={() => removeContact(item.slot)}
                >
                  <Text style={styles.contactDeleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
            )}
            contentContainerStyle={styles.contactFlatList}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  headerSub: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  formSection: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 8,
  },
  formGroup: {
    marginBottom: 16,
  },
  formControl: {
    marginTop: 4,
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    backgroundColor: '#fafafa',
    color: '#0f172a',
  },
  formError: {
    color: '#dc2626',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  formActions: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  saveButton: {
    marginRight: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#0891b2',
    borderRadius: 8,
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  contactSection: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 12,
  },
  emptyState: {
    color: '#64748b',
    padding: 20,
    textAlign: 'center',
  },
  contactItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    flex: 1,
  },
  contactMasked: {
    color: '#64748b',
    fontSize: 14,
    marginLeft: 8,
  },
  contactSlot: {
    color: '#0891b2',
    fontSize: 12,
    marginLeft: 4,
  },
  contactDeleteBtn: {
    marginLeft: 16,
    padding: 8,
    backgroundColor: '#fef2f2',
    borderRadius: 6,
  },
  contactDeleteText: {
    color: '#dc2626',
    fontSize: 12,
  },
  contactFlatList: {
    paddingBottom: 20,
  },
});