"use client"

import { useState, useEffect } from 'react'
import { getSupabaseClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'

interface AuthState {
  isLoggedIn: boolean
  isLoading: boolean
  user: User | null
}

export default function useAppLevelAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    isLoggedIn: true,
    isLoading: false,
    user: {
      id: 'mock-user-id',
      email: 'mock@example.com',
      app_metadata: {},
      user_metadata: {
        first_name: 'Mock',
        last_name: 'User',
      },
      aud: 'authenticated',
      created_at: new Date().toISOString(),
    } as User,
  })

  const supabase = getSupabaseClient()

  useEffect(() => {
    // Mock auth - do nothing or ensure state is set
    // checkSession()
    // const { data: { subscription } } = supabase.auth.onAuthStateChange(...)
    // return () => { subscription.unsubscribe() }
  }, [supabase])

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      throw error
    }

    return data
  }

  const signup = async (
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
        },
      },
    })

    if (error) {
      throw error
    }

    // Create user record in the users table
    if (data.user) {
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: data.user.id,
          email: email,
          first_name: firstName,
          last_name: lastName,
          role: 'admin', // Default role for new signups
          status: 'Active',
        })

      if (profileError) {
        console.error('Error creating user profile:', profileError)
        // Don't throw here - the auth user exists, we can create the profile later
      }
    }

    return data
  }

  const logout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      throw error
    }
  }

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })

    if (error) {
      throw error
    }
  }

  return {
    ...authState,
    login,
    signup,
    logout,
    resetPassword,
  }
}
