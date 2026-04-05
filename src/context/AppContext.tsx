
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Customer, MilkEntry, Farmer, FarmerMilkEntry } from '@/lib/types';
import { translations, Language } from '@/lib/i18n';
import * as db from '@/lib/db';

interface AppContextType {
  customers: Customer[];
  entries: MilkEntry[];
  farmers: Farmer[];
  farmerEntries: FarmerMilkEntry[];
  addCustomer: (customer: Omit<Customer, 'id'>) => void;
  updateCustomer: (customer: Customer) => void;
  deleteCustomer: (id: string) => void;
  addOrUpdateEntry: (entry: Omit<MilkEntry, 'id' | 'total'>) => void;
  getEntry: (customerId: string, date: string) => MilkEntry | undefined;
  getCustomerById: (id: string) => Customer | undefined;
  addFarmer: (farmer: Omit<Farmer, 'id'>) => void;
  updateFarmer: (farmer: Farmer) => void;
  deleteFarmer: (id: string) => void;
  addOrUpdateFarmerEntry: (entry: Omit<FarmerMilkEntry, 'id' | 'total'>) => void;
  getFarmerEntry: (farmerId: string, date: string) => FarmerMilkEntry | undefined;
  getFarmerById: (id: string) => Farmer | undefined;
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
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [farmerEntries, setFarmerEntries] = useState<FarmerMilkEntry[]>([]);
  const [language, setLanguageState] = useState<Language>('en');
  const [inAppRemindersEnabled, setInAppRemindersEnabledState] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    async function loadData() {
      if (typeof window !== 'undefined') {
        const [
          storedCustomers, 
          storedEntries, 
          storedFarmers,
          storedFarmerEntries,
          storedLanguage, 
          storedRemindersEnabled
        ] = await Promise.all([
          db.get<Customer[]>('customers'),
          db.get<MilkEntry[]>('entries'),
          db.get<Farmer[]>('farmers'),
          db.get<FarmerMilkEntry[]>('farmerEntries'),
          db.get<Language>('language'),
          db.get<boolean>('inAppRemindersEnabled')
        ]);

        setCustomers(storedCustomers || []);
        setEntries(storedEntries || []);
        setFarmers(storedFarmers || []);
        setFarmerEntries(storedFarmerEntries || []);
        setLanguageState(storedLanguage || 'en');
        setInAppRemindersEnabledState(storedRemindersEnabled ?? true);
        setIsDataLoaded(true);
      }
    }
    loadData();
  }, []);

  useEffect(() => { if (isDataLoaded) db.set('customers', customers); }, [customers, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('entries', entries); }, [entries, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('farmers', farmers); }, [farmers, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('farmerEntries', farmerEntries); }, [farmerEntries, isDataLoaded]);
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
      const entryDate = entryData.date;
      const existingEntryIndex = prevEntries.findIndex(e => e.customerId === entryData.customerId && e.date === entryDate);
      const total = (entryData.cowQuantity * entryData.cowRate) + (entryData.buffaloQuantity * entryData.buffaloRate);
      if (existingEntryIndex > -1) {
        const updatedEntries = [...prevEntries];
        const existingEntry = updatedEntries[existingEntryIndex];
        updatedEntries[existingEntryIndex] = { ...existingEntry, ...entryData, total };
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

  const addFarmer = useCallback((farmer: Omit<Farmer, 'id'>) => {
    const newFarmer = { ...farmer, id: crypto.randomUUID() };
    setFarmers(prev => [...prev, newFarmer]);
  }, []);

  const updateFarmer = useCallback((updatedFarmer: Farmer) => {
    setFarmers(prev => prev.map(f => f.id === updatedFarmer.id ? updatedFarmer : f));
  }, []);

  const deleteFarmer = useCallback((id: string) => {
    setFarmers(prev => prev.filter(f => f.id !== id));
    setFarmerEntries(prev => prev.filter(e => e.farmerId !== id));
  }, []);

  const addOrUpdateFarmerEntry = useCallback((entryData: Omit<FarmerMilkEntry, 'id' | 'total'>) => {
    setFarmerEntries(prevEntries => {
      const entryDate = entryData.date;
      const existingEntryIndex = prevEntries.findIndex(e => e.farmerId === entryData.farmerId && e.date === entryDate);
      const total = (entryData.cowQuantity * entryData.cowRate) + (entryData.buffaloQuantity * entryData.buffaloRate);
      if (existingEntryIndex > -1) {
        const updatedEntries = [...prevEntries];
        const existingEntry = updatedEntries[existingEntryIndex];
        updatedEntries[existingEntryIndex] = { ...existingEntry, ...entryData, total };
        return updatedEntries;
      } else {
        return [...prevEntries, { ...entryData, id: crypto.randomUUID(), total }];
      }
    });
  }, []);

  const getFarmerEntry = useCallback((farmerId: string, date: string): FarmerMilkEntry | undefined => {
    return farmerEntries.find(e => e.farmerId === farmerId && e.date === date);
  }, [farmerEntries]);

  const getFarmerById = useCallback((id: string) => {
    return farmers.find(f => f.id === id);
  }, [farmers]);

  const setLanguage = useCallback((lang: Language) => { setLanguageState(lang); }, []);
  const setInAppRemindersEnabled = useCallback((enabled: boolean) => { setInAppRemindersEnabledState(enabled); }, []);

  const t = useCallback((key: keyof typeof translations.en) => {
    return translations[language]?.[key] || translations.en[key];
  }, [language]);
  
  const exportBackup = useCallback(() => {
    const backupData = { customers, entries, farmers, farmerEntries, language, inAppRemindersEnabled };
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
  }, [customers, entries, farmers, farmerEntries, language, inAppRemindersEnabled]);

  const restoreBackup = useCallback((backupData: any): boolean => {
    try {
      if (backupData && Array.isArray(backupData.customers) && Array.isArray(backupData.entries)) {
        setCustomers(backupData.customers);
        setEntries(backupData.entries);
        setFarmers(backupData.farmers || []);
        setFarmerEntries(backupData.farmerEntries || []);
        setLanguageState((backupData.language && (backupData.language === 'en' || backupData.language === 'hi')) ? backupData.language : 'en');
        setInAppRemindersEnabledState(backupData.inAppRemindersEnabled ?? true);
        
        db.set('customers', backupData.customers);
        db.set('entries', backupData.entries);
        db.set('farmers', backupData.farmers || []);
        db.set('farmerEntries', backupData.farmerEntries || []);
        db.set('language', (backupData.language && (backupData.language === 'en' || backupData.language === 'hi')) ? backupData.language : 'en');
        db.set('inAppRemindersEnabled', backupData.inAppRemindersEnabled ?? true);

        return true;
      }
      return false;
    } catch (error) {
      console.error("Error restoring backup:", error);
      return false;
    }
  }, []);

  if (!isDataLoaded) return null;

  return (
    <AppContext.Provider value={{ customers, entries, farmers, farmerEntries, addCustomer, updateCustomer, deleteCustomer, addOrUpdateEntry, getEntry, getCustomerById, addFarmer, updateFarmer, deleteFarmer, addOrUpdateFarmerEntry, getFarmerEntry, getFarmerById, language, setLanguage, t, exportBackup, restoreBackup, inAppRemindersEnabled, setInAppRemindersEnabled }}>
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
