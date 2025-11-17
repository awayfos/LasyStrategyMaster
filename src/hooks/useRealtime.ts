import { useEffect } from 'react'
import { useStore } from '@/store/useStore'
import { createWebSocketClient } from '@/config/websocket'
import type { Signal } from '@/types'

export function useRealtime() {
  const { setRealtimeConnected, addSignal, updateSignal } = useStore()
  const connected = useStore((state) => state.realtimeConnected)

  useEffect(() => {
    const ws = createWebSocketClient()

    ws.connect()
      .then(() => {
        setRealtimeConnected(true)
        console.log('Realtime connected')
      })
      .catch((error) => {
        console.error('Failed to connect to WebSocket:', error)
        setRealtimeConnected(false)
      })

    // Subscribe to signal updates
    const unsubscribeSignal = ws.subscribe('signal', (payload: Signal) => {
      if (payload.id) {
        // Check if signal exists
        const existing = useStore.getState().signals.find((s) => s.id === payload.id)
        if (existing) {
          updateSignal(payload.id, payload)
        } else {
          addSignal(payload)
        }
      }
    })

    // Subscribe to accuracy updates
    const unsubscribeAccuracy = ws.subscribe('accuracy', (payload: any) => {
      console.log('Accuracy update:', payload)
      // Handle accuracy updates
    })

    return () => {
      unsubscribeSignal()
      unsubscribeAccuracy()
      ws.disconnect()
      setRealtimeConnected(false)
    }
  }, [setRealtimeConnected, addSignal, updateSignal])

  return { connected }
}

