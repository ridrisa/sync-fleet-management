"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Driver } from '@/entities/Driver';
import { Vehicle } from '@/entities/Vehicle';
import { VehicleAssignment } from '@/entities/VehicleAssignment';
import { Penalty } from '@/entities/Penalty';
import { Warning } from '@/entities/Warning';
import { Bed } from '@/entities/Bed';
import { Room } from '@/entities/Room';
import { Apartment } from '@/entities/Apartment';
import { Accommodation } from '@/entities/Accommodation';
import { Document } from '@/entities/Document';
import { CODLog } from '@/entities/CODLog';
import { SalaryRecord } from '@/entities/SalaryRecord';
import { LoanRequest } from '@/entities/LoanRequest';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, Car, BedDouble, ShieldAlert, FileText, PlusCircle, HandCoins, Banknote, DollarSign, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format, isBefore, addDays } from 'date-fns';
import EditDriverDialog from '@/components/EditDriverDialog';
import AddPenaltyDialog from '@/components/AddPenaltyDialog';
import AssignVehicleDialog from '@/components/AssignVehicleDialog';
import ManageBedDialog from '@/components/ManageBedDialog';
import AddCODLogDialog from '@/components/AddCODLogDialog';
import AddWarningDialog from '@/components/AddWarningDialog';
import UploadDocumentDialog from '@/components/UploadDocumentDialog';

