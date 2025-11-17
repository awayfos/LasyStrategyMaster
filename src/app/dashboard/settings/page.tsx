'use client'

import { Settings as SettingsIcon } from 'lucide-react'

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-gray-400">Manage your account settings and preferences</p>
      </div>

      <div className="bg-dark-card border border-dark-border rounded-lg p-12 text-center">
        <SettingsIcon size={64} className="text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Settings Coming Soon</h2>
        <p className="text-gray-400">
          Account settings and preferences will be available soon.
        </p>
      </div>
    </div>
  )
}

