"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { getSupabaseClient } from '@/lib/supabase/client'
import { Mail, Loader2, ArrowLeft, CheckCircle, KeyRound } from 'lucide-react'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (error) throw error
      setSuccess(true)
    } catch (err: any) {
      setError(err?.message || 'Failed to send reset email. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 p-12 flex-col justify-between relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <img
              src="https://storage.googleapis.com/space-apps-assets/store_plNMPOpy2U/QgZTMDRRON-logo.png"
              alt="BARQ Logo"
              className="h-12"
            />
          </div>
          <p className="text-amber-100 text-lg mt-2">Fleet Management System</p>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center mb-4">
            <KeyRound className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight">
            Forgot Your<br />
            <span className="text-amber-200">Password?</span>
          </h1>
          <p className="text-amber-100 text-lg max-w-md">
            No worries! It happens to the best of us. Enter your email and we'll send you instructions to reset your password.
          </p>
        </div>

        <div className="relative z-10 text-amber-200 text-sm">
          &copy; 2024 BARQ Delivery. All rights reserved.
        </div>
      </div>

      {/* Right Panel - Reset Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-gray-50">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <img
              src="https://storage.googleapis.com/space-apps-assets/store_plNMPOpy2U/QgZTMDRRON-logo.png"
              alt="BARQ Logo"
              className="h-16 mx-auto mb-4"
            />
          </div>

          <Card className="border-0 shadow-xl bg-white">
            <CardContent className="p-8">
              {success ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Check Your Email</h2>
                  <p className="text-gray-500 mb-6">
                    We've sent password reset instructions to <strong>{email}</strong>
                  </p>
                  <p className="text-sm text-gray-400 mb-6">
                    Didn't receive the email? Check your spam folder or try again.
                  </p>
                  <Button
                    onClick={() => setSuccess(false)}
                    variant="outline"
                    className="mr-3"
                  >
                    Try Again
                  </Button>
                  <Link href="/login">
                    <Button className="bg-amber-500 hover:bg-amber-600">
                      Back to Login
                    </Button>
                  </Link>
                </div>
              ) : (
                <>
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">Reset Password</h2>
                    <p className="text-gray-500 mt-2">Enter your email to receive reset instructions</p>
                  </div>

                  {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-600 text-sm text-center">{error}</p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-gray-700 font-medium">
                        Email Address
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="name@company.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10 h-12 border-gray-200 focus:border-amber-500 focus:ring-amber-500"
                          required
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-12 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-base transition-all duration-200 shadow-lg shadow-amber-500/30"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Sending Instructions...
                        </>
                      ) : (
                        'Send Reset Instructions'
                      )}
                    </Button>
                  </form>

                  <div className="mt-8 text-center">
                    <Link
                      href="/login"
                      className="inline-flex items-center text-amber-600 hover:text-amber-700 font-semibold"
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Back to Sign In
                    </Link>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <p className="text-center text-gray-400 text-sm mt-6 lg:hidden">
            &copy; 2024 BARQ Delivery. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}
