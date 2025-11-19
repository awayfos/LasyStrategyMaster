import { useEffect } from 'react'
import { createSupabaseClient } from '@/config/supabase'
import { useStore } from '@/store/useStore'
import type { Signal } from '@/types'

export function useSupabaseRealtime() {
  const { addSignal, updateSignal, setRealtimeConnected } = useStore()

  useEffect(() => {
    const supabase = createSupabaseClient()

    // Subscribe to signals changes
    const signalsChannel = supabase
      .channel('signals-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'signals',
        },
        (payload) => {
          console.log('Signal change:', payload)
          
          if (payload.eventType === 'INSERT') {
            addSignal(payload.new as Signal)
          } else if (payload.eventType === 'UPDATE') {
            updateSignal(payload.new.id, payload.new as Partial<Signal>)
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeConnected(true)
          console.log('Supabase Realtime connected')
        } else if (status === 'CLOSED') {
          setRealtimeConnected(false)
          console.log('Supabase Realtime disconnected')
        }
      })

    // Subscribe to accuracy changes
    const accuracyChannel = supabase
      .channel('accuracy-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'accuracy',
        },
        (payload) => {
          console.log('Accuracy update:', payload)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(signalsChannel)
      supabase.removeChannel(accuracyChannel)
      setRealtimeConnected(false)
    }
  }, [addSignal, updateSignal, setRealtimeConnected])
}

