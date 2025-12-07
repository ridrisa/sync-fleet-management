import { getSupabaseClient } from '@/lib/supabase/client'

export class Penalty {
    id: string;
    driverId: string;
    penaltyDate: string;
    reason: string;
    amount?: number;
    issuedById: string;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<Penalty>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Penalty {
        return new Penalty({
            id: row.id,
            driverId: row.driver_id,
            penaltyDate: row.penalty_date,
            reason: row.reason,
            amount: row.amount,
            issuedById: row.issued_by_id,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Penalty>): any {
        const dbData: any = {};
        if (data.driverId !== undefined) dbData.driver_id = data.driverId;
        if (data.penaltyDate !== undefined) dbData.penalty_date = data.penaltyDate;
        if (data.reason !== undefined) dbData.reason = data.reason;
        if (data.amount !== undefined) dbData.amount = data.amount;
        if (data.issuedById !== undefined) dbData.issued_by_id = data.issuedById;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<Penalty[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('penalties').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Penalty> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('penalties')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Penalty>): Promise<Penalty> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('penalties')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Penalty>): Promise<Penalty> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('penalties')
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
            .from('penalties')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Penalty[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('penalties').select('*');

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
