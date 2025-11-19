import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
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
  removeSignal: (id: string) => void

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

  // Cache timestamps
  lastFetch: {
    signals: number
    strategies: number
    charts: number
  }
  setLastFetch: (key: keyof AppState['lastFetch'], timestamp: number) => void
}

export const useStore = create<AppState>()(
  devtools(
    persist(
      (set) => ({
        // User
        user: null,
        setUser: (user) => set({ user }, false, 'setUser'),

        // Signals
        signals: [],
        setSignals: (signals) => set({ signals }, false, 'setSignals'),
        addSignal: (signal) =>
          set(
            (state) => ({ signals: [signal, ...state.signals] }),
            false,
            'addSignal'
          ),
        updateSignal: (id, updates) =>
          set(
            (state) => ({
              signals: state.signals.map((s) =>
                s.id === id ? { ...s, ...updates } : s
              ),
            }),
            false,
            'updateSignal'
          ),
        removeSignal: (id) =>
          set(
            (state) => ({
              signals: state.signals.filter((s) => s.id !== id),
            }),
            false,
            'removeSignal'
          ),

        // Strategies
        strategies: [],
        setStrategies: (strategies) =>
          set({ strategies }, false, 'setStrategies'),

        // Charts
        charts: [],
        setCharts: (charts) => set({ charts }, false, 'setCharts'),
        addChart: (chart) =>
          set(
            (state) => ({ charts: [chart, ...state.charts] }),
            false,
            'addChart'
          ),

        // UI State
        sidebarOpen: true,
        setSidebarOpen: (open) => set({ sidebarOpen: open }, false, 'setSidebarOpen'),

        // Loading
        loading: {
          signals: false,
          strategies: false,
          charts: false,
        },
        setLoading: (key, value) =>
          set(
            (state) => ({
              loading: { ...state.loading, [key]: value },
            }),
            false,
            'setLoading'
          ),

        // Realtime
        realtimeConnected: false,
        setRealtimeConnected: (connected) =>
          set({ realtimeConnected: connected }, false, 'setRealtimeConnected'),

        // Cache timestamps
        lastFetch: {
          signals: 0,
          strategies: 0,
          charts: 0,
        },
        setLastFetch: (key, timestamp) =>
          set(
            (state) => ({
              lastFetch: { ...state.lastFetch, [key]: timestamp },
            }),
            false,
            'setLastFetch'
          ),
      }),
      {
        name: 'lasy-app-storage',
        partialize: (state) => ({
          user: state.user,
          sidebarOpen: state.sidebarOpen,
          lastFetch: state.lastFetch,
        }),
      }
    ),
    { name: 'LasyAppStore' }
  )
)

