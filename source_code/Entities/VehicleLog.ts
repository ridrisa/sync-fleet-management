import { getSupabaseClient } from '@/lib/supabase/client'

export class VehicleLog {
    id: string;
    vehicleId: string;
    dateTime: string;
    mileage: number;
    logType: 'Fueling' | 'Maintenance' | 'Check-out' | 'Check-in' | 'Other';
    notes?: string;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<VehicleLog>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): VehicleLog {
        return new VehicleLog({
            id: row.id,
            vehicleId: row.vehicle_id,
            dateTime: row.date_time,
            mileage: row.mileage,
            logType: row.log_type,
            notes: row.notes,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<VehicleLog>): any {
        const dbData: any = {};
        if (data.vehicleId !== undefined) dbData.vehicle_id = data.vehicleId;
        if (data.dateTime !== undefined) dbData.date_time = data.dateTime;
        if (data.mileage !== undefined) dbData.mileage = data.mileage;
        if (data.logType !== undefined) dbData.log_type = data.logType;
        if (data.notes !== undefined) dbData.notes = data.notes;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<VehicleLog[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('vehicle_logs').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<VehicleLog> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('vehicle_logs')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<VehicleLog>): Promise<VehicleLog> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('vehicle_logs')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<VehicleLog>): Promise<VehicleLog> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('vehicle_logs')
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
            .from('vehicle_logs')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<VehicleLog[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('vehicle_logs').select('*');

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
