import { create } from 'zustand'

interface PaywallStore {
  isOpen: boolean
  triggerSource: string | null
  openPaywall: (source?: string) => void
  closePaywall: () => void
}

export const usePaywall = create<PaywallStore>((set: any) => ({
  isOpen: false,
  triggerSource: null,
  openPaywall: (source = 'direct') => set({ isOpen: true, triggerSource: source }),
  closePaywall: () => set({ isOpen: false, triggerSource: null }),
}))
