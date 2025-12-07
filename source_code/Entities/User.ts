import { getSupabaseClient } from '@/lib/supabase/client'

export class User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    organizationId?: string;
    contactNumber?: string;
    joiningDate?: string;
    nationality?: string;
    position?: string;
    licenseNumber?: string;
    licenseExpiryDate?: string;
    iqamaNumber?: string;
    annualLeaveBalance?: number;
    sickLeaveBalance?: number;
    status?: string;
    createdAt?: string;

    constructor(data: Partial<User>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): User {
        return new User({
            id: row.id,
            firstName: row.first_name,
            lastName: row.last_name,
            email: row.email,
            role: row.role,
            organizationId: row.organization_id,
            contactNumber: row.contact_number,
            joiningDate: row.joining_date,
            nationality: row.nationality,
            position: row.position,
            licenseNumber: row.license_number,
            licenseExpiryDate: row.license_expiry_date,
            iqamaNumber: row.iqama_number,
            annualLeaveBalance: row.annual_leave_balance,
            sickLeaveBalance: row.sick_leave_balance,
            status: row.status,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<User>): any {
        const dbData: any = {};
        if (data.firstName !== undefined) dbData.first_name = data.firstName;
        if (data.lastName !== undefined) dbData.last_name = data.lastName;
        if (data.email !== undefined) dbData.email = data.email;
        if (data.role !== undefined) dbData.role = data.role;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        if (data.contactNumber !== undefined) dbData.contact_number = data.contactNumber;
        if (data.joiningDate !== undefined) dbData.joining_date = data.joiningDate;
        if (data.nationality !== undefined) dbData.nationality = data.nationality;
        if (data.position !== undefined) dbData.position = data.position;
        if (data.licenseNumber !== undefined) dbData.license_number = data.licenseNumber;
        if (data.licenseExpiryDate !== undefined) dbData.license_expiry_date = data.licenseExpiryDate;
        if (data.iqamaNumber !== undefined) dbData.iqama_number = data.iqamaNumber;
        if (data.annualLeaveBalance !== undefined) dbData.annual_leave_balance = data.annualLeaveBalance;
        if (data.sickLeaveBalance !== undefined) dbData.sick_leave_balance = data.sickLeaveBalance;
        if (data.status !== undefined) dbData.status = data.status;
        return dbData;
    }

    static async me(): Promise<User> {
        const supabase = getSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            throw new Error('Not authenticated');
        }

        const { data, error } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async list(sort?: string): Promise<User[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('user_profiles').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<User> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async update(id: string, data: Partial<User>): Promise<User> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('user_profiles')
            .update(this.mapToDb(data))
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(updated);
    }

    static async updateMyUserData(data: Partial<User>): Promise<User> {
        const supabase = getSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            throw new Error('Not authenticated');
        }

        return this.update(user.id, data);
    }

    static async filter(criteria: any): Promise<User[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('user_profiles').select('*');

        Object.entries(criteria).forEach(([key, value]) => {
            const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.eq(dbKey, value);
        });

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async delete(id: string): Promise<void> {
        const supabase = getSupabaseClient();
        const { error } = await supabase
            .from('user_profiles')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }
}
