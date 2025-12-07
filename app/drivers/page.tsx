"use client"

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Layout from '@/components/Layout'
import Drivers from '@/components/pages/Drivers'
import DriverDetail from '@/components/pages/DriverDetail'
import { Skeleton } from '@/components/ui/skeleton'

function DriversContent() {
  const searchParams = useSearchParams()
  const driverId = searchParams.get('driverId')

  if (driverId) {
    return (
      <Layout currentPageName="Driver Details">
        <DriverDetail />
      </Layout>
    )
  }

  return (
    <Layout currentPageName="Drivers">
      <Drivers />
    </Layout>
  )
}

export default function DriversPage() {
  return (
    <Suspense fallback={
      <Layout currentPageName="Drivers">
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full" />
        </div>
      </Layout>
    }>
      <DriversContent />
    </Suspense>
  )
}
