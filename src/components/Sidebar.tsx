'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useStore } from '@/store/useStore'
import {
  LayoutDashboard,
  TrendingUp,
  BarChart3,
  Crown,
  User,
  Settings,
  Menu,
  X,
  Award,
  Wallet,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Signals', href: '/dashboard/signals', icon: TrendingUp },
  { name: 'Charts', href: '/dashboard/charts', icon: BarChart3 },
  { name: 'Accuracy', href: '/dashboard/accuracy', icon: BarChart3 },
  { name: 'XP & Levels', href: '/dashboard/xp', icon: Award },
  { name: 'Wallet', href: '/dashboard/wallet', icon: Wallet },
  { name: 'VIP', href: '/dashboard/vip', icon: Crown },
  { name: 'Profile', href: '/dashboard/profile', icon: User },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const { sidebarOpen, setSidebarOpen, user } = useStore()

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-dark-surface border-r border-dark-border transition-transform duration-300 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-dark-border">
            <h1 className="text-2xl font-bold text-gradient">LasyStrategy</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-gray-400 hover:text-white"
            >
              <X size={24} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
                    isActive
                      ? 'bg-neon-cyan/10 text-neon-cyan glow-cyan'
                      : 'text-gray-400 hover:text-white hover:bg-dark-card'
                  )}
                >
                  <item.icon size={20} />
                  <span className="font-medium">{item.name}</span>
                </Link>
              )
            })}
          </nav>

          {/* User info */}
          {user && (
            <div className="p-4 border-t border-dark-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-neon-purple/20 flex items-center justify-center">
                  <User size={20} className="text-neon-purple" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {user.username || user.email}
                  </p>
                  <p className="text-xs text-gray-400">
                    Level {user.level} • {user.xp_points} XP
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}

