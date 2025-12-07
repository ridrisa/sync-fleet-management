import { getSupabaseClient } from '@/lib/supabase/client'

export class Vehicle {
    id: string;
    organizationId: string;
    plateNumber: string;
    make: string;
    model: string;
    year: number;
    vin?: string;
    insuranceExpiryDate?: string;
    status: 'Active' | 'In Maintenance' | 'Decommissioned';
    fuelType?: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
    createdAt?: string;

    constructor(data: Partial<Vehicle>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Vehicle {
        return new Vehicle({
            id: row.id,
            organizationId: row.organization_id,
            plateNumber: row.plate_number,
            make: row.make,
            model: row.model,
            year: row.year,
            vin: row.vin,
            insuranceExpiryDate: row.insurance_expiry_date,
            status: row.status,
            fuelType: row.fuel_type,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Vehicle>): any {
        const dbData: any = {};
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        if (data.plateNumber !== undefined) dbData.plate_number = data.plateNumber;
        if (data.make !== undefined) dbData.make = data.make;
        if (data.model !== undefined) dbData.model = data.model;
        if (data.year !== undefined) dbData.year = data.year;
        if (data.vin !== undefined) dbData.vin = data.vin;
        if (data.insuranceExpiryDate !== undefined) dbData.insurance_expiry_date = data.insuranceExpiryDate;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.fuelType !== undefined) dbData.fuel_type = data.fuelType;
        return dbData;
    }

    static async list(sort?: string): Promise<Vehicle[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('vehicles').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Vehicle> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('vehicles')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Vehicle>): Promise<Vehicle> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('vehicles')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Vehicle>): Promise<Vehicle> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('vehicles')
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
            .from('vehicles')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Vehicle[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('vehicles').select('*');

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
