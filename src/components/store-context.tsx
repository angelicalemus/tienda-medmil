"use client";

import { createContext, useCallback, useContext } from "react";
import { WHATSAPP_NUMBER, whatsappUrl } from "@/lib/config";
import type { StoreSettings } from "@/lib/types";

const StoreContext = createContext<StoreSettings>({ whatsapp_number: WHATSAPP_NUMBER, announcement: null, next_order_date: null });

export function StoreProvider({ settings, children }: { settings: StoreSettings; children: React.ReactNode }) {
  return <StoreContext.Provider value={settings}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);

export function useWhatsApp() {
  const { whatsapp_number } = useStore();
  return useCallback((text: string) => whatsappUrl(text, whatsapp_number), [whatsapp_number]);
}
