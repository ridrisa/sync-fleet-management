import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Document } from '@/entities/Document';
import { Driver } from '@/entities/Driver';
import { Vehicle } from '@/entities/Vehicle';
import { User } from '@/entities/User';
import { UploadFile } from '@/integrations/Core';
import { Loader2, Upload } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface UploadDocumentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onDocumentUploaded: () => void;
}

const UploadDocumentDialog: React.FC<UploadDocumentDialogProps> = ({ open, onOpenChange, onDocumentUploaded }) => {
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<any | null>(null);
    const [drivers, setDrivers] = useState<any[]>([]);
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        type: 'License',
        relatedEntityType: 'Driver',
        relatedEntityId: '',
        issuedDate: '',
        expiryDate: '',
        description: '',
        isConfidential: false,
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [user, driverData, vehicleData] = await Promise.all([
                    User.me(),
                    Driver.list(),
                    Vehicle.list()
                ]);
                setCurrentUser(user);
                setDrivers(driverData);
                setVehicles(vehicleData);
            } catch (error) {
                console.error("Failed to fetch data:", error);
            }
        };
        if (open) {
            fetchData();
        }
    }, [open]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData((prev) => ({ ...prev, [name]: checked }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            if (!formData.name) {
                setFormData(prev => ({ ...prev, name: file.name.split('.')[0] }));
            }
        }
    };

    const handleSubmit = async () => {
        if (!formData.name || !formData.relatedEntityId || !selectedFile) {
            toast({ title: 'Error', description: 'Please fill all required fields and select a file.', variant: 'destructive' });
            return;
        }

        setIsSaving(true);
        setIsUploading(true);

        try {
            // Upload file first
            const uploadResult = await UploadFile({ file: selectedFile });

            setIsUploading(false);

            // Create document record
            await Document.create({
                ...formData,
                fileUrl: uploadResult.file_url,
                fileName: selectedFile.name,
                fileSize: selectedFile.size,
                mimeType: selectedFile.type,
                uploadedById: currentUser.id,
                status: 'Active'
            });

            toast({
                title: 'Success',
                description: 'Document uploaded successfully.',
            });
            onDocumentUploaded();
            onOpenChange(false);
            setFormData({
                name: '',
                type: 'License',
                relatedEntityType: 'Driver',
                relatedEntityId: '',
                issuedDate: '',
                expiryDate: '',
                description: '',
                isConfidential: false,
            });
            setSelectedFile(null);
        } catch (error) {
            console.error('Failed to upload document:', error);
            toast({
                title: 'Error',
                description: 'Failed to upload document. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSaving(false);
            setIsUploading(false);
        }
    };

    const getRelatedEntities = () => {
        switch (formData.relatedEntityType) {
            case 'Driver': return drivers;
            case 'Vehicle': return vehicles;
            default: return [];
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Upload Document</DialogTitle>
                    <DialogDescription>Upload and categorize a new document.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="file" className="text-right">File</Label>
                        <div className="col-span-3">
                            <Input
                                id="file"
                                type="file"
                                onChange={handleFileSelect}
                                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                            />
                            {selectedFile && (
                                <p className="text-xs text-muted-foreground mt-1">
                                    Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">Name</Label>
                        <Input id="name" name="name" value={formData.name} onChange={handleInputChange} className="col-span-3" placeholder="Document name" />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="type" className="text-right">Type</Label>
                        <Select name="type" value={formData.type} onValueChange={(value) => handleSelectChange('type', value)}>
                            <SelectTrigger className="col-span-3"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="License">License</SelectItem>
                                <SelectItem value="Insurance">Insurance</SelectItem>
                                <SelectItem value="Contract">Contract</SelectItem>
                                <SelectItem value="Iqama">Iqama</SelectItem>
                                <SelectItem value="Visa">Visa</SelectItem>
                                <SelectItem value="Medical Certificate">Medical Certificate</SelectItem>
                                <SelectItem value="Training Certificate">Training Certificate</SelectItem>
                                <SelectItem value="Vehicle Registration">Vehicle Registration</SelectItem>
                                <SelectItem value="Promissory Note">Promissory Note</SelectItem>
                                <SelectItem value="Receipt">Receipt</SelectItem>
                                <SelectItem value="Report">Report</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="relatedEntityType" className="text-right">Related To</Label>
                        <Select name="relatedEntityType" value={formData.relatedEntityType} onValueChange={(value) => handleSelectChange('relatedEntityType', value)}>
                            <SelectTrigger className="col-span-3"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Driver">Driver</SelectItem>
                                <SelectItem value="Vehicle">Vehicle</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="relatedEntityId" className="text-right">Select Item</Label>
                        <Select name="relatedEntityId" value={formData.relatedEntityId} onValueChange={(value) => handleSelectChange('relatedEntityId', value)}>
                            <SelectTrigger className="col-span-3"><SelectValue placeholder="Select item" /></SelectTrigger>
                            <SelectContent>
                                {getRelatedEntities().map(entity => (
                                    <SelectItem key={entity.id} value={entity.id}>
                                        {formData.relatedEntityType === 'Driver' ? entity.name : `${entity.make} ${entity.model} (${entity.plateNumber})`}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="issuedDate" className="text-right">Issued Date</Label>
                        <Input id="issuedDate" name="issuedDate" type="date" value={formData.issuedDate} onChange={handleInputChange} className="col-span-3" />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="expiryDate" className="text-right">Expiry Date</Label>
                        <Input id="expiryDate" name="expiryDate" type="date" value={formData.expiryDate} onChange={handleInputChange} className="col-span-3" />
                    </div>

                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="description" className="text-right pt-2">Description</Label>
                        <Textarea id="description" name="description" value={formData.description} onChange={handleInputChange} className="col-span-3" placeholder="Document description..." />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="isConfidential" className="text-right">Confidential</Label>
                        <div className="col-span-3">
                            <input
                                type="checkbox"
                                id="isConfidential"
                                name="isConfidential"
                                checked={formData.isConfidential}
                                onChange={handleInputChange}
                                className="rounded"
                            />
                            <label htmlFor="isConfidential" className="ml-2 text-sm">This document contains confidential information</label>
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isUploading ? (
                            <>
                                <Upload className="mr-2 h-4 w-4 animate-pulse" />
                                Uploading...
                            </>
                        ) : isSaving ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            'Upload Document'
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default UploadDocumentDialog;