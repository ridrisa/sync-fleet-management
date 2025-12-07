"use client"

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Layout from '@/components/Layout'
import Vehicles from '@/components/pages/Vehicles'
import VehicleDetail from '@/components/pages/VehicleDetail'
import { Skeleton } from '@/components/ui/skeleton'

function VehiclesContent() {
  const searchParams = useSearchParams()
  const vehicleId = searchParams.get('id')

  if (vehicleId) {
    return (
      <Layout currentPageName="Vehicle Details">
        <VehicleDetail />
      </Layout>
    )
  }

  return (
    <Layout currentPageName="Vehicles">
      <Vehicles />
    </Layout>
  )
}

export default function VehiclesPage() {
  return (
    <Suspense fallback={
      <Layout currentPageName="Vehicles">
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full" />
        </div>
      </Layout>
    }>
      <VehiclesContent />
    </Suspense>
  )
}
