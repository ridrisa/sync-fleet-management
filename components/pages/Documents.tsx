import React, { useState, useEffect } from 'react';
import { Document } from '@/entities/Document';
import { User } from '@/entities/User';
import { Driver } from '@/entities/Driver';
import { Vehicle } from '@/entities/Vehicle';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, FileText, AlertTriangle, Download, Eye, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format, isAfter, isBefore, addDays } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import UploadDocumentDialog from '@/components/UploadDocumentDialog';

const Documents: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [documents, setDocuments] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [dialogState, setDialogState] = useState({
        uploadDocument: false,
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [documentData, drivers, vehicles] = await Promise.all([
                Document.list("createdAt:desc"),
                Driver.list(),
                Vehicle.list()
            ]);

            const driverMap = new Map(drivers.map(d => [d.id, d]));
            const vehicleMap = new Map(vehicles.map(v => [v.id, v]));

            const populatedDocuments = documentData.map(doc => {
                let relatedEntity = null;
                if (doc.relatedEntityType === 'Driver') {
                    relatedEntity = driverMap.get(doc.relatedEntityId);
                } else if (doc.relatedEntityType === 'Vehicle') {
                    relatedEntity = vehicleMap.get(doc.relatedEntityId);
                }

                // Update document status based on expiry date
                let status = doc.status;
                if (doc.expiryDate) {
                    const expiryDate = new Date(doc.expiryDate);
                    const today = new Date();
                    const thirtyDaysFromNow = addDays(today, 30);

                    if (isBefore(expiryDate, today)) {
                        status = 'Expired';
                    } else if (isBefore(expiryDate, thirtyDaysFromNow)) {
                        status = 'Expiring Soon';
                    }
                }

                return {
                    ...doc,
                    status,
                    relatedEntity
                };
            });

            setDocuments(populatedDocuments);
        } catch (error) {
            console.error('Failed to fetch documents:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'Active': return 'success';
            case 'Expired': return 'destructive';
            case 'Expiring Soon': return 'warning';
            case 'Pending Renewal': return 'secondary';
            case 'Archived': return 'outline';
            default: return 'outline';
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'License': return <FileText className="h-4 w-4 text-blue-500" />;
            case 'Insurance': return <FileText className="h-4 w-4 text-green-500" />;
            case 'Contract': return <FileText className="h-4 w-4 text-purple-500" />;
            case 'Iqama': return <FileText className="h-4 w-4 text-orange-500" />;
            case 'Visa': return <FileText className="h-4 w-4 text-red-500" />;
            default: return <FileText className="h-4 w-4 text-gray-500" />;
        }
    };

    const filteredDocuments = documents.filter(doc => {
        const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doc.type.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'all' || doc.type === filterType;
        return matchesSearch && matchesType;
    });

    const renderDocumentList = (docs: any[]) => {
        if (isLoading) {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i}><CardContent className="p-4"><Skeleton className="h-24 w-full" /></CardContent></Card>
                    ))}
                </div>
            );
        }

        if (docs.length === 0) {
            return <p className="text-center text-muted-foreground py-8">No documents found.</p>;
        }

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {docs.map(doc => (
                    <Card key={doc.id} className="hover:shadow-md transition-shadow">
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                    {getTypeIcon(doc.type)}
                                    <div>
                                        <CardTitle className="text-sm font-medium truncate">{doc.name}</CardTitle>
                                        <CardDescription className="text-xs">{doc.type}</CardDescription>
                                    </div>
                                </div>
                                <Badge variant={getStatusVariant(doc.status)} className="text-xs">
                                    {doc.status}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                            <div className="space-y-2 text-xs text-muted-foreground">
                                <div className="flex justify-between">
                                    <span>Related to:</span>
                                    <span className="font-medium">
                                        {doc.relatedEntityType === 'Driver'
                                            ? doc.relatedEntity?.name || 'Unknown Driver'
                                            : doc.relatedEntityType === 'Vehicle'
                                                ? `${doc.relatedEntity?.make} ${doc.relatedEntity?.model}` || 'Unknown Vehicle'
                                                : doc.relatedEntityType
                                        }
                                    </span>
                                </div>
                                {doc.expiryDate && (
                                    <div className="flex justify-between">
                                        <span>Expires:</span>
                                        <span className={`font-medium ${doc.status === 'Expired' ? 'text-red-600' :
                                                doc.status === 'Expiring Soon' ? 'text-yellow-600' : ''
                                            }`}>
                                            {format(new Date(doc.expiryDate), 'MMM d, yyyy')}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <span>Uploaded:</span>
                                    <span>{format(new Date(doc.createdAt), 'MMM d, yyyy')}</span>
                                </div>
                            </div>
                            <div className="flex gap-2 mt-4">
                                <Button size="sm" variant="outline" className="flex-1" onClick={() => window.open(doc.fileUrl, '_blank')}>
                                    <Eye className="h-3 w-3 mr-1" />
                                    View
                                </Button>
                                <Button size="sm" variant="outline" className="flex-1" onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = doc.fileUrl;
                                    link.download = doc.fileName;
                                    link.click();
                                }}>
                                    <Download className="h-3 w-3 mr-1" />
                                    Download
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    };

    const expiringDocuments = documents.filter(d => d.status === 'Expiring Soon' || d.status === 'Expired');

    return (
        <div>
            <PageHeader
                title="Document Management"
                subtitle="Manage and track important documents and their expiry dates."
            >
                <Button onClick={() => setDialogState({ ...dialogState, uploadDocument: true })}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Upload Document
                </Button>
            </PageHeader>

            {expiringDocuments.length > 0 && (
                <Card className="mb-6 border-yellow-200 bg-yellow-50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-yellow-800">
                            <AlertTriangle className="h-5 w-5" />
                            Documents Requiring Attention
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {expiringDocuments.slice(0, 3).map(doc => (
                                <div key={doc.id} className="flex justify-between items-center text-sm">
                                    <span>{doc.name} ({doc.type})</span>
                                    <Badge variant={getStatusVariant(doc.status)}>{doc.status}</Badge>
                                </div>
                            ))}
                            {expiringDocuments.length > 3 && (
                                <p className="text-xs text-muted-foreground">
                                    And {expiringDocuments.length - 3} more documents...
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="flex gap-4 mb-6">
                <Input
                    placeholder="Search documents..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                />
                <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-48">
                        <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="License">License</SelectItem>
                        <SelectItem value="Insurance">Insurance</SelectItem>
                        <SelectItem value="Contract">Contract</SelectItem>
                        <SelectItem value="Iqama">Iqama</SelectItem>
                        <SelectItem value="Visa">Visa</SelectItem>
                        <SelectItem value="Medical Certificate">Medical Certificate</SelectItem>
                        <SelectItem value="Training Certificate">Training Certificate</SelectItem>
                        <SelectItem value="Vehicle Registration">Vehicle Registration</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <Tabs defaultValue="all" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="all">All Documents</TabsTrigger>
                    <TabsTrigger value="expiring">Expiring Soon</TabsTrigger>
                    <TabsTrigger value="expired">Expired</TabsTrigger>
                    <TabsTrigger value="active">Active</TabsTrigger>
                </TabsList>
                <TabsContent value="all" className="mt-4">
                    {renderDocumentList(filteredDocuments)}
                </TabsContent>
                <TabsContent value="expiring" className="mt-4">
                    {renderDocumentList(filteredDocuments.filter(d => d.status === 'Expiring Soon'))}
                </TabsContent>
                <TabsContent value="expired" className="mt-4">
                    {renderDocumentList(filteredDocuments.filter(d => d.status === 'Expired'))}
                </TabsContent>
                <TabsContent value="active" className="mt-4">
                    {renderDocumentList(filteredDocuments.filter(d => d.status === 'Active'))}
                </TabsContent>
            </Tabs>

            <UploadDocumentDialog
                open={dialogState.uploadDocument}
                onOpenChange={() => setDialogState({ ...dialogState, uploadDocument: false })}
                onDocumentUploaded={fetchData}
            />
        </div>
    );
};

export default Documents;