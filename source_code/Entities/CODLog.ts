import { getSupabaseClient } from '@/lib/supabase/client'

export class CODLog {
    id: string;
    driverId: string;
    transactionDate: string;
    amount: number;
    orderId: string;
    status: 'Collected' | 'Pending Settlement' | 'Settled';
    settlementDate?: string;
    notes?: string;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<CODLog>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): CODLog {
        return new CODLog({
            id: row.id,
            driverId: row.driver_id,
            transactionDate: row.transaction_date,
            amount: row.amount,
            orderId: row.order_id,
            status: row.status,
            settlementDate: row.settlement_date,
            notes: row.notes,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<CODLog>): any {
        const dbData: any = {};
        if (data.driverId !== undefined) dbData.driver_id = data.driverId;
        if (data.transactionDate !== undefined) dbData.transaction_date = data.transactionDate;
        if (data.amount !== undefined) dbData.amount = data.amount;
        if (data.orderId !== undefined) dbData.order_id = data.orderId;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.settlementDate !== undefined) dbData.settlement_date = data.settlementDate;
        if (data.notes !== undefined) dbData.notes = data.notes;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<CODLog[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('cod_logs').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<CODLog> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('cod_logs')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<CODLog>): Promise<CODLog> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('cod_logs')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<CODLog>): Promise<CODLog> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('cod_logs')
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
            .from('cod_logs')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<CODLog[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('cod_logs').select('*');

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
