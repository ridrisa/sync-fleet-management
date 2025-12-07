import { getSupabaseClient } from '@/lib/supabase/client'

export class LeaveRequest {
    id: string;
    driverId: string;
    driverName: string;
    supervisorId: string;
    leaveType: 'Annual' | 'Sick' | 'Emergency' | 'Unpaid';
    startDate: string;
    endDate: string;
    reason?: string;
    status: 'Pending Approval' | 'Approved' | 'Rejected';
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<LeaveRequest>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): LeaveRequest {
        return new LeaveRequest({
            id: row.id,
            driverId: row.driver_id,
            driverName: row.driver_name,
            supervisorId: row.supervisor_id,
            leaveType: row.leave_type,
            startDate: row.start_date,
            endDate: row.end_date,
            reason: row.reason,
            status: row.status,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<LeaveRequest>): any {
        const dbData: any = {};
        if (data.driverId !== undefined) dbData.driver_id = data.driverId;
        if (data.driverName !== undefined) dbData.driver_name = data.driverName;
        if (data.supervisorId !== undefined) dbData.supervisor_id = data.supervisorId;
        if (data.leaveType !== undefined) dbData.leave_type = data.leaveType;
        if (data.startDate !== undefined) dbData.start_date = data.startDate;
        if (data.endDate !== undefined) dbData.end_date = data.endDate;
        if (data.reason !== undefined) dbData.reason = data.reason;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<LeaveRequest[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('leave_requests').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<LeaveRequest> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('leave_requests')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<LeaveRequest>): Promise<LeaveRequest> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('leave_requests')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<LeaveRequest>): Promise<LeaveRequest> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('leave_requests')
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
            .from('leave_requests')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<LeaveRequest[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('leave_requests').select('*');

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
