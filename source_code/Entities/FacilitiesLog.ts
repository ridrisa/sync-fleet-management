import { getSupabaseClient } from '@/lib/supabase/client'

export class FacilitiesLog {
    id: string;
    logDateTime: string;
    issueType: 'Electrical' | 'Plumbing' | 'AC' | 'Cleaning' | 'Pest Control' | 'Damage' | 'Other';
    description: string;
    status: 'Reported' | 'In Progress' | 'Resolved' | 'Closed';
    reportedById: string;
    accommodationId?: string;
    apartmentId?: string;
    roomId?: string;
    bedId?: string;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<FacilitiesLog>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): FacilitiesLog {
        return new FacilitiesLog({
            id: row.id,
            logDateTime: row.log_date_time,
            issueType: row.issue_type,
            description: row.description,
            status: row.status,
            reportedById: row.reported_by_id,
            accommodationId: row.accommodation_id,
            apartmentId: row.apartment_id,
            roomId: row.room_id,
            bedId: row.bed_id,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<FacilitiesLog>): any {
        const dbData: any = {};
        if (data.logDateTime !== undefined) dbData.log_date_time = data.logDateTime;
        if (data.issueType !== undefined) dbData.issue_type = data.issueType;
        if (data.description !== undefined) dbData.description = data.description;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.reportedById !== undefined) dbData.reported_by_id = data.reportedById;
        if (data.accommodationId !== undefined) dbData.accommodation_id = data.accommodationId;
        if (data.apartmentId !== undefined) dbData.apartment_id = data.apartmentId;
        if (data.roomId !== undefined) dbData.room_id = data.roomId;
        if (data.bedId !== undefined) dbData.bed_id = data.bedId;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<FacilitiesLog[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('facilities_logs').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<FacilitiesLog> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('facilities_logs')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<FacilitiesLog>): Promise<FacilitiesLog> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('facilities_logs')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<FacilitiesLog>): Promise<FacilitiesLog> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('facilities_logs')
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
            .from('facilities_logs')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<FacilitiesLog[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('facilities_logs').select('*');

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
