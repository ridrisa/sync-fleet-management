import { getSupabaseClient } from '@/lib/supabase/client'

export class VehicleAssignment {
    id: string;
    vehicleId: string;
    driverId: string;
    assignmentDate: string;
    returnDate?: string;
    isActive: boolean;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<VehicleAssignment>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): VehicleAssignment {
        return new VehicleAssignment({
            id: row.id,
            vehicleId: row.vehicle_id,
            driverId: row.driver_id,
            assignmentDate: row.assignment_date,
            returnDate: row.return_date,
            isActive: row.is_active,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<VehicleAssignment>): any {
        const dbData: any = {};
        if (data.vehicleId !== undefined) dbData.vehicle_id = data.vehicleId;
        if (data.driverId !== undefined) dbData.driver_id = data.driverId;
        if (data.assignmentDate !== undefined) dbData.assignment_date = data.assignmentDate;
        if (data.returnDate !== undefined) dbData.return_date = data.returnDate;
        if (data.isActive !== undefined) dbData.is_active = data.isActive;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<VehicleAssignment[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('vehicle_assignments').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<VehicleAssignment> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('vehicle_assignments')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<VehicleAssignment>): Promise<VehicleAssignment> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('vehicle_assignments')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<VehicleAssignment>): Promise<VehicleAssignment> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('vehicle_assignments')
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
            .from('vehicle_assignments')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<VehicleAssignment[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('vehicle_assignments').select('*');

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
