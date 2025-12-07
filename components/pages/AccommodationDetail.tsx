import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Accommodation } from '@/entities/Accommodation';
import { Apartment } from '@/entities/Apartment';
import { Room } from '@/entities/Room';
import { Bed } from '@/entities/Bed';
import { Driver } from '@/entities/Driver';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, PlusCircle, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import AddApartmentDialog from '@/components/AddApartmentDialog';
import AddRoomDialog from '@/components/AddRoomDialog';
import AddBedDialog from '@/components/AddBedDialog';
import ManageBedDialog from '@/components/ManageBedDialog';
import AddFacilityIssueDialog from '@/components/AddFacilityIssueDialog';
import _ from 'lodash';

const AccommodationDetail: React.FC = () => {
    const router = useRouter();
    const [accommodationId, setAccommodationId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [data, setData] = useState<any>(null);
    const [dialogState, setDialogState] = useState({
        addApartment: false,
        addRoomForApt: null,
        addBedForRoom: null,
        manageBed: null,
        reportIssue: false,
    });

    useEffect(() => {
        const id = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('id') : null;
        setAccommodationId(id);
        if (id) {
            fetchData();
        }
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        const id = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('id') : null;
        if (!id) {
            setIsLoading(false);
            return;
        }
        try {
            const [acc, apartments, rooms, beds, drivers] = await Promise.all([
                Accommodation.get(id),
                Apartment.list(`accommodationId:${id}`),
                Room.list(),
                Bed.list(),
                Driver.list(),
            ]);

            const driverMap = _.keyBy(drivers, 'id');

            const bedDetails = beds.map(bed => ({
                ...bed,
                driver: bed.assignedDriverId ? driverMap[bed.assignedDriverId] : null,
            }));

            const roomDetails = rooms
                .filter(room => apartments.some(apt => apt.id === room.apartmentId))
                .map(room => ({
                    ...room,
                    beds: bedDetails.filter(bed => bed.roomId === room.id),
                }));

            const apartmentDetails = apartments.map(apt => ({
                ...apt,
                rooms: roomDetails.filter(room => room.apartmentId === apt.id),
            }));

            setData({
                accommodation: acc,
                apartments: apartmentDetails,
            });

        } catch (error) {
            console.error("Failed to fetch accommodation details:", error);
            setData(null);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoBack = () => {
        router.back();
    };

    const getBedStatusBadge = (status: string) => {
        switch (status) {
            case 'Occupied':
                return <Badge variant="destructive">{status}</Badge>;
            case 'Available':
                return <Badge variant="default">{status}</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const openDialog = (type: keyof typeof dialogState, value: any = true) => {
        setDialogState(prev => ({ ...prev, [type]: value }));
    };

    const closeDialog = (type: keyof typeof dialogState) => {
        setDialogState(prev => ({ ...prev, [type]: type === 'addApartment' || type === 'reportIssue' ? false : null }));
        fetchData();
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <PageHeader title={<Skeleton className="h-8 w-48" />} subtitle={<Skeleton className="h-4 w-64" />} goBack={handleGoBack} />
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    if (!data?.accommodation) {
        return (
            <div className="space-y-6">
                <PageHeader title="Not Found" subtitle="Accommodation not found" goBack={handleGoBack} />
                <p>The accommodation you are looking for does not exist or could not be loaded.</p>
            </div>
        );
    }

    const { accommodation, apartments } = data;

    return (
        <div className="space-y-6">
            <PageHeader
                title={accommodation.name}
                subtitle={accommodation.address}
                goBack={handleGoBack}
                actions={
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => openDialog('reportIssue')}>
                            <AlertTriangle className="mr-2 h-4 w-4" /> Report Issue
                        </Button>
                        <Button onClick={() => openDialog('addApartment')}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Apartment
                        </Button>
                    </div>
                }
            />

            <div className="grid grid-cols-1 gap-6">
                {apartments.map((apt: any) => (
                    <Card key={apt.id}>
                        <CardHeader>
                            <CardTitle className="flex justify-between items-center">
                                <span>Apartment {apt.number}</span>
                                <Button variant="outline" size="sm" onClick={() => openDialog('addRoomForApt', apt.id)}>
                                    <PlusCircle className="mr-1 h-3 w-3" /> Add Room
                                </Button>
                            </CardTitle>
                            <CardDescription>{apt.rooms.length} Rooms</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {apt.rooms.map((room: any) => (
                                <Card key={room.id} className="bg-muted/30">
                                    <CardHeader>
                                        <CardTitle className="flex justify-between items-center text-lg">
                                            <span>Room {room.number}</span>
                                            <Button variant="outline" size="sm" onClick={() => openDialog('addBedForRoom', room.id)}>
                                                <PlusCircle className="mr-1 h-3 w-3" /> Add Bed
                                            </Button>
                                        </CardTitle>
                                        <CardDescription>{room.beds.length} Beds</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                        {room.beds.map((bed: any) => (
                                            <div key={bed.id} className="flex justify-between items-center p-2 border rounded-md bg-background hover:bg-muted/50 cursor-pointer" onClick={() => openDialog('manageBed', bed)}>
                                                <div>
                                                    <Label>Bed {bed.number}</Label>
                                                    <div className="text-sm text-muted-foreground">
                                                        {bed.driver ? `${bed.driver.firstName} ${bed.driver.lastName}` : 'Unassigned'}
                                                    </div>
                                                </div>
                                                {getBedStatusBadge(bed.status)}
                                            </div>
                                        ))}
                                        {room.beds.length === 0 && <p className="text-sm text-muted-foreground">No beds in this room.</p>}
                                    </CardContent>
                                </Card>
                            ))}
                            {apt.rooms.length === 0 && <p className="text-sm text-muted-foreground">No rooms in this apartment.</p>}
                        </CardContent>
                    </Card>
                ))}
                {apartments.length === 0 && <p>No apartments found in this building. Add one to get started.</p>}
            </div>

            <AddApartmentDialog
                isOpen={dialogState.addApartment}
                onClose={() => closeDialog('addApartment')}
                accommodationId={accommodationId}
                onApartmentAdded={fetchData}
            />
            <AddRoomDialog
                isOpen={!!dialogState.addRoomForApt}
                onClose={() => closeDialog('addRoomForApt')}
                apartmentId={dialogState.addRoomForApt}
                onRoomAdded={fetchData}
            />
            <AddBedDialog
                isOpen={!!dialogState.addBedForRoom}
                onClose={() => closeDialog('addBedForRoom')}
                roomId={dialogState.addBedForRoom}
                onBedAdded={fetchData}
            />
            {dialogState.manageBed && (
                <ManageBedDialog
                    isOpen={!!dialogState.manageBed}
                    onClose={() => closeDialog('manageBed')}
                    bed={dialogState.manageBed}
                    onBedManaged={fetchData}
                />
            )}
            <AddFacilityIssueDialog
                isOpen={dialogState.reportIssue}
                onClose={() => closeDialog('reportIssue')}
                accommodationId={accommodationId}
                onIssueReported={fetchData}
            />
        </div>
    );
};

export default AccommodationDetail;