'use client'

import { useEffect } from 'react'
import { useStore } from '@/store/useStore'
import { Sidebar } from '@/components/Sidebar'
import { Header } from '@/components/Header'
import { useRealtime } from '@/hooks/useRealtime'
import { useSupabaseRealtime } from '@/hooks/useSupabaseRealtime'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { setUser } = useStore()
  useRealtime() // WebSocket client
  useSupabaseRealtime() // Supabase Realtime

  useEffect(() => {
    // Fetch user on mount
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth')
        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
        }
      } catch (error) {
        console.error('Error fetching user:', error)
      }
    }

    fetchUser()
  }, [setUser])

  return (
    <div className="flex h-screen bg-dark-bg">
      <Sidebar />
      <div className="flex-1 flex flex-col lg:ml-64">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  )
}

