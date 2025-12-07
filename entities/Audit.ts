import { getSupabaseClient } from '@/lib/supabase/client'

export class Audit {
    id: string;
    organizationId: string;
    userId: string;
    action: string;
    entityType: string;
    entityId?: string;
    oldValues?: Record<string, any>;
    newValues?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
    createdAt?: string;

    constructor(data: Partial<Audit>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Audit {
        return new Audit({
            id: row.id,
            organizationId: row.organization_id,
            userId: row.user_id,
            action: row.action,
            entityType: row.entity_type,
            entityId: row.entity_id,
            oldValues: row.old_values,
            newValues: row.new_values,
            ipAddress: row.ip_address,
            userAgent: row.user_agent,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Audit>): any {
        const dbData: any = {};
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        if (data.userId !== undefined) dbData.user_id = data.userId;
        if (data.action !== undefined) dbData.action = data.action;
        if (data.entityType !== undefined) dbData.entity_type = data.entityType;
        if (data.entityId !== undefined) dbData.entity_id = data.entityId;
        if (data.oldValues !== undefined) dbData.old_values = data.oldValues;
        if (data.newValues !== undefined) dbData.new_values = data.newValues;
        if (data.ipAddress !== undefined) dbData.ip_address = data.ipAddress;
        if (data.userAgent !== undefined) dbData.user_agent = data.userAgent;
        return dbData;
    }

    static async list(sort?: string): Promise<Audit[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('audit_logs').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Audit> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('audit_logs')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Audit>): Promise<Audit> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('audit_logs')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Audit>): Promise<Audit> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('audit_logs')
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
            .from('audit_logs')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Audit[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('audit_logs').select('*');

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
