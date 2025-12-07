import { getSupabaseClient } from '@/lib/supabase/client'

export class Document {
    id: string;
    name: string;
    type: 'License' | 'Insurance' | 'Contract' | 'Iqama' | 'Visa' | 'Medical Certificate' | 'Training Certificate' | 'Vehicle Registration' | 'Promissory Note' | 'Receipt' | 'Report' | 'Other';
    fileUrl: string;
    fileName: string;
    fileSize?: number;
    mimeType?: string;
    relatedEntityType: 'Driver' | 'Vehicle' | 'Expense' | 'LeaveRequest' | 'LoanRequest' | 'FacilitiesLog' | 'Workflow';
    relatedEntityId: string;
    uploadedById: string;
    issuedDate?: string;
    expiryDate?: string;
    status?: 'Active' | 'Expired' | 'Expiring Soon' | 'Pending Renewal' | 'Archived';
    tags?: string[];
    description?: string;
    isConfidential?: boolean;
    organizationId: string;
    createdAt?: string;

    constructor(data: Partial<Document>) {
        Object.assign(this, data);
    }

    private static mapFromDb(row: any): Document {
        return new Document({
            id: row.id,
            name: row.name,
            type: row.type,
            fileUrl: row.file_url,
            fileName: row.file_name,
            fileSize: row.file_size,
            mimeType: row.mime_type,
            relatedEntityType: row.related_entity_type,
            relatedEntityId: row.related_entity_id,
            uploadedById: row.uploaded_by_id,
            issuedDate: row.issued_date,
            expiryDate: row.expiry_date,
            status: row.status,
            tags: row.tags,
            description: row.description,
            isConfidential: row.is_confidential,
            organizationId: row.organization_id,
            createdAt: row.created_at,
        });
    }

    private static mapToDb(data: Partial<Document>): any {
        const dbData: any = {};
        if (data.name !== undefined) dbData.name = data.name;
        if (data.type !== undefined) dbData.type = data.type;
        if (data.fileUrl !== undefined) dbData.file_url = data.fileUrl;
        if (data.fileName !== undefined) dbData.file_name = data.fileName;
        if (data.fileSize !== undefined) dbData.file_size = data.fileSize;
        if (data.mimeType !== undefined) dbData.mime_type = data.mimeType;
        if (data.relatedEntityType !== undefined) dbData.related_entity_type = data.relatedEntityType;
        if (data.relatedEntityId !== undefined) dbData.related_entity_id = data.relatedEntityId;
        if (data.uploadedById !== undefined) dbData.uploaded_by_id = data.uploadedById;
        if (data.issuedDate !== undefined) dbData.issued_date = data.issuedDate;
        if (data.expiryDate !== undefined) dbData.expiry_date = data.expiryDate;
        if (data.status !== undefined) dbData.status = data.status;
        if (data.tags !== undefined) dbData.tags = data.tags;
        if (data.description !== undefined) dbData.description = data.description;
        if (data.isConfidential !== undefined) dbData.is_confidential = data.isConfidential;
        if (data.organizationId !== undefined) dbData.organization_id = data.organizationId;
        return dbData;
    }

    static async list(sort?: string): Promise<Document[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('documents').select('*');

        if (sort) {
            const [column, order] = sort.split(':');
            const dbColumn = column.replace(/([A-Z])/g, '_$1').toLowerCase();
            query = query.order(dbColumn, { ascending: order !== 'desc' });
        }

        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(row => this.mapFromDb(row));
    }

    static async get(id: string): Promise<Document> {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('documents')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return this.mapFromDb(data);
    }

    static async create(data: Partial<Document>): Promise<Document> {
        const supabase = getSupabaseClient();
        const { data: created, error } = await supabase
            .from('documents')
            .insert(this.mapToDb(data))
            .select()
            .single();

        if (error) throw error;
        return this.mapFromDb(created);
    }

    static async update(id: string, data: Partial<Document>): Promise<Document> {
        const supabase = getSupabaseClient();
        const { data: updated, error } = await supabase
            .from('documents')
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
            .from('documents')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    static async filter(criteria: any, sort?: string): Promise<Document[]> {
        const supabase = getSupabaseClient();
        let query = supabase.from('documents').select('*');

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
