import { getSupabaseClient } from '@/lib/supabase/client'

export class LoanRequest {
    id: string;
    driverId: string;
    driverName: string;
    supervisorId: string;
    amount: number;
    installments: number;
    paidAmount?: number;
    reason?: string;
    status: 'Pending Approval' | 'Approved' | 'Rejected';
    repaymentStatus?: 'Ongoing' | 'Paid Off';
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<LoanRequest>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): LoanRequest {
        return new LoanRequest({
            id: row.id,
            driverId: row.driver_id,
            driverName: row.driver_name,
            supervisorId: row.supervisor_id,
            amount: row.amount,
            installments: row.installments,
            paidAmount: row.paid_amount,
            reason: row.reason,
            status: row.status,
            repaymentStatus: row.repayment_status,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<LoanRequest>): any {
        const dbData: any = {};
        if (data.driverId !== undefined) dbData.driver_id = data.driverId;
        if (data.driverName !== undefined) dbData.driver_name = data.driverName;
        if (data.supervisorId !== undefined) dbData.supervisor_id = data.supervisorId;
        if (data.amount !== undefined) dbData.amount = data.amount;
        if (data.installments !== undefined) dbData.installments = data.installments;
        if (data.paidAmount !== undefined) dbData.paid_amount = data.paidAmount;
        if (data.reason !== undefined) dbData.reason = data.reason;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.repaymentStatus !== undefined) dbData.repayment_status = data.repaymentStatus;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<LoanRequest[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('loan_requests').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<LoanRequest> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('loan_requests')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<LoanRequest>): Promise<LoanRequest> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('loan_requests')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<LoanRequest>): Promise<LoanRequest> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('loan_requests')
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
            .from('loan_requests')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<LoanRequest[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('loan_requests').select('*');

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
