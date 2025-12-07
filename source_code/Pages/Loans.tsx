import React, { useEffect, useState } from 'react';
import { LoanRequest } from '@/entities/LoanRequest';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import AddLoanRequestDialog from '@/components/AddLoanRequestDialog';
import LoanRequestDetailDialog from '@/components/LoanRequestDetailDialog';
import useAppLevelAuth from '@/hooks/useAppLevelAuth';
import { Skeleton } from '@/components/ui/skeleton';

const Loans: React.FC = () => {
    const { isLoggedIn, isFirstLoad } = useAppLevelAuth();
    const [requests, setRequests] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<any | null>(null);

    useEffect(() => {
        if (isLoggedIn) {
            fetchRequests();
        } else if (!isFirstLoad) {
            setIsLoading(false);
        }
    }, [isLoggedIn, isFirstLoad]);

    const fetchRequests = async () => {
        setIsLoading(true);
        try {
            const requestList = await LoanRequest.list('createdAt:desc');
            setRequests(requestList);
        } catch (error) {
            console.error("Failed to fetch loan requests:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRequestAdded = () => {
        fetchRequests();
    };

    const handleRequestUpdated = () => {
        fetchRequests();
    };

    const handleViewRequest = (request: any) => {
        setSelectedRequest(request);
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'Approved':
                return 'default';
            case 'Pending Approval':
                return 'secondary';
            case 'Rejected':
                return 'destructive';
            default:
                return 'outline';
        }
    };

    const renderSkeleton = () => (
        [...Array(5)].map((_, i) => (
            <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                <TableCell><Skeleton className="h-6 w-28 rounded-full" /></TableCell>
                <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                <TableCell className="text-right"><Skeleton className="h-8 w-16" /></TableCell>
            </TableRow>
        ))
    );

    return (
        <div>
            <PageHeader title="Loan Requests" subtitle="Manage driver loan applications.">
                <Button onClick={() => setIsAddDialogOpen(true)} disabled={!isLoggedIn}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Request
                </Button>
            </PageHeader>
            <Card>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Driver Name</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Installments</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Repayment</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                renderSkeleton()
                            ) : isLoggedIn && requests.length > 0 ? (
                                requests.map((request) => (
                                    <TableRow key={request.id} onClick={() => handleViewRequest(request)} className="cursor-pointer hover:bg-muted/50">
                                        <TableCell className="font-medium">{request.driverName}</TableCell>
                                        <TableCell>${request.amount.toLocaleString()}</TableCell>
                                        <TableCell>{request.installments}</TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusVariant(request.status)}>{request.status}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={request.repaymentStatus === 'Paid Off' ? 'default' : 'outline'}>
                                                {request.repaymentStatus}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm">View</Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center h-24">
                                        {isLoggedIn ? 'No loan requests found.' : 'Please log in to view loan requests.'}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            <AddLoanRequestDialog
                open={isAddDialogOpen}
                onOpenChange={setIsAddDialogOpen}
                onRequestAdded={handleRequestAdded}
            />
            {selectedRequest && (
                <LoanRequestDetailDialog
                    open={!!selectedRequest}
                    onOpenChange={() => setSelectedRequest(null)}
                    request={selectedRequest}
                    onRequestUpdated={handleRequestUpdated}
                />
            )}
        </div>
    );
};

export default Loans;