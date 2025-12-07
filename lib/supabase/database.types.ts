export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          owner_id: string | null
          address: string | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          owner_id?: string | null
          address?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          owner_id?: string | null
          address?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
        }
      }
      user_profiles: {
        Row: {
          id: string
          first_name: string | null
          last_name: string | null
          email: string | null
          role: string
          organization_id: string | null
          contact_number: string | null
          joining_date: string | null
          nationality: string | null
          position: string | null
          license_number: string | null
          license_expiry_date: string | null
          iqama_number: string | null
          annual_leave_balance: number
          sick_leave_balance: number
          status: string | null
          created_at: string
        }
        Insert: {
          id: string
          first_name?: string | null
          last_name?: string | null
          email?: string | null
          role?: string
          organization_id?: string | null
          contact_number?: string | null
          joining_date?: string | null
          nationality?: string | null
          position?: string | null
          license_number?: string | null
          license_expiry_date?: string | null
          iqama_number?: string | null
          annual_leave_balance?: number
          sick_leave_balance?: number
          status?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          first_name?: string | null
          last_name?: string | null
          email?: string | null
          role?: string
          organization_id?: string | null
          contact_number?: string | null
          joining_date?: string | null
          nationality?: string | null
          position?: string | null
          license_number?: string | null
          license_expiry_date?: string | null
          iqama_number?: string | null
          annual_leave_balance?: number
          sick_leave_balance?: number
          status?: string | null
          created_at?: string
        }
      }
      drivers: {
        Row: {
          id: string
          organization_id: string
          first_name: string
          last_name: string
          email: string | null
          phone: string | null
          license_number: string | null
          license_expiry: string | null
          status: string
          employee_id: string | null
          contact_number: string | null
          joining_date: string | null
          nationality: string | null
          position: string | null
          iqama_number: string | null
          annual_leave_balance: number
          sick_leave_balance: number
          created_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          first_name: string
          last_name: string
          email?: string | null
          phone?: string | null
          license_number?: string | null
          license_expiry?: string | null
          status?: string
          employee_id?: string | null
          contact_number?: string | null
          joining_date?: string | null
          nationality?: string | null
          position?: string | null
          iqama_number?: string | null
          annual_leave_balance?: number
          sick_leave_balance?: number
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          first_name?: string
          last_name?: string
          email?: string | null
          phone?: string | null
          license_number?: string | null
          license_expiry?: string | null
          status?: string
          employee_id?: string | null
          contact_number?: string | null
          joining_date?: string | null
          nationality?: string | null
          position?: string | null
          iqama_number?: string | null
          annual_leave_balance?: number
          sick_leave_balance?: number
          created_at?: string
        }
      }
      // Add more table types as needed...
    }
  }
}
