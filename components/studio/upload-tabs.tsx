'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { UploadVideo } from './upload-video'
import { UploadRecipe } from './upload-recipe'
import { UploadClass } from './upload-class'
import { UploadMerch } from './upload-merch'

type Tab = 'video' | 'recipe' | 'class' | 'merch'

interface UploadTabsProps {
  videos: { id: string; title: string }[]
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'video', label: 'Video' },
  { id: 'recipe', label: 'Recipe' },
  { id: 'class', label: 'Class' },
  { id: 'merch', label: 'Merch' },
]

export function UploadTabs({ videos }: UploadTabsProps) {
  const [activeTab, setActiveTab] = useState<Tab>('video')

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-1 border-b border-raised mb-8">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'px-5 py-3 text-sm font-sans transition-colors border-b-2 -mb-px',
              activeTab === id
                ? 'border-signal text-ice'
                : 'border-transparent text-mid hover:text-ice'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Form */}
      <div className="max-w-2xl">
        {activeTab === 'video' && <UploadVideo />}
        {activeTab === 'recipe' && <UploadRecipe videos={videos} />}
        {activeTab === 'class' && <UploadClass />}
        {activeTab === 'merch' && <UploadMerch />}
      </div>
    </div>
  )
}
