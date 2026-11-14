import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

/**
 * Contacts are personal data: kept in the OS keychain/keystore on device
 * (localStorage on web, where SecureStore is unavailable). Signing out resets
 * the store, which also clears the saved copy.
 */
const deviceStorage: StateStorage =
  Platform.OS === 'web'
    ? {
        getItem: (key) => globalThis.localStorage?.getItem(key) ?? null,
        setItem: (key, value) => globalThis.localStorage?.setItem(key, value),
        removeItem: (key) => globalThis.localStorage?.removeItem(key),
      }
    : {
        getItem: (key) => SecureStore.getItemAsync(key),
        setItem: (key, value) => SecureStore.setItemAsync(key, value),
        removeItem: (key) => SecureStore.deleteItemAsync(key),
      };

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

export type EmergencyContactInput = Omit<EmergencyContact, 'id'>;

interface EmergencyContactsState {
  contacts: EmergencyContact[];
  addContact: (contact: EmergencyContactInput) => void;
  updateContact: (id: string, contact: EmergencyContactInput) => void;
  removeContact: (id: string) => void;
  resetContacts: () => void;
}

export const useEmergencyContactsStore = create<EmergencyContactsState>()(
  persist(
    (set) => ({
      contacts: [],
      addContact: (contact) =>
        set((state) => ({
          contacts: [...state.contacts, { ...contact, id: Date.now().toString() }],
        })),
      updateContact: (id, contact) =>
        set((state) => ({
          contacts: state.contacts.map((c) => (c.id === id ? { ...contact, id } : c)),
        })),
      removeContact: (id) =>
        set((state) => ({ contacts: state.contacts.filter((c) => c.id !== id) })),
      resetContacts: () => set({ contacts: [] }),
    }),
    {
      // SecureStore keys allow only [A-Za-z0-9._-].
      name: 'routeshare.emergency-contacts',
      storage: createJSONStorage(() => deviceStorage),
      partialize: (state) => ({ contacts: state.contacts }),
    },
  ),
);
