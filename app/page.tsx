"use client"

import Layout from '@/components/Layout'
import Dashboard from '@/components/pages/Dashboard'

export default function Home() {
  return (
    <Layout currentPageName="Dashboard">
      <Dashboard />
    </Layout>
  )
}
