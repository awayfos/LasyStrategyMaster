'use client'

import { useState } from 'react'
import { BarChart3 } from 'lucide-react'

export default function ChartsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Charts</h1>
        <p className="text-gray-400">Advanced charting and technical analysis</p>
      </div>

      <div className="bg-dark-card border border-dark-border rounded-lg p-12 text-center">
        <BarChart3 size={64} className="text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Charts Coming Soon</h2>
        <p className="text-gray-400">
          Advanced charting features with real-time data visualization will be available soon.
        </p>
      </div>
    </div>
  )
}

