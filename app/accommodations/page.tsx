"use client"

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Layout from '@/components/Layout'
import Accommodations from '@/components/pages/Accommodations'
import AccommodationDetail from '@/components/pages/AccommodationDetail'
import { Skeleton } from '@/components/ui/skeleton'

function AccommodationsContent() {
  const searchParams = useSearchParams()
  const accommodationId = searchParams.get('id')

  if (accommodationId) {
    return (
      <Layout currentPageName="Accommodation Details">
        <AccommodationDetail />
      </Layout>
    )
  }

  return (
    <Layout currentPageName="Accommodations">
      <Accommodations />
    </Layout>
  )
}

export default function AccommodationsPage() {
  return (
    <Suspense fallback={
      <Layout currentPageName="Accommodations">
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full" />
        </div>
      </Layout>
    }>
      <AccommodationsContent />
    </Suspense>
  )
}
