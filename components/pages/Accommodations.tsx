import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/PageHeader';
import { Accommodation } from '@/entities/Accommodation';
import { Apartment } from '@/entities/Apartment';
import { Room } from '@/entities/Room';
import { Bed } from '@/entities/Bed';
import { PlusCircle, Building, BedDouble, DoorOpen, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import AddBuildingDialog from '@/components/AddBuildingDialog';
import { useRouter } from 'next/navigation';
import { createPageUrl } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

const Accommodations: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [accommodations, setAccommodations] = useState<any[]>([]);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const router = useRouter();

    const fetchAccommodations = async () => {
        setIsLoading(true);
        try {
            const [accs, apartments, rooms, beds] = await Promise.all([
                Accommodation.list(),
                Apartment.list(),
                Room.list(),
                Bed.list(),
            ]);

            const accommodationStats = accs.map(acc => {
                const myApts = apartments.filter(apt => apt.accommodationId === acc.id);
                const myAptIds = myApts.map(apt => apt.id);
                const myRooms = rooms.filter(room => myAptIds.includes(room.apartmentId));
                const myRoomIds = myRooms.map(room => room.id);
                const myBeds = beds.filter(bed => myRoomIds.includes(bed.roomId));
                const occupiedBeds = myBeds.filter(bed => bed.status === 'Occupied').length;

                return {
                    ...acc,
                    apartmentCount: myApts.length,
                    roomCount: myRooms.length,
                    bedCount: myBeds.length,
                    occupancy: myBeds.length > 0 ? (occupiedBeds / myBeds.length) * 100 : 0,
                    occupiedCount: occupiedBeds,
                };
            });

            setAccommodations(accommodationStats);
        } catch (error) {
            console.error("Failed to fetch accommodation data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAccommodations();
    }, []);

    const handleBuildingAdded = () => {
        fetchAccommodations();
    };

    const navigateToDetail = (id: string) => {
        router.push(createPageUrl('AccommodationDetail', { id }));
    };

    return (
        <div>
            <PageHeader
                title="Accommodations"
                subtitle="Manage all company housing facilities."
            >
                <Button onClick={() => setIsAddDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Building
                </Button>
            </PageHeader>

            {isLoading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {[...Array(3)].map((_, i) => (
                        <Card key={i}>
                            <CardHeader>
                                <Skeleton className="h-6 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-8 w-full" />
                            </CardContent>
                            <CardFooter>
                                <Skeleton className="h-10 w-full" />
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {accommodations.map((unit) => (
                        <Card key={unit.id}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Building className="h-5 w-5 text-primary" />
                                    {unit.name}
                                </CardTitle>
                                <CardDescription>{unit.city} - {unit.address}</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div>
                                        <p className="font-bold text-lg">{unit.apartmentCount}</p>
                                        <p className="text-xs text-muted-foreground">Apartments</p>
                                    </div>
                                    <div>
                                        <p className="font-bold text-lg">{unit.roomCount}</p>
                                        <p className="text-xs text-muted-foreground">Rooms</p>
                                    </div>
                                    <div>
                                        <p className="font-bold text-lg">{unit.bedCount}</p>
                                        <p className="text-xs text-muted-foreground">Beds</p>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <Label>Occupancy</Label>
                                        <span className="text-sm font-medium">{unit.occupiedCount} / {unit.bedCount} Beds</span>
                                    </div>
                                    <Progress value={unit.occupancy} />
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button className="w-full" onClick={() => navigateToDetail(unit.id)}>
                                    Manage Building
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}

            <AddBuildingDialog
                open={isAddDialogOpen}
                onOpenChange={setIsAddDialogOpen}
                onBuildingAdded={handleBuildingAdded}
            />
        </div>
    );
};

export default Accommodations;