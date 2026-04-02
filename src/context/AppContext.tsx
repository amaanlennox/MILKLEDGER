"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Customer, MilkEntry, MilkType } from '@/lib/types';
import { translations, Language } from '@/lib/i18n';
import { format } from 'date-fns';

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
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const getFromStorage = <T,>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') {
    return defaultValue;
  }
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage key “${key}”:`, error);
    return defaultValue;
  }
};

const setToStorage = <T,>(key: string, value: T) => {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing to localStorage key “${key}”:`, error);
    }
  }
};

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [entries, setEntries] = useState<MilkEntry[]>([]);
  const [language, setLanguageState] = useState<Language>('en');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setCustomers(getFromStorage('customers', []));
    setEntries(getFromStorage('entries', []));
    setLanguageState(getFromStorage('language', 'en'));
    setIsMounted(true);
  }, []);

  useEffect(() => { if (isMounted) setToStorage('customers', customers); }, [customers, isMounted]);
  useEffect(() => { if (isMounted) setToStorage('entries', entries); }, [entries, isMounted]);
  useEffect(() => { if (isMounted) setToStorage('language', language); }, [language, isMounted]);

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

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = useCallback((key: keyof typeof translations.en) => {
    return translations[language]?.[key] || translations.en[key];
  }, [language]);
  
  const exportBackup = () => {
    const backupData = {
      customers,
      entries,
      language,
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
  };

  const restoreBackup = (backupData: any): boolean => {
    try {
      if (backupData && Array.isArray(backupData.customers) && Array.isArray(backupData.entries)) {
        setCustomers(backupData.customers);
        setEntries(backupData.entries);
        if (backupData.language && (backupData.language === 'en' || backupData.language === 'hi')) {
          setLanguageState(backupData.language);
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error restoring backup:", error);
      return false;
    }
  };


  if (!isMounted) {
    return null; // or a loading spinner
  }

  return (
    <AppContext.Provider value={{ customers, entries, addCustomer, updateCustomer, deleteCustomer, addOrUpdateEntry, getEntry, getCustomerById, language, setLanguage, t, exportBackup, restoreBackup }}>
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
