import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Workflow } from '@/entities/Workflow';
import { WorkflowStep } from '@/entities/WorkflowStep';
import { User } from '@/entities/User';
import { Driver } from '@/entities/Driver';
import { Vehicle } from '@/entities/Vehicle';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface CreateWorkflowDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onWorkflowCreated: () => void;
}

const CreateWorkflowDialog: React.FC<CreateWorkflowDialogProps> = ({ open, onOpenChange, onWorkflowCreated }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<any | null>(null);
    const [users, setUsers] = useState<any[]>([]);
    const [drivers, setDrivers] = useState<any[]>([]);
    const [vehicles, setVehicles] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        name: '',
        type: 'Driver Onboarding',
        priority: 'Medium',
        assignedToId: '',
        relatedEntityType: 'Driver',
        relatedEntityId: '',
        dueDate: '',
        notes: '',
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [user, userData, driverData, vehicleData] = await Promise.all([
                    User.me(),
                    User.list(),
                    Driver.list(),
                    Vehicle.list()
                ]);
                setCurrentUser(user);
                setUsers(userData);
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
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const getWorkflowSteps = (type: string) => {
        switch (type) {
            case 'Driver Onboarding':
                return [
                    { name: 'Document Collection', description: 'Collect all required documents from driver', requiredRole: 'HROfficer' },
                    { name: 'Document Verification', description: 'Verify authenticity of submitted documents', requiredRole: 'HROfficer' },
                    { name: 'Background Check', description: 'Conduct background verification', requiredRole: 'HROfficer' },
                    { name: 'Medical Examination', description: 'Complete medical fitness examination', requiredRole: 'HROfficer' },
                    { name: 'Training Assignment', description: 'Assign mandatory training programs', requiredRole: 'Supervisor' },
                    { name: 'System Setup', description: 'Create system accounts and access', requiredRole: 'admin' },
                    { name: 'Vehicle Assignment', description: 'Assign vehicle to driver', requiredRole: 'FleetManager' },
                    { name: 'Accommodation Assignment', description: 'Assign accommodation if needed', requiredRole: 'HROfficer' }
                ];
            case 'Vehicle Maintenance':
                return [
                    { name: 'Maintenance Request', description: 'Submit maintenance request', requiredRole: 'Driver' },
                    { name: 'Inspection', description: 'Inspect vehicle condition', requiredRole: 'FleetManager' },
                    { name: 'Approval', description: 'Approve maintenance work', requiredRole: 'FleetManager' },
                    { name: 'Service Scheduling', description: 'Schedule maintenance service', requiredRole: 'FleetManager' },
                    { name: 'Maintenance Work', description: 'Perform maintenance work', requiredRole: 'FleetManager' },
                    { name: 'Quality Check', description: 'Verify maintenance completion', requiredRole: 'FleetManager' },
                    { name: 'Vehicle Return', description: 'Return vehicle to service', requiredRole: 'FleetManager' }
                ];
            case 'Leave Approval':
                return [
                    { name: 'Leave Request', description: 'Submit leave request', requiredRole: 'Driver' },
                    { name: 'Supervisor Review', description: 'Review leave request', requiredRole: 'Supervisor' },
                    { name: 'HR Approval', description: 'HR department approval', requiredRole: 'HROfficer' },
                    { name: 'Coverage Arrangement', description: 'Arrange work coverage', requiredRole: 'Supervisor' },
                    { name: 'Final Approval', description: 'Final approval and notification', requiredRole: 'HROfficer' }
                ];
            case 'Loan Processing':
                return [
                    { name: 'Loan Application', description: 'Submit loan application', requiredRole: 'Driver' },
                    { name: 'Document Review', description: 'Review loan documents', requiredRole: 'FinanceOfficer' },
                    { name: 'Eligibility Check', description: 'Check loan eligibility', requiredRole: 'FinanceOfficer' },
                    { name: 'Approval Decision', description: 'Make approval decision', requiredRole: 'FinanceOfficer' },
                    { name: 'Loan Disbursement', description: 'Disburse approved loan', requiredRole: 'FinanceOfficer' },
                    { name: 'Repayment Setup', description: 'Setup repayment schedule', requiredRole: 'FinanceOfficer' }
                ];
            default:
                return [
                    { name: 'Initial Step', description: 'First step of the workflow', requiredRole: 'admin' },
                    { name: 'Review', description: 'Review and approve', requiredRole: 'Supervisor' },
                    { name: 'Completion', description: 'Complete the workflow', requiredRole: 'admin' }
                ];
        }
    };

    const handleSubmit = async () => {
        if (!formData.name || !formData.assignedToId || !formData.relatedEntityId) {
            toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
            return;
        }

        setIsSaving(true);
        try {
            const steps = getWorkflowSteps(formData.type);

            const workflow = await Workflow.create({
                ...formData,
                initiatedById: currentUser.id,
                currentStep: 1,
                totalSteps: steps.length,
                status: 'Active'
            });

            // Create workflow steps
            for (let i = 0; i < steps.length; i++) {
                await WorkflowStep.create({
                    workflowId: workflow.id,
                    stepNumber: i + 1,
                    name: steps[i].name,
                    description: steps[i].description,
                    requiredRole: steps[i].requiredRole,
                    status: i === 0 ? 'In Progress' : 'Pending',
                    assignedToId: formData.assignedToId
                });
            }

            toast({
                title: 'Success',
                description: 'Workflow created successfully.',
            });
            onWorkflowCreated();
            onOpenChange(false);
            setFormData({
                name: '',
                type: 'Driver Onboarding',
                priority: 'Medium',
                assignedToId: '',
                relatedEntityType: 'Driver',
                relatedEntityId: '',
                dueDate: '',
                notes: '',
            });
        } catch (error) {
            console.error('Failed to create workflow:', error);
            toast({
                title: 'Error',
                description: 'Failed to create workflow. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSaving(false);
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
                    <DialogTitle>Create New Workflow</DialogTitle>
                    <DialogDescription>Create a new business process workflow.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">Name</Label>
                        <Input id="name" name="name" value={formData.name} onChange={handleInputChange} className="col-span-3" placeholder="Workflow name" />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="type" className="text-right">Type</Label>
                        <Select name="type" value={formData.type} onValueChange={(value) => handleSelectChange('type', value)}>
                            <SelectTrigger className="col-span-3"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Driver Onboarding">Driver Onboarding</SelectItem>
                                <SelectItem value="Vehicle Maintenance">Vehicle Maintenance</SelectItem>
                                <SelectItem value="Leave Approval">Leave Approval</SelectItem>
                                <SelectItem value="Loan Processing">Loan Processing</SelectItem>
                                <SelectItem value="Expense Approval">Expense Approval</SelectItem>
                                <SelectItem value="Facility Issue Resolution">Facility Issue Resolution</SelectItem>
                                <SelectItem value="Performance Review">Performance Review</SelectItem>
                                <SelectItem value="Document Renewal">Document Renewal</SelectItem>
                                <SelectItem value="Incident Management">Incident Management</SelectItem>
                                <SelectItem value="Asset Transfer">Asset Transfer</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="priority" className="text-right">Priority</Label>
                        <Select name="priority" value={formData.priority} onValueChange={(value) => handleSelectChange('priority', value)}>
                            <SelectTrigger className="col-span-3"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Low">Low</SelectItem>
                                <SelectItem value="Medium">Medium</SelectItem>
                                <SelectItem value="High">High</SelectItem>
                                <SelectItem value="Critical">Critical</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="assignedToId" className="text-right">Assign To</Label>
                        <Select name="assignedToId" value={formData.assignedToId} onValueChange={(value) => handleSelectChange('assignedToId', value)}>
                            <SelectTrigger className="col-span-3"><SelectValue placeholder="Select user" /></SelectTrigger>
                            <SelectContent>
                                {users.map(user => (
                                    <SelectItem key={user.id} value={user.id}>{user.firstName} {user.lastName} ({user.role})</SelectItem>
                                ))}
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
                                <SelectItem value="LeaveRequest">Leave Request</SelectItem>
                                <SelectItem value="LoanRequest">Loan Request</SelectItem>
                                <SelectItem value="Expense">Expense</SelectItem>
                                <SelectItem value="FacilitiesLog">Facility Issue</SelectItem>
                                <SelectItem value="Accommodation">Accommodation</SelectItem>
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
                        <Label htmlFor="dueDate" className="text-right">Due Date</Label>
                        <Input id="dueDate" name="dueDate" type="date" value={formData.dueDate} onChange={handleInputChange} className="col-span-3" />
                    </div>

                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="notes" className="text-right pt-2">Notes</Label>
                        <Textarea id="notes" name="notes" value={formData.notes} onChange={handleInputChange} className="col-span-3" placeholder="Additional notes..." />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Create Workflow
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default CreateWorkflowDialog;