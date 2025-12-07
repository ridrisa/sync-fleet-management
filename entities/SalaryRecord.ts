import { getSupabaseClient } from '@/lib/supabase/client'

export class SalaryRecord {
    id: string;
    driverId: string;
    month: number;
    year: number;
    baseSalary: number;
    bonus: number;
    deductions: number;
    netSalary: number;
    paidDate?: string;
    status: string;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<SalaryRecord>) {
        this.bonus = 0;
        this.deductions = 0;
        this.status = 'Pending';
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): SalaryRecord {
        return new SalaryRecord({
            id: row.id,
            driverId: row.driver_id,
            month: row.month,
            year: row.year,
            baseSalary: row.base_salary,
            bonus: row.bonus,
            deductions: row.deductions,
            netSalary: row.net_salary,
            paidDate: row.paid_date,
            status: row.status,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<SalaryRecord>): any {
        const dbData: any = {};
        if (data.driverId !== undefined) dbData.driver_id = data.driverId;
        if (data.month !== undefined) dbData.month = data.month;
        if (data.year !== undefined) dbData.year = data.year;
        if (data.baseSalary !== undefined) dbData.base_salary = data.baseSalary;
        if (data.bonus !== undefined) dbData.bonus = data.bonus;
        if (data.deductions !== undefined) dbData.deductions = data.deductions;
        if (data.netSalary !== undefined) dbData.net_salary = data.netSalary;
        if (data.paidDate !== undefined) dbData.paid_date = data.paidDate;
        if (data.status !== undefined) dbData.status = data.status;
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
