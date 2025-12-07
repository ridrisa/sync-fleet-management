import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { FacilitiesLog } from '@/entities/FacilitiesLog';
import { Accommodation } from '@/entities/Accommodation';
import { Apartment } from '@/entities/Apartment';
import { Room } from '@/entities/Room';
import { Bed } from '@/entities/Bed';
import { User } from '@/entities/User';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { initiateWorkflow } from '@/services/workflowService';

interface AddFacilityIssueDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onIssueAdded: () => void;
    preselectedLocation?: {
        accommodationId?: string;
        apartmentId?: string;
        roomId?: string;
        bedId?: string;
    };
}

const AddFacilityIssueDialog: React.FC<AddFacilityIssueDialogProps> = ({
    open,
    onOpenChange,
    onIssueAdded,
    preselectedLocation
}) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<any | null>(null);
    const [accommodations, setAccommodations] = useState<any[]>([]);
    const [apartments, setApartments] = useState<any[]>([]);
    const [rooms, setRooms] = useState<any[]>([]);
    const [beds, setBeds] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        issueType: 'Electrical',
        description: '',
        accommodationId: '',
        apartmentId: '',
        roomId: '',
        bedId: '',
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [user, accs, apts, rms, bds] = await Promise.all([
                    User.me(),
                    Accommodation.list(),
                    Apartment.list(),
                    Room.list(),
                    Bed.list(),
                ]);
                setCurrentUser(user);
                setAccommodations(accs);
                setApartments(apts);
                setRooms(rms);
                setBeds(bds);

                if (preselectedLocation) {
                    setFormData(prev => ({
                        ...prev,
                        ...preselectedLocation,
                    }));
                }
            } catch (error) {
                console.error("Failed to fetch data:", error);
            }
        };
        if (open) {
            fetchData();
        }
    }, [open, preselectedLocation]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.issueType || !formData.description) {
            toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            const facilityIssue = await FacilitiesLog.create({
                logDateTime: new Date().toISOString(),
                issueType: formData.issueType,
                description: formData.description,
                status: 'Reported',
                reportedById: currentUser.id,
                accommodationId: formData.accommodationId || undefined,
                apartmentId: formData.apartmentId || undefined,
                roomId: formData.roomId || undefined,
                bedId: formData.bedId || undefined,
            });

            // Initiate workflow
            const supervisor = (await User.filter({ role: 'Supervisor' }))[0]; // Simple logic to find a supervisor
            if (supervisor && currentUser) {
                await initiateWorkflow({
                    name: `Facility Issue: ${formData.issueType}`,
                    type: 'Facility Issue Resolution',
                    initiatedById: currentUser.id,
                    assignedToId: supervisor.id,
                    relatedEntityType: 'FacilitiesLog',
                    relatedEntityId: facilityIssue.id,
                });
            }

            toast({
                title: 'Success',
                description: 'Facility issue has been reported.',
            });
            onIssueAdded();
            onOpenChange(false);
            setFormData({
                issueType: 'Electrical',
                description: '',
                accommodationId: '',
                apartmentId: '',
                roomId: '',
                bedId: '',
            });
        } catch (error) {
            console.error('Failed to report issue:', error);
            toast({
                title: 'Error',
                description: 'Failed to report issue. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSaving(false);
        }
    };

    const filteredApartments = apartments.filter(apt =>
        !formData.accommodationId || apt.accommodationId === formData.accommodationId
    );

    const filteredRooms = rooms.filter(room =>
        !formData.apartmentId || room.apartmentId === formData.apartmentId
    );

    const filteredBeds = beds.filter(bed =>
        !formData.roomId || bed.roomId === formData.roomId
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Report Facility Issue</DialogTitle>
                    <DialogDescription>Report a maintenance or facility issue.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="issueType" className="text-right">Issue Type</Label>
                        <Select name="issueType" value={formData.issueType} onValueChange={(value) => handleSelectChange('issueType', value)}>
                            <SelectTrigger className="col-span-3"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Electrical">Electrical</SelectItem>
                                <SelectItem value="Plumbing">Plumbing</SelectItem>
                                <SelectItem value="AC">AC</SelectItem>
                                <SelectItem value="Cleaning">Cleaning</SelectItem>
                                <SelectItem value="Pest Control">Pest Control</SelectItem>
                                <SelectItem value="Damage">Damage</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="accommodationId" className="text-right">Building</Label>
                        <Select name="accommodationId" value={formData.accommodationId} onValueChange={(value) => handleSelectChange('accommodationId', value)}>
                            <SelectTrigger className="col-span-3"><SelectValue placeholder="Optional" /></SelectTrigger>
                            <SelectContent>
                                {accommodations.map(acc => (
                                    <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="apartmentId" className="text-right">Apartment</Label>
                        <Select name="apartmentId" value={formData.apartmentId} onValueChange={(value) => handleSelectChange('apartmentId', value)}>
                            <SelectTrigger className="col-span-3"><SelectValue placeholder="Optional" /></SelectTrigger>
                            <SelectContent>
                                {filteredApartments.map(apt => (
                                    <SelectItem key={apt.id} value={apt.id}>{apt.apartmentNumber}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="roomId" className="text-right">Room</Label>
                        <Select name="roomId" value={formData.roomId} onValueChange={(value) => handleSelectChange('roomId', value)}>
                            <SelectTrigger className="col-span-3"><SelectValue placeholder="Optional" /></SelectTrigger>
                            <SelectContent>
                                {filteredRooms.map(room => (
                                    <SelectItem key={room.id} value={room.id}>{room.roomIdentifier}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="bedId" className="text-right">Bed</Label>
                        <Select name="bedId" value={formData.bedId} onValueChange={(value) => handleSelectChange('bedId', value)}>
                            <SelectTrigger className="col-span-3"><SelectValue placeholder="Optional" /></SelectTrigger>
                            <SelectContent>
                                {filteredBeds.map(bed => (
                                    <SelectItem key={bed.id} value={bed.id}>{bed.bedNumber}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="description" className="text-right">Description</Label>
                        <Textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            className="col-span-3"
                            placeholder="Describe the issue in detail..."
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Report Issue
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddFacilityIssueDialog;