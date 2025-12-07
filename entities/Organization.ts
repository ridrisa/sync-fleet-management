import { getSupabaseClient } from '@/lib/supabase/client'

export class Organization {
    id: string;
    name: string;
    ownerId: string;
    address?: string;
    contactEmail?: string;
    contactPhone?: string;
    createdAt?: string;

    constructor(data: Partial<Organization>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Organization {
        return new Organization({
            id: row.id,
            name: row.name,
            ownerId: row.owner_id,
            address: row.address,
            contactEmail: row.contact_email,
            contactPhone: row.contact_phone,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Organization>): any {
        const dbData: any = {};
        if (data.name !== undefined) dbData.name = data.name;
        if (data.ownerId !== undefined) dbData.owner_id = data.ownerId;
        if (data.address !== undefined) dbData.address = data.address;
        if (data.contactEmail !== undefined) dbData.contact_email = data.contactEmail;
        if (data.contactPhone !== undefined) dbData.contact_phone = data.contactPhone;
        return dbData;
    }

    static async list(sort?: string): Promise<Organization[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('organizations').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Organization> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('organizations')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Organization>): Promise<Organization> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('organizations')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Organization>): Promise<Organization> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('organizations')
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
            .from('organizations')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Organization[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('organizations').select('*');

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
