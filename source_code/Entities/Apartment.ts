import { getSupabaseClient } from '@/lib/supabase/client'

export class Apartment {
    id: string;
    apartmentNumber: string;
    floor?: number;
    accommodationId: string;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<Apartment>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Apartment {
        return new Apartment({
            id: row.id,
            apartmentNumber: row.apartment_number,
            floor: row.floor,
            accommodationId: row.accommodation_id,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Apartment>): any {
        const dbData: any = {};
        if (data.apartmentNumber !== undefined) dbData.apartment_number = data.apartmentNumber;
        if (data.floor !== undefined) dbData.floor = data.floor;
        if (data.accommodationId !== undefined) dbData.accommodation_id = data.accommodationId;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<Apartment[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('apartments').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Apartment> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('apartments')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Apartment>): Promise<Apartment> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('apartments')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Apartment>): Promise<Apartment> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('apartments')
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
            .from('apartments')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Apartment[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('apartments').select('*');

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
