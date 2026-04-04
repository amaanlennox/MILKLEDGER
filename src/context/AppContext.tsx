
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Customer, MilkEntry } from '@/lib/types';
import { translations, Language } from '@/lib/i18n';
import * as db from '@/lib/db';

interface AppContextType {
  customers: Customer[];
  entries: MilkEntry[];
  addCustomer: (customer: Omit<Customer, 'id'>) => void;
  updateCustomer: (customer: Customer) => void;
  deleteCustomer: (id: string) => void;
  addOrUpdateEntry: (entry: Omit<MilkEntry, 'id' | 'total'>) => void;
  getEntry: (customerId: string, date: string) => MilkEntry | undefined;
  getCustomerById: (id: string) => Customer | undefined;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations.en) => string;
  exportBackup: () => void;
  restoreBackup: (backupData: any) => boolean;
  inAppRemindersEnabled: boolean;
  setInAppRemindersEnabled: (enabled: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [entries, setEntries] = useState<MilkEntry[]>([]);
  const [language, setLanguageState] = useState<Language>('en');
  const [inAppRemindersEnabled, setInAppRemindersEnabledState] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    async function loadData() {
      if (typeof window !== 'undefined') {
        const [storedCustomers, storedEntries, storedLanguage, storedRemindersEnabled] = await Promise.all([
          db.get<Customer[]>('customers'),
          db.get<MilkEntry[]>('entries'),
          db.get<Language>('language'),
          db.get<boolean>('inAppRemindersEnabled')
        ]);

        setCustomers(storedCustomers || []);
        setEntries(storedEntries || []);
        setLanguageState(storedLanguage || 'en');
        setInAppRemindersEnabledState(storedRemindersEnabled ?? true); // Default to true
        setIsDataLoaded(true);
      }
    }
    loadData();
  }, []);

  useEffect(() => { if (isDataLoaded) db.set('customers', customers); }, [customers, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('entries', entries); }, [entries, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('language', language); }, [language, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('inAppRemindersEnabled', inAppRemindersEnabled); }, [inAppRemindersEnabled, isDataLoaded]);


  const addCustomer = useCallback((customer: Omit<Customer, 'id'>) => {
    const newCustomer = { ...customer, id: crypto.randomUUID() };
    setCustomers(prev => [...prev, newCustomer]);
  }, []);

  const updateCustomer = useCallback((updatedCustomer: Customer) => {
    setCustomers(prev => prev.map(c => c.id === updatedCustomer.id ? updatedCustomer : c));
  }, []);

  const deleteCustomer = useCallback((id: string) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
    setEntries(prev => prev.filter(e => e.customerId !== id));
  }, []);

  const addOrUpdateEntry = useCallback((entryData: Omit<MilkEntry, 'id' | 'total'>) => {
    setEntries(prevEntries => {
      const entryDate = entryData.date; // Expects "yyyy-MM-dd"
      const existingEntryIndex = prevEntries.findIndex(e => e.customerId === entryData.customerId && e.date === entryDate);
      
      const total = (entryData.cowQuantity * entryData.cowRate) + (entryData.buffaloQuantity * entryData.buffaloRate);

      if (existingEntryIndex > -1) {
        const updatedEntries = [...prevEntries];
        updatedEntries[existingEntryIndex] = { ...updatedEntries[existingEntryIndex], ...entryData, total };
        return updatedEntries;
      } else {
        return [...prevEntries, { ...entryData, id: crypto.randomUUID(), total }];
      }
    });
  }, []);

  const getEntry = useCallback((customerId: string, date: string): MilkEntry | undefined => {
    return entries.find(e => e.customerId === customerId && e.date === date);
  }, [entries]);
  
  const getCustomerById = useCallback((id: string) => {
    return customers.find(c => c.id === id);
  }, [customers]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const setInAppRemindersEnabled = useCallback((enabled: boolean) => {
    setInAppRemindersEnabledState(enabled);
  }, []);

  const t = useCallback((key: keyof typeof translations.en) => {
    return translations[language]?.[key] || translations.en[key];
  }, [language]);
  
  const exportBackup = useCallback(() => {
    const backupData = {
      customers,
      entries,
      language,
      inAppRemindersEnabled,
    };
    const jsonString = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `milk-diary-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [customers, entries, language, inAppRemindersEnabled]);

  const restoreBackup = useCallback((backupData: any): boolean => {
    try {
      if (backupData && Array.isArray(backupData.customers) && Array.isArray(backupData.entries)) {
        const newCustomers = backupData.customers;
        const newEntries = backupData.entries;
        const newLanguage = (backupData.language && (backupData.language === 'en' || backupData.language === 'hi')) ? backupData.language : 'en';
        const newInAppRemindersEnabled = backupData.inAppRemindersEnabled ?? true;

        // Set state
        setCustomers(newCustomers);
        setEntries(newEntries);
        setLanguageState(newLanguage);
        setInAppRemindersEnabledState(newInAppRemindersEnabled);
        
        // Persist to IndexedDB
        db.set('customers', newCustomers);
        db.set('entries', newEntries);
        db.set('language', newLanguage);
        db.set('inAppRemindersEnabled', newInAppRemindersEnabled);

        return true;
      }
      return false;
    } catch (error) {
      console.error("Error restoring backup:", error);
      return false;
    }
  }, []);


  if (!isDataLoaded) {
    return null; // or a loading spinner
  }

  return (
    <AppContext.Provider value={{ customers, entries, addCustomer, updateCustomer, deleteCustomer, addOrUpdateEntry, getEntry, getCustomerById, language, setLanguage, t, exportBackup, restoreBackup, inAppRemindersEnabled, setInAppRemindersEnabled }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
