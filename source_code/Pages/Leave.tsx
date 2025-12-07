import React, { useEffect, useState } from 'react';
import { LeaveRequest } from '@/entities/LeaveRequest';
import { Button } from '@/components/ui/button';
import { PlusCircle, Calendar, Clock, User, Filter, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import AddLeaveRequestDialog from '@/components/AddLeaveRequestDialog';
import LeaveRequestDetailDialog from '@/components/LeaveRequestDetailDialog';

const Leave: React.FC = () => {
    const [requests, setRequests] = useState<any[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    useEffect(() => {
        fetchRequests();
    }, []);

    useEffect(() => {
        filterRequests();
    }, [requests, searchTerm, filterStatus]);

    const fetchRequests = async () => {
        setIsLoading(true);
        try {
            const requestList = await LeaveRequest.list('createdAt:desc');
            setRequests(requestList);
        } catch (error) {
            console.error("Failed to fetch leave requests:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const filterRequests = () => {
        let filtered = requests;

        if (searchTerm) {
            filtered = filtered.filter(request =>
                request.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                request.leaveType.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (filterStatus !== 'all') {
            filtered = filtered.filter(request => request.status === filterStatus);
        }

        setFilteredRequests(filtered);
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

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved':
                return 'bg-green-100 text-green-800';
            case 'Pending Approval':
                return 'bg-yellow-100 text-yellow-800';
            case 'Rejected':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getLeaveTypeIcon = (type: string) => {
        switch (type) {
            case 'Annual':
                return '🏖️';
            case 'Sick':
                return '🏥';
            case 'Emergency':
                return '🚨';
            case 'Unpaid':
                return '💼';
            default:
                return '📅';
        }
    };

    const LeaveRequestCard = ({ request }) => (
        <Card className="mobile-card cursor-pointer" onClick={() => handleViewRequest(request)}>
            <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center">
                            <User size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-900">{request.driverName}</p>
                            <p className="text-sm text-gray-600 flex items-center">
                                <span className="mr-1">{getLeaveTypeIcon(request.leaveType)}</span>
                                {request.leaveType}
                            </p>
                        </div>
                    </div>
                    <Badge className={`${getStatusColor(request.status)} border-0`}>
                        {request.status}
                    </Badge>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                        <Calendar size={16} className="mr-2" />
                        <span>
                            {format(new Date(request.startDate), 'MMM d')} - {format(new Date(request.endDate), 'MMM d, yyyy')}
                        </span>
                    </div>

                    <div className="flex items-center text-sm text-gray-600">
                        <Clock size={16} className="mr-2" />
                        <span>
                            {Math.ceil((new Date(request.endDate).getTime() - new Date(request.startDate).getTime()) / (1000 * 60 * 60 * 24))} days
                        </span>
                    </div>
                </div>

                {request.reason && (
                    <div className="mt-3 p-2 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-700 line-clamp-2">{request.reason}</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );

    const stats = {
        total: requests.length,
        pending: requests.filter(r => r.status === 'Pending Approval').length,
        approved: requests.filter(r => r.status === 'Approved').length,
        rejected: requests.filter(r => r.status === 'Rejected').length,
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Leave Requests</h1>
                    <p className="text-gray-600">Manage driver leave applications</p>
                </div>
                <Button
                    onClick={() => setIsAddDialogOpen(true)}
                    className="mobile-button bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                    <PlusCircle size={20} className="mr-2" />
                    New Request
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="mobile-card">
                    <CardContent className="p-4 text-center">
                        <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                        <p className="text-sm text-gray-600">Total Requests</p>
                    </CardContent>
                </Card>
                <Card className="mobile-card">
                    <CardContent className="p-4 text-center">
                        <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
                        <p className="text-sm text-gray-600">Pending</p>
                    </CardContent>
                </Card>
                <Card className="mobile-card">
                    <CardContent className="p-4 text-center">
                        <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
                        <p className="text-sm text-gray-600">Approved</p>
                    </CardContent>
                </Card>
                <Card className="mobile-card">
                    <CardContent className="p-4 text-center">
                        <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
                        <p className="text-sm text-gray-600">Rejected</p>
                    </CardContent>
                </Card>
            </div>

            {/* Search and Filter */}
            <div className="space-y-3">
                <div className="relative">
                    <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <Input
                        placeholder="Search by driver name or leave type..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 h-12 rounded-xl border-2"
                    />
                </div>

                <div className="flex space-x-2 overflow-x-auto pb-2">
                    {['all', 'Pending Approval', 'Approved', 'Rejected'].map((status) => (
                        <Button
                            key={status}
                            variant={filterStatus === status ? "default" : "outline"}
                            size="sm"
                            onClick={() => setFilterStatus(status)}
                            className={`whitespace-nowrap mobile-button ${filterStatus === status
                                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600'
                                    : ''
                                }`}
                        >
                            {status === 'all' ? 'All' : status}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Leave Requests List */}
            <div className="space-y-4">
                {isLoading ? (
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <Card key={i} className="mobile-card">
                                <CardContent className="p-4">
                                    <div className="animate-pulse space-y-3">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                                            <div className="space-y-2 flex-1">
                                                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                                                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : filteredRequests.length > 0 ? (
                    <div className="space-y-4">
                        {filteredRequests.map((request) => (
                            <LeaveRequestCard key={request.id} request={request} />
                        ))}
                    </div>
                ) : (
                    <Card className="mobile-card">
                        <CardContent className="p-8 text-center">
                            <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Leave Requests Found</h3>
                            <p className="text-gray-600 mb-4">
                                {searchTerm || filterStatus !== 'all'
                                    ? 'Try adjusting your search or filter criteria.'
                                    : 'No leave requests have been submitted yet.'}
                            </p>
                            <Button
                                onClick={() => setIsAddDialogOpen(true)}
                                className="mobile-button bg-gradient-to-r from-blue-600 to-indigo-600"
                            >
                                <PlusCircle size={20} className="mr-2" />
                                Create First Request
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Dialogs */}
            <AddLeaveRequestDialog
                open={isAddDialogOpen}
                onOpenChange={setIsAddDialogOpen}
                onRequestAdded={handleRequestAdded}
            />
            {selectedRequest && (
                <LeaveRequestDetailDialog
                    open={!!selectedRequest}
                    onOpenChange={() => setSelectedRequest(null)}
                    request={selectedRequest}
                    onRequestUpdated={handleRequestUpdated}
                />
            )}
        </div>
    );
};

export default Leave;