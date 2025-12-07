import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function createPageUrl(pageName: string, params?: Record<string, string>): string {
  const routes: Record<string, string> = {
    'Dashboard': '/',
    'Drivers': '/drivers',
    'DriverDetail': '/drivers',
    'Vehicles': '/vehicles',
    'VehicleDetail': '/vehicles',
    'Orders': '/orders',
    'Leave': '/leave',
    'Loans': '/loans',
    'Expenses': '/expenses',
    'Accommodations': '/accommodations',
    'AccommodationDetail': '/accommodations',
    'Facilities': '/facilities',
    'Workflows': '/workflows',
    'Documents': '/documents',
    'Notifications': '/notifications',
    'Settings': '/settings',
    'SystemDiagram': '/system-diagram',
    'Onboarding': '/onboarding',
    'OrgSignup': '/signup',
    'Landing': '/landing',
    'login': '/login',
    'signup': '/signup',
    'forgot-password': '/forgot-password',
  }

  const baseUrl = routes[pageName] || '/';

  // Handle query params
  if (params && Object.keys(params).length > 0) {
    const queryString = new URLSearchParams(params).toString();
    return `${baseUrl}?${queryString}`;
  }

  return baseUrl;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
