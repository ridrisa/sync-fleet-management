import { getSupabaseClient } from '@/lib/supabase/client'

export class Order {
    id: string;
    organizationId: string;
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    city: 'Riyadh' | 'Jeddah' | 'Dammam' | 'Mecca' | 'Medina';
    status?: 'Pending' | 'Processing' | 'Assigned' | 'In Transit' | 'Delivered' | 'Cancelled';
    assignedDriverId?: string;
    vehicleId?: string;
    totalAmount: number;
    deliveryDate: string;
    notes?: string;
    createdAt?: string;

    constructor(data: Partial<Order>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Order {
        return new Order({
            id: row.id,
            organizationId: row.organization_id,
            customerName: row.customer_name,
            customerPhone: row.customer_phone,
            deliveryAddress: row.delivery_address,
            city: row.city,
            status: row.status,
            assignedDriverId: row.assigned_driver_id,
            vehicleId: row.vehicle_id,
            totalAmount: row.total_amount,
            deliveryDate: row.delivery_date,
            notes: row.notes,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Order>): any {
        const dbData: any = {};
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        if (data.customerName !== undefined) dbData.customer_name = data.customerName;
        if (data.customerPhone !== undefined) dbData.customer_phone = data.customerPhone;
        if (data.deliveryAddress !== undefined) dbData.delivery_address = data.deliveryAddress;
        if (data.city !== undefined) dbData.city = data.city;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.assignedDriverId !== undefined) dbData.assigned_driver_id = data.assignedDriverId;
        if (data.vehicleId !== undefined) dbData.vehicle_id = data.vehicleId;
        if (data.totalAmount !== undefined) dbData.total_amount = data.totalAmount;
        if (data.deliveryDate !== undefined) dbData.delivery_date = data.deliveryDate;
        if (data.notes !== undefined) dbData.notes = data.notes;
        return dbData;
    }

    static async list(sort?: string): Promise<Order[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('orders').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Order> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Order>): Promise<Order> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('orders')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Order>): Promise<Order> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('orders')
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
            .from('orders')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Order[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('orders').select('*');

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
