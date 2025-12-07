import { getSupabaseClient } from '@/lib/supabase/client'

export class Expense {
    id: string;
    submittedBy: string;
    driverId?: string;
    vehicleId?: string;
    category: string;
    amount: number;
    date: string;
    description?: string;
    receiptUrl?: string;
    status: string;
    approvedBy?: string;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<Expense>) {
        this.status = 'Pending Approval';
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Expense {
        return new Expense({
            id: row.id,
            submittedBy: row.submitted_by,
            driverId: row.driver_id,
            vehicleId: row.vehicle_id,
            category: row.category,
            amount: row.amount,
            date: row.date,
            description: row.description,
            receiptUrl: row.receipt_url,
            status: row.status,
            approvedBy: row.approved_by,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Expense>): any {
        const dbData: any = {};
        if (data.submittedBy !== undefined) dbData.submitted_by = data.submittedBy;
        if (data.driverId !== undefined) dbData.driver_id = data.driverId;
        if (data.vehicleId !== undefined) dbData.vehicle_id = data.vehicleId;
        if (data.category !== undefined) dbData.category = data.category;
        if (data.amount !== undefined) dbData.amount = data.amount;
        if (data.date !== undefined) dbData.date = data.date;
        if (data.description !== undefined) dbData.description = data.description;
        if (data.receiptUrl !== undefined) dbData.receipt_url = data.receiptUrl;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.approvedBy !== undefined) dbData.approved_by = data.approvedBy;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<Expense[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('expenses').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Expense> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('expenses')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Expense>): Promise<Expense> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('expenses')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Expense>): Promise<Expense> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('expenses')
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
            .from('expenses')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Expense[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('expenses').select('*');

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
