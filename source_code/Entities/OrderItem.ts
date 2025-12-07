import { getSupabaseClient } from '@/lib/supabase/client'

export class OrderItem {
    id: string;
    orderId: string;
    productName: string;
    sku?: string;
    quantity: number;
    unitPrice: number;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<OrderItem>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): OrderItem {
        return new OrderItem({
            id: row.id,
            orderId: row.order_id,
            productName: row.product_name,
            sku: row.sku,
            quantity: row.quantity,
            unitPrice: row.unit_price,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<OrderItem>): any {
        const dbData: any = {};
        if (data.orderId !== undefined) dbData.order_id = data.orderId;
        if (data.productName !== undefined) dbData.product_name = data.productName;
        if (data.sku !== undefined) dbData.sku = data.sku;
        if (data.quantity !== undefined) dbData.quantity = data.quantity;
        if (data.unitPrice !== undefined) dbData.unit_price = data.unitPrice;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<OrderItem[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('order_items').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<OrderItem> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('order_items')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<OrderItem>): Promise<OrderItem> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('order_items')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<OrderItem>): Promise<OrderItem> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('order_items')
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
            .from('order_items')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<OrderItem[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('order_items').select('*');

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
