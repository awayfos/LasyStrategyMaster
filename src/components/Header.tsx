'use client'

import { useStore } from '@/store/useStore'
import { Menu, Bell, Wifi, WifiOff } from 'lucide-react'

export function Header() {
  const { sidebarOpen, setSidebarOpen, realtimeConnected } = useStore()

  return (
    <header className="sticky top-0 z-30 bg-dark-surface/80 backdrop-blur-sm border-b border-dark-border">
      <div className="flex items-center justify-between px-6 py-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden text-gray-400 hover:text-white"
        >
          <Menu size={24} />
        </button>

        <div className="flex items-center gap-4 ml-auto">
          {/* Realtime status */}
          <div className="flex items-center gap-2 text-sm">
            {realtimeConnected ? (
              <>
                <Wifi size={16} className="text-neon-green" />
                <span className="text-neon-green">Live</span>
              </>
            ) : (
              <>
                <WifiOff size={16} className="text-gray-400" />
                <span className="text-gray-400">Offline</span>
              </>
            )}
          </div>

          {/* Notifications */}
          <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-neon-pink rounded-full"></span>
          </button>
        </div>
      </div>
    </header>
  )
}

