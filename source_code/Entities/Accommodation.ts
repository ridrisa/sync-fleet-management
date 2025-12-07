import { getSupabaseClient } from '@/lib/supabase/client'

export class Accommodation {
    id: string;
    name: string;
    city: 'Riyadh' | 'Jeddah' | 'Dammam' | 'Mecca' | 'Medina';
    address?: string;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<Accommodation>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Accommodation {
        return new Accommodation({
            id: row.id,
            name: row.name,
            city: row.city,
            address: row.address,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Accommodation>): any {
        const dbData: any = {};
        if (data.name !== undefined) dbData.name = data.name;
        if (data.city !== undefined) dbData.city = data.city;
        if (data.address !== undefined) dbData.address = data.address;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<Accommodation[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('accommodations').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Accommodation> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('accommodations')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Accommodation>): Promise<Accommodation> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('accommodations')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Accommodation>): Promise<Accommodation> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('accommodations')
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
            .from('accommodations')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Accommodation[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('accommodations').select('*');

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
