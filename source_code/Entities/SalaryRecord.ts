import { getSupabaseClient } from '@/lib/supabase/client'

export class SalaryRecord {
    id: string;
    driverId: string;
    payPeriodStart: string;
    payPeriodEnd: string;
    baseSalary: number;
    bonuses: number;
    deductions: number;
    netSalary: number;
    paymentDate: string;
    status: 'Pending' | 'Processed' | 'Paid';
    notes?: string;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<SalaryRecord>) {
        this.bonuses = 0;
        this.deductions = 0;
        this.status = 'Pending';
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): SalaryRecord {
        return new SalaryRecord({
            id: row.id,
            driverId: row.driver_id,
            payPeriodStart: row.pay_period_start,
            payPeriodEnd: row.pay_period_end,
            baseSalary: row.base_salary,
            bonuses: row.bonuses,
            deductions: row.deductions,
            netSalary: row.net_salary,
            paymentDate: row.payment_date,
            status: row.status,
            notes: row.notes,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<SalaryRecord>): any {
        const dbData: any = {};
        if (data.driverId !== undefined) dbData.driver_id = data.driverId;
        if (data.payPeriodStart !== undefined) dbData.pay_period_start = data.payPeriodStart;
        if (data.payPeriodEnd !== undefined) dbData.pay_period_end = data.payPeriodEnd;
        if (data.baseSalary !== undefined) dbData.base_salary = data.baseSalary;
        if (data.bonuses !== undefined) dbData.bonuses = data.bonuses;
        if (data.deductions !== undefined) dbData.deductions = data.deductions;
        if (data.netSalary !== undefined) dbData.net_salary = data.netSalary;
        if (data.paymentDate !== undefined) dbData.payment_date = data.paymentDate;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.notes !== undefined) dbData.notes = data.notes;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<SalaryRecord[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('salary_records').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<SalaryRecord> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('salary_records')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<SalaryRecord>): Promise<SalaryRecord> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('salary_records')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<SalaryRecord>): Promise<SalaryRecord> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('salary_records')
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
            .from('salary_records')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<SalaryRecord[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('salary_records').select('*');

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
