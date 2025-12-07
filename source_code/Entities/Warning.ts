import { getSupabaseClient } from '@/lib/supabase/client'

export class Warning {
    id: string;
    driverId: string;
    warningDate: string;
    reason: string;
    severity?: 'Low' | 'Medium' | 'High';
    issuedById: string;
    acknowledged?: boolean;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<Warning>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Warning {
        return new Warning({
            id: row.id,
            driverId: row.driver_id,
            warningDate: row.warning_date,
            reason: row.reason,
            severity: row.severity,
            issuedById: row.issued_by_id,
            acknowledged: row.acknowledged,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Warning>): any {
        const dbData: any = {};
        if (data.driverId !== undefined) dbData.driver_id = data.driverId;
        if (data.warningDate !== undefined) dbData.warning_date = data.warningDate;
        if (data.reason !== undefined) dbData.reason = data.reason;
        if (data.severity !== undefined) dbData.severity = data.severity;
        if (data.issuedById !== undefined) dbData.issued_by_id = data.issuedById;
        if (data.acknowledged !== undefined) dbData.acknowledged = data.acknowledged;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<Warning[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('warnings').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Warning> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('warnings')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Warning>): Promise<Warning> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('warnings')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Warning>): Promise<Warning> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('warnings')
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
            .from('warnings')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Warning[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('warnings').select('*');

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
