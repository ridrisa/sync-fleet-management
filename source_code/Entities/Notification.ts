import { getSupabaseClient } from '@/lib/supabase/client'

export class Notification {
    id: string;
    organizationId: string;
    userId: string;
    title: string;
    message: string;
    type?: string;
    isRead: boolean;
    link?: string;
    createdAt?: string;

    constructor(data: Partial<Notification>) {
        this.isRead = false;
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Notification {
        return new Notification({
            id: row.id,
            organizationId: row.organization_id,
            userId: row.user_id,
            title: row.title,
            message: row.message,
            type: row.type,
            isRead: row.is_read,
            link: row.link,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Notification>): any {
        const dbData: any = {};
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        if (data.userId !== undefined) dbData.user_id = data.userId;
        if (data.title !== undefined) dbData.title = data.title;
        if (data.message !== undefined) dbData.message = data.message;
        if (data.type !== undefined) dbData.type = data.type;
        if (data.isRead !== undefined) dbData.is_read = data.isRead;
        if (data.link !== undefined) dbData.link = data.link;
        return dbData;
    }

    static async list(sort?: string): Promise<Notification[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('notifications').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Notification> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Notification>): Promise<Notification> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('notifications')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Notification>): Promise<Notification> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('notifications')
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
            .from('notifications')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Notification[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('notifications').select('*');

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
