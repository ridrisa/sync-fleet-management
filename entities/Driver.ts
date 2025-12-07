import { getSupabaseClient } from '@/lib/supabase/client'

export class Driver {
    id: string;
    organizationId: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    employeeId: string;
    status: string;
    contactNumber: string;
    joiningDate: string;
    licenseNumber: string;
    licenseExpiry?: string;
    iqamaNumber?: string;
    nationality?: string;
    position?: string;
    annualLeaveBalance: number;
    sickLeaveBalance: number;
    createdAt?: string;

    constructor(data: Partial<Driver>) {
        this.annualLeaveBalance = 21;
        this.sickLeaveBalance = 14;
        this.status = 'Pending Onboarding';
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Driver {
        return new Driver({
            id: row.id,
            organizationId: row.organization_id,
            firstName: row.first_name,
            lastName: row.last_name,
            email: row.email,
            phone: row.phone,
            employeeId: row.employee_id,
            status: row.status,
            contactNumber: row.contact_number,
            joiningDate: row.joining_date,
            licenseNumber: row.license_number,
            licenseExpiry: row.license_expiry,
            iqamaNumber: row.iqama_number,
            nationality: row.nationality,
            position: row.position,
            annualLeaveBalance: row.annual_leave_balance,
            sickLeaveBalance: row.sick_leave_balance,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Driver>): any {
        const dbData: any = {};
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        if (data.firstName !== undefined) dbData.first_name = data.firstName;
        if (data.lastName !== undefined) dbData.last_name = data.lastName;
        if (data.email !== undefined) dbData.email = data.email;
        if (data.phone !== undefined) dbData.phone = data.phone;
        if (data.employeeId !== undefined) dbData.employee_id = data.employeeId;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.contactNumber !== undefined) dbData.contact_number = data.contactNumber;
        if (data.joiningDate !== undefined) dbData.joining_date = data.joiningDate;
        if (data.licenseNumber !== undefined) dbData.license_number = data.licenseNumber;
        if (data.licenseExpiry !== undefined) dbData.license_expiry = data.licenseExpiry;
        if (data.iqamaNumber !== undefined) dbData.iqama_number = data.iqamaNumber;
        if (data.nationality !== undefined) dbData.nationality = data.nationality;
        if (data.position !== undefined) dbData.position = data.position;
        if (data.annualLeaveBalance !== undefined) dbData.annual_leave_balance = data.annualLeaveBalance;
        if (data.sickLeaveBalance !== undefined) dbData.sick_leave_balance = data.sickLeaveBalance;
        return dbData;
    }

    static async list(sort?: string): Promise<Driver[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('drivers').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Driver> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('drivers')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Driver>): Promise<Driver> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('drivers')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Driver>): Promise<Driver> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('drivers')
            .update(this.mapToDb(data))
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(updated);
    }

    static async delete(id: string): Promise<void> {
        const supabase = getSupabaseClient();
        const { error } = await supabase
            .from('drivers')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Driver[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('drivers').select('*');

        Object.entries(criteria).forEach(([key, value]) => {
            const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.eq(dbKey, value);
        });

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }
}
