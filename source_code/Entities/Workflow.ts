import { getSupabaseClient } from '@/lib/supabase/client'

export class Workflow {
    id: string;
    name: string;
    type: 'Driver Onboarding' | 'Vehicle Maintenance' | 'Leave Approval' | 'Loan Processing' | 'Expense Approval' | 'Facility Issue Resolution' | 'Performance Review' | 'Document Renewal' | 'Incident Management' | 'Asset Transfer' | 'COD Settlement' | 'Salary Processing' | 'Warning Issuance';
    status: 'Draft' | 'Active' | 'Paused' | 'Completed' | 'Cancelled';
    priority?: 'Low' | 'Medium' | 'High' | 'Critical';
    initiatedById: string;
    assignedToId?: string;
    relatedEntityType: 'Driver' | 'Vehicle' | 'LeaveRequest' | 'LoanRequest' | 'Expense' | 'FacilitiesLog' | 'Accommodation';
    relatedEntityId: string;
    currentStep?: number;
    totalSteps: number;
    dueDate?: string;
    completedDate?: string;
    notes?: string;
    metadata?: Record<string, any>;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<Workflow>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Workflow {
        return new Workflow({
            id: row.id,
            name: row.name,
            type: row.type,
            status: row.status,
            priority: row.priority,
            initiatedById: row.initiated_by_id,
            assignedToId: row.assigned_to_id,
            relatedEntityType: row.related_entity_type,
            relatedEntityId: row.related_entity_id,
            currentStep: row.current_step,
            totalSteps: row.total_steps,
            dueDate: row.due_date,
            completedDate: row.completed_date,
            notes: row.notes,
            metadata: row.metadata,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Workflow>): any {
        const dbData: any = {};
        if (data.name !== undefined) dbData.name = data.name;
        if (data.type !== undefined) dbData.type = data.type;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.priority !== undefined) dbData.priority = data.priority;
        if (data.initiatedById !== undefined) dbData.initiated_by_id = data.initiatedById;
        if (data.assignedToId !== undefined) dbData.assigned_to_id = data.assignedToId;
        if (data.relatedEntityType !== undefined) dbData.related_entity_type = data.relatedEntityType;
        if (data.relatedEntityId !== undefined) dbData.related_entity_id = data.relatedEntityId;
        if (data.currentStep !== undefined) dbData.current_step = data.currentStep;
        if (data.totalSteps !== undefined) dbData.total_steps = data.totalSteps;
        if (data.dueDate !== undefined) dbData.due_date = data.dueDate;
        if (data.completedDate !== undefined) dbData.completed_date = data.completedDate;
        if (data.notes !== undefined) dbData.notes = data.notes;
        if (data.metadata !== undefined) dbData.metadata = data.metadata;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<Workflow[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('workflows').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Workflow> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('workflows')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Workflow>): Promise<Workflow> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('workflows')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Workflow>): Promise<Workflow> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('workflows')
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
            .from('workflows')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Workflow[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('workflows').select('*');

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
