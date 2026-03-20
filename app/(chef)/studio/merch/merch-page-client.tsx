"use client"

import { useState } from 'react'
import { Link2 } from 'lucide-react'
import { ImportListingModal } from '@/components/studio/import-listing'
import { useRouter } from 'next/navigation'

export function MerchPageClient() {
  const [showImport, setShowImport] = useState(false)
  const router = useRouter()

  function handleSuccess() {
    setShowImport(false)
    router.refresh()
  }

  return (
    <>
      <button
        onClick={() => setShowImport(true)}
        className="flex items-center gap-2 px-4 py-2 bg-panel border border-raised text-ice rounded-lg text-sm font-sans hover:border-slate transition-colors"
      >
        <Link2 className="w-4 h-4" />
        Import listing
      </button>

      {showImport && (
        <ImportListingModal
          onClose={() => setShowImport(false)}
          onSuccess={handleSuccess}
        />
      )}
    </>
  )
}
