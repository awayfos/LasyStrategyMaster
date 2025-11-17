import { create } from 'zustand'
import type { User, Signal, Strategy, Chart } from '@/types'

interface AppState {
  // User
  user: User | null
  setUser: (user: User | null) => void

  // Signals
  signals: Signal[]
  setSignals: (signals: Signal[]) => void
  addSignal: (signal: Signal) => void
  updateSignal: (id: string, updates: Partial<Signal>) => void

  // Strategies
  strategies: Strategy[]
  setStrategies: (strategies: Strategy[]) => void

  // Charts
  charts: Chart[]
  setCharts: (charts: Chart[]) => void
  addChart: (chart: Chart) => void

  // UI State
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void

  // Loading states
  loading: {
    signals: boolean
    strategies: boolean
    charts: boolean
  }
  setLoading: (key: keyof AppState['loading'], value: boolean) => void

  // Realtime
  realtimeConnected: boolean
  setRealtimeConnected: (connected: boolean) => void
}

export const useStore = create<AppState>((set) => ({
  // User
  user: null,
  setUser: (user) => set({ user }),

  // Signals
  signals: [],
  setSignals: (signals) => set({ signals }),
  addSignal: (signal) => set((state) => ({ signals: [signal, ...state.signals] })),
  updateSignal: (id, updates) =>
    set((state) => ({
      signals: state.signals.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    })),

  // Strategies
  strategies: [],
  setStrategies: (strategies) => set({ strategies }),

  // Charts
  charts: [],
  setCharts: (charts) => set({ charts }),
  addChart: (chart) => set((state) => ({ charts: [chart, ...state.charts] })),

  // UI State
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  // Loading
  loading: {
    signals: false,
    strategies: false,
    charts: false,
  },
  setLoading: (key, value) =>
    set((state) => ({
      loading: { ...state.loading, [key]: value },
    })),

  // Realtime
  realtimeConnected: false,
  setRealtimeConnected: (connected) => set({ realtimeConnected: connected }),
}))

