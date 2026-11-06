import { create } from 'zustand';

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

export const useEmergencyContactsStore = create<EmergencyContactsState>((set) => ({
  contacts: [],
  addContact: (contact) =>
    set((state) => ({
      contacts: [...state.contacts, { ...contact, id: Date.now().toString() }],
    })),
  updateContact: (id, contact) =>
    set((state) => ({
      contacts: state.contacts.map((c) => (c.id === id ? { ...contact, id } : c)),
    })),
  removeContact: (id) => set((state) => ({ contacts: state.contacts.filter((c) => c.id !== id) })),
  resetContacts: () => set({ contacts: [] }),
}));
