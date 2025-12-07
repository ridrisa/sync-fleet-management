import { getSupabaseClient } from '@/lib/supabase/client'

export class WorkflowStep {
    id: string;
    workflowId: string;
    stepNumber: number;
    name: string;
    description?: string;
    status: 'Pending' | 'In Progress' | 'Completed' | 'Skipped' | 'Failed';
    assignedToId?: string;
    requiredRole?: 'admin' | 'Driver' | 'Supervisor' | 'HROfficer' | 'FinanceOfficer' | 'FleetManager';
    startedDate?: string;
    completedDate?: string;
    dueDate?: string;
    completedById?: string;
    comments?: string;
    attachments?: string[];
    isOptional?: boolean;
    autoComplete?: boolean;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<WorkflowStep>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): WorkflowStep {
        return new WorkflowStep({
            id: row.id,
            workflowId: row.workflow_id,
            stepNumber: row.step_number,
            name: row.name,
            description: row.description,
            status: row.status,
            assignedToId: row.assigned_to_id,
            requiredRole: row.required_role,
            startedDate: row.started_date,
            completedDate: row.completed_date,
            dueDate: row.due_date,
            completedById: row.completed_by_id,
            comments: row.comments,
            attachments: row.attachments,
            isOptional: row.is_optional,
            autoComplete: row.auto_complete,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<WorkflowStep>): any {
        const dbData: any = {};
        if (data.workflowId !== undefined) dbData.workflow_id = data.workflowId;
        if (data.stepNumber !== undefined) dbData.step_number = data.stepNumber;
        if (data.name !== undefined) dbData.name = data.name;
        if (data.description !== undefined) dbData.description = data.description;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.assignedToId !== undefined) dbData.assigned_to_id = data.assignedToId;
        if (data.requiredRole !== undefined) dbData.required_role = data.requiredRole;
        if (data.startedDate !== undefined) dbData.started_date = data.startedDate;
        if (data.completedDate !== undefined) dbData.completed_date = data.completedDate;
        if (data.dueDate !== undefined) dbData.due_date = data.dueDate;
        if (data.completedById !== undefined) dbData.completed_by_id = data.completedById;
        if (data.comments !== undefined) dbData.comments = data.comments;
        if (data.attachments !== undefined) dbData.attachments = data.attachments;
        if (data.isOptional !== undefined) dbData.is_optional = data.isOptional;
        if (data.autoComplete !== undefined) dbData.auto_complete = data.autoComplete;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<WorkflowStep[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('workflow_steps').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<WorkflowStep> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('workflow_steps')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<WorkflowStep>): Promise<WorkflowStep> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('workflow_steps')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<WorkflowStep>): Promise<WorkflowStep> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('workflow_steps')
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
            .from('workflow_steps')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<WorkflowStep[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('workflow_steps').select('*');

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
