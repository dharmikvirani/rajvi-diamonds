'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { trackAnalyticsEvent } from '@/lib/analytics';

export interface InquiryShortlistItem {
  id: string;
  diamondId: string;
  slug: string;
  diamondName: string;
  collectionName: string;
  imageUrl: string;
  productUrl: string;
  availableSizes: string[];
  availableColors: string[];
  availableClarities: string[];
  selectedSize: string;
  customSize: string;
  color: string;
  clarity: string;
  quantity: number;
  additionalRequirements: string;
}

export type AddShortlistItemPayload = Omit<InquiryShortlistItem, 'id'>;

interface InquiryShortlistContextValue {
  items: InquiryShortlistItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (item: AddShortlistItemPayload) => void;
  updateItem: (id: string, patch: Partial<InquiryShortlistItem>) => void;
  removeItem: (id: string) => void;
  clearList: () => void;
  totalItemsCount: number;
}

const STORAGE_KEY = 'rajvi_inquiry_shortlist_v1';

const InquiryShortlistContext = createContext<InquiryShortlistContextValue | null>(null);

export function InquiryShortlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<InquiryShortlistItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write errors
    }
  }, [items, isHydrated]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);

  const addItem = useCallback((payload: AddShortlistItemPayload) => {
    const safeQuantity =
      Number.isFinite(payload.quantity) && payload.quantity >= 1
        ? Math.floor(payload.quantity)
        : 1;

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (existing) =>
          existing.diamondId === payload.diamondId &&
          existing.selectedSize === payload.selectedSize &&
          existing.customSize.trim().toLowerCase() === payload.customSize.trim().toLowerCase() &&
          existing.color.toLowerCase() === payload.color.toLowerCase() &&
          existing.clarity.toLowerCase() === payload.clarity.toLowerCase()
      );

      if (existingIndex >= 0) {
        const next = [...prev];
        const current = next[existingIndex];
        next[existingIndex] = {
          ...current,
          quantity: current.quantity + safeQuantity,
          additionalRequirements:
            payload.additionalRequirements.trim() || current.additionalRequirements,
        };
        return next;
      }

      const newId = `${payload.diamondId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      return [...prev, { ...payload, quantity: safeQuantity, id: newId }];
    });

    trackAnalyticsEvent('add_to_inquiry', {
      diamond_name: payload.diamondName,
      collection: payload.collectionName || undefined,
      quantity: safeQuantity,
    });
  }, []);

  const updateItem = useCallback((id: string, patch: Partial<InquiryShortlistItem>) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextQty =
          patch.quantity !== undefined
            ? Math.max(1, Math.floor(Number(patch.quantity) || 1))
            : item.quantity;
        return { ...item, ...patch, quantity: nextQty };
      })
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        trackAnalyticsEvent('remove_from_inquiry', {
          diamond_name: target.diamondName,
        });
      }
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const clearList = useCallback(() => {
    setItems([]);
  }, []);

  return (
    <InquiryShortlistContext.Provider
      value={{
        items,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        toggleDrawer,
        addItem,
        updateItem,
        removeItem,
        clearList,
        totalItemsCount: items.length,
      }}
    >
      {children}
    </InquiryShortlistContext.Provider>
  );
}

export function useInquiryShortlist(): InquiryShortlistContextValue {
  const ctx = useContext(InquiryShortlistContext);
  if (!ctx) {
    throw new Error('useInquiryShortlist must be used within InquiryShortlistProvider');
  }
  return ctx;
}
