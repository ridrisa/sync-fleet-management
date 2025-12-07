import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Driver } from '@/entities/Driver';
import { User } from '@/entities/User';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { initiateWorkflow } from '@/services/workflowService';

interface AddDriverDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onDriverAdded: () => void;
}

const AddDriverDialog: React.FC<AddDriverDialogProps> = ({ open, onOpenChange, onDriverAdded }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<any | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        employeeId: '',
        contactNumber: '',
        joiningDate: new Date().toISOString().split('T')[0],
        licenseNumber: '',
        licenseExpiryDate: '',
        visaNumber: '',
        iqamaNumber: '',
        nationality: 'Saudi',
        position: 'Courier',
        keetaId: '',
        hungerstationId: '',
    });

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const user = await User.me();
                setCurrentUser(user);
            } catch (error) {
                console.error("Failed to fetch current user:", error);
            }
        };
        if (open) {
            fetchUser();
        }
    }, [open]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.name || !formData.employeeId || !formData.contactNumber || !formData.licenseNumber) {
            toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
            return;
        }
        if (!currentUser?.organizationId) {
            toast({ title: 'Error', description: 'Cannot create driver without an organization.', variant: 'destructive' });
            return;
        }

        setIsSaving(true);
        try {
            const driver = await Driver.create({
                ...formData,
                organizationId: currentUser.organizationId,
                keetaId: formData.keetaId ? parseInt(formData.keetaId) : undefined,
                hungerstationId: formData.hungerstationId ? parseInt(formData.hungerstationId) : undefined,
                status: 'Pending Onboarding',
            });

            // Initiate driver onboarding workflow
            if (currentUser) {
                const hrOfficer = (await User.filter({ role: 'HROfficer' }))[0];
                await initiateWorkflow({
                    name: `Driver Onboarding - ${formData.name}`,
                    type: 'Driver Onboarding',
                    priority: 'High',
                    initiatedById: currentUser.id,
                    assignedToId: hrOfficer ? hrOfficer.id : currentUser.id,
                    relatedEntityType: 'Driver',
                    relatedEntityId: driver.id,
                });
            }

            toast({
                title: 'Success',
                description: 'Driver added successfully and onboarding workflow initiated.',
            });
            onDriverAdded();
            onOpenChange(false);
            setFormData({
                name: '',
                employeeId: '',
                contactNumber: '',
                joiningDate: new Date().toISOString().split('T')[0],
                licenseNumber: '',
                licenseExpiryDate: '',
                visaNumber: '',
                iqamaNumber: '',
                nationality: 'Saudi',
                position: 'Courier',
                keetaId: '',
                hungerstationId: '',
            });
        } catch (error) {
            console.error('Failed to add driver:', error);
            toast({
                title: 'Error',
                description: 'Failed to add driver. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Add New Driver</DialogTitle>
                    <DialogDescription>Add a new driver to the system and initiate onboarding workflow.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="name">Full Name *</Label>
                            <Input id="name" name="name" value={formData.name} onChange={handleInputChange} />
                        </div>
                        <div>
                            <Label htmlFor="employeeId">Employee ID *</Label>
                            <Input id="employeeId" name="employeeId" value={formData.employeeId} onChange={handleInputChange} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="contactNumber">Contact Number *</Label>
                            <Input id="contactNumber" name="contactNumber" value={formData.contactNumber} onChange={handleInputChange} />
                        </div>
                        <div>
                            <Label htmlFor="joiningDate">Joining Date *</Label>
                            <Input id="joiningDate" name="joiningDate" type="date" value={formData.joiningDate} onChange={handleInputChange} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="licenseNumber">License Number *</Label>
                            <Input id="licenseNumber" name="licenseNumber" value={formData.licenseNumber} onChange={handleInputChange} />
                        </div>
                        <div>
                            <Label htmlFor="licenseExpiryDate">License Expiry Date</Label>
                            <Input id="licenseExpiryDate" name="licenseExpiryDate" type="date" value={formData.licenseExpiryDate} onChange={handleInputChange} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="nationality">Nationality</Label>
                            <Select name="nationality" value={formData.nationality} onValueChange={(value) => handleSelectChange('nationality', value)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Saudi">Saudi</SelectItem>
                                    <SelectItem value="Pakistani">Pakistani</SelectItem>
                                    <SelectItem value="Indian">Indian</SelectItem>
                                    <SelectItem value="Bangladeshi">Bangladeshi</SelectItem>
                                    <SelectItem value="Filipino">Filipino</SelectItem>
                                    <SelectItem value="Egyptian">Egyptian</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="position">Position</Label>
                            <Select name="position" value={formData.position} onValueChange={(value) => handleSelectChange('position', value)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Courier">Courier</SelectItem>
                                    <SelectItem value="Heavy-Duty Driver">Heavy-Duty Driver</SelectItem>
                                    <SelectItem value="Supervisor">Supervisor</SelectItem>
                                    <SelectItem value="Trainee">Trainee</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="visaNumber">Visa Number</Label>
                            <Input id="visaNumber" name="visaNumber" value={formData.visaNumber} onChange={handleInputChange} />
                        </div>
                        <div>
                            <Label htmlFor="iqamaNumber">Iqama Number</Label>
                            <Input id="iqamaNumber" name="iqamaNumber" value={formData.iqamaNumber} onChange={handleInputChange} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="keetaId">Keeta ID</Label>
                            <Input id="keetaId" name="keetaId" type="number" value={formData.keetaId} onChange={handleInputChange} />
                        </div>
                        <div>
                            <Label htmlFor="hungerstationId">HungerStation ID</Label>
                            <Input id="hungerstationId" name="hungerstationId" type="number" value={formData.hungerstationId} onChange={handleInputChange} />
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving} className="bg-amber-600 hover:bg-amber-700">
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Add Driver
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddDriverDialog;