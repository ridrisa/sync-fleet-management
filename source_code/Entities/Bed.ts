import { getSupabaseClient } from '@/lib/supabase/client'

export class Bed {
    id: string;
    bedIdentifier: string;
    status: 'Available' | 'Occupied' | 'Maintenance';
    roomId: string;
    occupantDriverId?: string;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<Bed>) {
        this.status = 'Available';
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Bed {
        return new Bed({
            id: row.id,
            bedIdentifier: row.bed_identifier,
            status: row.status,
            roomId: row.room_id,
            occupantDriverId: row.occupant_driver_id,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Bed>): any {
        const dbData: any = {};
        if (data.bedIdentifier !== undefined) dbData.bed_identifier = data.bedIdentifier;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.roomId !== undefined) dbData.room_id = data.roomId;
        if (data.occupantDriverId !== undefined) dbData.occupant_driver_id = data.occupantDriverId;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<Bed[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('beds').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Bed> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('beds')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Bed>): Promise<Bed> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('beds')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Bed>): Promise<Bed> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('beds')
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
            .from('beds')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Bed[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('beds').select('*');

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
