import { getSupabaseClient } from '@/lib/supabase/client'

export class Room {
    id: string;
    roomIdentifier: string;
    capacity: number;
    apartmentId: string;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<Room>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Room {
        return new Room({
            id: row.id,
            roomIdentifier: row.room_identifier,
            capacity: row.capacity,
            apartmentId: row.apartment_id,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Room>): any {
        const dbData: any = {};
        if (data.roomIdentifier !== undefined) dbData.room_identifier = data.roomIdentifier;
        if (data.capacity !== undefined) dbData.capacity = data.capacity;
        if (data.apartmentId !== undefined) dbData.apartment_id = data.apartmentId;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<Room[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('rooms').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Room> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('rooms')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Room>): Promise<Room> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('rooms')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Room>): Promise<Room> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('rooms')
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
            .from('rooms')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Room[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('rooms').select('*');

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
