"use client"

import Layout from '@/components/Layout'
import Expenses from '@/components/pages/Expenses'

export default function ExpensesPage() {
  return (
    <Layout currentPageName="Expenses">
      <Expenses />
    </Layout>
  )
}