const DriverDetail: React.FC = () => {
    const router = useRouter();
    const [driverId, setDriverId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [driver, setDriver] = useState<any>(null);
    const [assignments, setAssignments] = useState<any[]>([]);
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [accommodationDetails, setAccommodationDetails] = useState<any>(null);
    const [documents, setDocuments] = useState<any[]>([]);
    const [penalties, setPenalties] = useState<any[]>([]);
    const [warnings, setWarnings] = useState<any[]>([]);
    const [codLogs, setCodLogs] = useState<any[]>([]);
    const [salaryRecords, setSalaryRecords] = useState<any[]>([]);
    const [loanRequests, setLoanRequests] = useState<any[]>([]);

    const [dialogState, setDialogState] = useState({
        editDriver: false,
        addPenalty: false,
        addWarning: false,
        assignVehicle: false,
        manageBed: false,
        addCODLog: false,
        uploadDocument: false,
    });

    useEffect(() => {
        const id = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('id') : null;
        setDriverId(id);
        if (id) {
            fetchData(id);
        }
    }, []);

    const fetchData = async (id: string) => {
        setIsLoading(true);
        try {
            const driverData = await Driver.get(id);
            setDriver(driverData);

            const [
                assignmentData,
                vehicleData,
                bedData,
                documentData,
                penaltyData,
                warningData,
                codLogData,
                salaryData,
                loanData,
            ] = await Promise.all([
                VehicleAssignment.filter({ driverId: id }, "assignmentDate:desc"),
                Vehicle.list(),
                Bed.filter({ occupantDriverId: id }),
                Document.filter({ relatedEntityType: 'Driver', relatedEntityId: id }),
                Penalty.filter({ driverId: id }, "penaltyDate:desc"),
                Warning.filter({ driverId: id }, "warningDate:desc"),
                CODLog.filter({ driverId: id }, "transactionDate:desc"),
                SalaryRecord.filter({ driverId: id }, "paymentDate:desc"),
                LoanRequest.filter({ driverId: id }, "createdAt:desc"),
            ]);

            setAssignments(assignmentData);
            setVehicles(vehicleData);
            setPenalties(penaltyData);
            setWarnings(warningData);
            setCodLogs(codLogData);
            setSalaryRecords(salaryData);
            setLoanRequests(loanData);

            setDocuments(documentData.map(doc => {
                let status = 'Active';
                if (doc.expiryDate) {
                    const expiry = new Date(doc.expiryDate);
                    if (isBefore(expiry, new Date())) status = 'Expired';
                    else if (isBefore(expiry, addDays(new Date(), 30))) status = 'Expiring Soon';
                }
                return { ...doc, status };
            }));

            if (bedData.length > 0) {
                const bed = bedData[0];
                const room = await Room.get(bed.roomId);
                const apartment = await Apartment.get(room.apartmentId);
                const accommodation = await Accommodation.get(apartment.accommodationId);
                setAccommodationDetails({ bed, room, apartment, accommodation });
            } else {
                setAccommodationDetails(null);
            }

        } catch (error) {
            console.error('Failed to fetch driver data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'active': return 'default';
            case 'pending onboarding': return 'secondary';
            case 'on leave': return 'outline';
            case 'offboarding': return 'destructive';
            default: return 'outline';
        }
    };

    const getDocumentStatusVariant = (status: string) => {
        switch (status) {
            case 'Active': return 'default';
            case 'Expired': return 'destructive';
            case 'Expiring Soon': return 'secondary';
            default: return 'outline';
        }
    };

    if (isLoading || !driver) {
        return (
            <div>
                <PageHeader title={<Skeleton className="h-8 w-48" />} subtitle={<Skeleton className="h-4 w-64" />} />
                <Skeleton className="h-96 w-full" />
            </div>
        );
    }

    return (
        <div>
            <PageHeader
                title={driver.name}
                subtitle={`Employee ID: ${driver.employeeId}`}
                onBack={() => router.back()}
            >
                <Button onClick={() => setDialogState({ ...dialogState, editDriver: true })}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Driver
                </Button>
            </PageHeader>

            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-8">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="vehicle">Vehicle</TabsTrigger>
                    <TabsTrigger value="cod">COD</TabsTrigger>
                    <TabsTrigger value="loans">Loans</TabsTrigger>
                    <TabsTrigger value="salary">Salary</TabsTrigger>
                    <TabsTrigger value="accommodation">Accommodation</TabsTrigger>
                    <TabsTrigger value="violations">Violations</TabsTrigger>
                    <TabsTrigger value="documents">Documents</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-6">
                    <Card>
                        <CardHeader><CardTitle>Driver Information</CardTitle></CardHeader>
                        <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                            <div><strong>Status:</strong> <Badge variant={getStatusVariant(driver.status)}>{driver.status}</Badge></div>
                            <div><strong>Contact:</strong> {driver.contactNumber}</div>
                            <div><strong>Joining Date:</strong> {format(new Date(driver.joiningDate), 'PPP')}</div>
                            <div><strong>Nationality:</strong> {driver.nationality}</div>
                            <div><strong>Position:</strong> {driver.position}</div>
                            <div><strong>License No:</strong> {driver.licenseNumber}</div>
                            <div><strong>License Expiry:</strong> {driver.licenseExpiryDate ? format(new Date(driver.licenseExpiryDate), 'PPP') : 'N/A'}</div>
                            <div><strong>Iqama No:</strong> {driver.iqamaNumber || 'N/A'}</div>
                            <div className="bg-gray-50 p-2 rounded-md"><strong>Annual Leave:</strong> {driver.annualLeaveBalance ?? 21} days</div>
                            <div className="bg-gray-50 p-2 rounded-md"><strong>Sick Leave:</strong> {driver.sickLeaveBalance ?? 14} days</div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="vehicle" className="mt-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div className="space-y-1.5">
                                <CardTitle className="flex items-center"><Car className="mr-2 h-5 w-5 text-blue-600" />Vehicle History</CardTitle>
                                <CardDescription>Current and past vehicle assignments.</CardDescription>
                            </div>
                            <Button size="sm" onClick={() => setDialogState({ ...dialogState, assignVehicle: true })}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Assign Vehicle
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader><TableRow><TableHead>Vehicle</TableHead><TableHead>Plate</TableHead><TableHead>Assigned</TableHead><TableHead>Returned</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {assignments.map(a => {
                                        const v = vehicles.find(v => v.id === a.vehicleId);
                                        return (
                                            <TableRow key={a.id}>
                                                <TableCell>{v ? `${v.make} ${v.model}` : 'N/A'}</TableCell>
                                                <TableCell>{v ? v.plateNumber : 'N/A'}</TableCell>
                                                <TableCell>{format(new Date(a.assignmentDate), 'PPP')}</TableCell>
                                                <TableCell>{a.returnDate ? format(new Date(a.returnDate), 'PPP') : '-'}</TableCell>
                                                <TableCell><Badge variant={a.isActive ? 'default' : 'outline'}>{a.isActive ? 'Active' : 'Returned'}</Badge></TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="cod" className="mt-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div className="space-y-1.5">
                                <CardTitle className="flex items-center"><DollarSign className="mr-2 h-5 w-5 text-emerald-600" />COD Logs</CardTitle>
                                <CardDescription>Cash on Delivery transaction history.</CardDescription>
                            </div>
                            <Button size="sm" onClick={() => setDialogState({ ...dialogState, addCODLog: true })}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add Log
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Order ID</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {codLogs.map(log => (
                                        <TableRow key={log.id}>
                                            <TableCell>{format(new Date(log.transactionDate), 'PPP')}</TableCell>
                                            <TableCell>{log.orderId}</TableCell>
                                            <TableCell>${log.amount.toFixed(2)}</TableCell>
                                            <TableCell><Badge variant={log.status === 'Settled' ? 'default' : 'secondary'}>{log.status}</Badge></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="loans" className="mt-6">
                    <Card>
                        <CardHeader><CardTitle className="flex items-center"><HandCoins className="mr-2 h-5 w-5" />Loan History</CardTitle></CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Amount</TableHead><TableHead>Installments</TableHead><TableHead>Status</TableHead><TableHead>Repayment</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {loanRequests.map(loan => (
                                        <TableRow key={loan.id}>
                                            <TableCell>{format(new Date(loan.createdAt), 'PPP')}</TableCell>
                                            <TableCell>${loan.amount.toFixed(2)}</TableCell>
                                            <TableCell>{loan.installments}</TableCell>
                                            <TableCell><Badge variant={loan.status === 'Approved' ? 'default' : 'secondary'}>{loan.status}</Badge></TableCell>
                                            <TableCell><Badge variant={loan.repaymentStatus === 'Paid Off' ? 'default' : 'outline'}>{loan.repaymentStatus}</Badge></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="salary" className="mt-6">
                    <Card>
                        <CardHeader><CardTitle className="flex items-center"><Banknote className="mr-2 h-5 w-5" />Salary History</CardTitle></CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader><TableRow><TableHead>Pay Period</TableHead><TableHead>Net Salary</TableHead><TableHead>Payment Date</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {salaryRecords.map(rec => (
                                        <TableRow key={rec.id}>
                                            <TableCell>{format(new Date(rec.payPeriodStart), 'PPP')} - {format(new Date(rec.payPeriodEnd), 'PPP')}</TableCell>
                                            <TableCell>${rec.netSalary.toFixed(2)}</TableCell>
                                            <TableCell>{format(new Date(rec.paymentDate), 'PPP')}</TableCell>
                                            <TableCell><Badge variant={rec.status === 'Paid' ? 'default' : 'secondary'}>{rec.status}</Badge></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="accommodation" className="mt-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center"><BedDouble className="mr-2 h-5 w-5 text-green-600" />Accommodation</CardTitle>
                            <Button size="sm" onClick={() => setDialogState({ ...dialogState, manageBed: true })}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                {accommodationDetails ? 'Re-assign' : 'Assign'}
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {accommodationDetails ? (
                                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 text-sm space-y-1">
                                    <p><strong>Building:</strong> {accommodationDetails.accommodation.name}</p>
                                    <p><strong>Apartment:</strong> {accommodationDetails.apartment.apartmentNumber}</p>
                                    <p><strong>Room:</strong> {accommodationDetails.room.roomIdentifier}</p>
                                    <p><strong>Bed:</strong> {accommodationDetails.bed.bedIdentifier}</p>
                                </div>
                            ) : (
                                <p className="text-muted-foreground">No accommodation assigned.</p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="violations" className="mt-6">
                    <div className="grid grid-cols-2 gap-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="flex items-center"><ShieldAlert className="mr-2 h-5 w-5 text-red-600" />Penalties</CardTitle>
                                <Button size="sm" variant="destructive" onClick={() => setDialogState({ ...dialogState, addPenalty: true })}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Add
                                </Button>
                            </CardHeader>
                            <CardContent>
                                <Table><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Reason</TableHead><TableHead>Amount</TableHead></TableRow></TableHeader>
                                    <TableBody>
                                        {penalties.map(p => (<TableRow key={p.id}><TableCell>{format(new Date(p.penaltyDate), 'PPP')}</TableCell><TableCell>{p.reason}</TableCell><TableCell>${p.amount || 0}</TableCell></TableRow>))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="flex items-center"><AlertTriangle className="mr-2 h-5 w-5 text-yellow-600" />Warnings</CardTitle>
                                <Button size="sm" variant="secondary" onClick={() => setDialogState({ ...dialogState, addWarning: true })}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Add
                                </Button>
                            </CardHeader>
                            <CardContent>
                                <Table><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Reason</TableHead><TableHead>Severity</TableHead></TableRow></TableHeader>
                                    <TableBody>
                                        {warnings.map(w => (<TableRow key={w.id}><TableCell>{format(new Date(w.warningDate), 'PPP')}</TableCell><TableCell>{w.reason}</TableCell><TableCell><Badge variant={w.severity === 'High' ? 'destructive' : 'secondary'}>{w.severity}</Badge></TableCell></TableRow>))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="documents" className="mt-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center"><FileText className="mr-2 h-5 w-5" />Documents</CardTitle>
                            <Button size="sm" onClick={() => setDialogState({ ...dialogState, uploadDocument: true })}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Upload
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead>Expiry</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {documents.map(doc => (
                                        <TableRow key={doc.id}>
                                            <TableCell>{doc.name}</TableCell>
                                            <TableCell>{doc.type}</TableCell>
                                            <TableCell>{doc.expiryDate ? format(new Date(doc.expiryDate), 'PPP') : 'N/A'}</TableCell>
                                            <TableCell><Badge variant={getDocumentStatusVariant(doc.status)}>{doc.status}</Badge></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            <EditDriverDialog
                open={dialogState.editDriver}
                onOpenChange={() => setDialogState({ ...dialogState, editDriver: false })}
                driver={driver}
                onDriverUpdated={() => fetchData(driverId!)}
            />
            <AddPenaltyDialog
                open={dialogState.addPenalty}
                onOpenChange={() => setDialogState({ ...dialogState, addPenalty: false })}
                driverId={driverId!}
                onPenaltyAdded={() => fetchData(driverId!)}
            />
            <AddWarningDialog
                open={dialogState.addWarning}
                onOpenChange={() => setDialogState({ ...dialogState, addWarning: false })}
                driverId={driverId!}
                onWarningAdded={() => fetchData(driverId!)}
            />
            <AssignVehicleDialog
                open={dialogState.assignVehicle}
                onOpenChange={() => setDialogState({ ...dialogState, assignVehicle: false })}
                driverId={driverId!}
                onAssign={() => fetchData(driverId!)}
            />
            <ManageBedDialog
                open={dialogState.manageBed}
                onOpenChange={() => setDialogState({ ...dialogState, manageBed: false })}
                driverId={driverId!}
                onBedManaged={() => fetchData(driverId!)}
            />
            <AddCODLogDialog
                open={dialogState.addCODLog}
                onOpenChange={() => setDialogState({ ...dialogState, addCODLog: false })}
                driverId={driverId!}
                onLogAdded={() => fetchData(driverId!)}
            />
            <UploadDocumentDialog
                open={dialogState.uploadDocument}
                onOpenChange={() => setDialogState({ ...dialogState, uploadDocument: false })}
                relatedEntityType="Driver"
                relatedEntityId={driverId!}
                onUploadComplete={() => fetchData(driverId!)}
            />
        </div>
    );
};

export default DriverDetail;