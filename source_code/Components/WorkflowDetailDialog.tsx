import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { WorkflowStep } from '@/entities/WorkflowStep';
import { User } from '@/entities/User';
import { completeWorkflowStep, assignWorkflowStep } from '@/services/workflowService';
import { CheckCircle, Clock, Play, Pause, X, User as UserIcon, Calendar, AlertTriangle } from 'lucide-react';
import { format, isAfter, isBefore } from 'date-fns';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface WorkflowDetailDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    workflow: any;
    onWorkflowUpdated: () => void;
}

const WorkflowDetailDialog: React.FC<WorkflowDetailDialogProps> = ({
    open,
    onOpenChange,
    workflow,
    onWorkflowUpdated
}) => {
    const [steps, setSteps] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [completionComments, setCompletionComments] = useState('');
    const [selectedStep, setSelectedStep] = useState<any>(null);
    const { toast } = useToast();

    useEffect(() => {
        if (open && workflow) {
            fetchWorkflowDetails();
        }
    }, [open, workflow]);

    const fetchWorkflowDetails = async () => {
        setIsLoading(true);
        try {
            const [stepsData, usersData, userData] = await Promise.all([
                WorkflowStep.filter({ workflowId: workflow.id }, "stepNumber:asc"),
                User.list(),
                User.me()
            ]);

            setSteps(stepsData);
            setUsers(usersData);
            setCurrentUser(userData);
        } catch (error) {
            console.error('Failed to fetch workflow details:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCompleteStep = async (stepId: string) => {
        if (!currentUser) return;

        setIsLoading(true);
        try {
            await completeWorkflowStep(stepId, currentUser.id, completionComments);
            toast({
                title: 'Success',
                description: 'Workflow step completed successfully.',
            });
            setCompletionComments('');
            setSelectedStep(null);
            onWorkflowUpdated();
            await fetchWorkflowDetails();
        } catch (error) {
            console.error('Failed to complete step:', error);
            toast({
                title: 'Error',
                description: 'Failed to complete workflow step.',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleAssignStep = async (stepId: string, userId: string) => {
        setIsLoading(true);
        try {
            await assignWorkflowStep(stepId, userId);
            toast({
                title: 'Success',
                description: 'Workflow step reassigned successfully.',
            });
            onWorkflowUpdated();
            await fetchWorkflowDetails();
        } catch (error) {
            console.error('Failed to assign step:', error);
            toast({
                title: 'Error',
                description: 'Failed to reassign workflow step.',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
            case 'In Progress': return <Play className="h-4 w-4 text-blue-500" />;
            case 'Pending': return <Clock className="h-4 w-4 text-gray-400" />;
            case 'Skipped': return <X className="h-4 w-4 text-yellow-500" />;
            case 'Failed': return <X className="h-4 w-4 text-red-500" />;
            default: return <Clock className="h-4 w-4 text-gray-400" />;
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'Completed': return 'success';
            case 'In Progress': return 'default';
            case 'Pending': return 'secondary';
            case 'Skipped': return 'warning';
            case 'Failed': return 'destructive';
            default: return 'outline';
        }
    };

    const getPriorityVariant = (priority: string) => {
        switch (priority) {
            case 'Critical': return 'destructive';
            case 'High': return 'warning';
            case 'Medium': return 'secondary';
            case 'Low': return 'outline';
            default: return 'outline';
        }
    };

    const isStepOverdue = (step: any) => {
        return step.dueDate && step.status !== 'Completed' && isBefore(new Date(step.dueDate), new Date());
    };

    const canCompleteStep = (step: any) => {
        if (!currentUser) return false;
        if (step.status === 'Completed') return false;

        // Check if user has required role or is assigned to the step
        return (
            currentUser.role === step.requiredRole ||
            currentUser.role === 'admin' ||
            currentUser.id === step.assignedToId
        );
    };

    const getUserName = (userId: string) => {
        const user = users.find(u => u.id === userId);
        return user ? `${user.firstName} ${user.lastName}` : 'Unknown User';
    };

    const completedSteps = steps.filter(s => s.status === 'Completed').length;
    const progress = workflow.totalSteps > 0 ? (completedSteps / workflow.totalSteps) * 100 : 0;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        {workflow.name}
                        <Badge variant={getPriorityVariant(workflow.priority)}>{workflow.priority}</Badge>
                    </DialogTitle>
                    <DialogDescription>
                        {workflow.type} • Created {format(new Date(workflow.createdAt), 'MMM d, yyyy')}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Progress Overview */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Progress Overview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex justify-between text-sm">
                                    <span>Progress: {completedSteps}/{workflow.totalSteps} steps</span>
                                    <span>{Math.round(progress)}% complete</span>
                                </div>
                                <Progress value={progress} className="h-2" />
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-muted-foreground">Status:</span>
                                        <Badge variant="outline" className="ml-2">{workflow.status}</Badge>
                                    </div>
                                    <div>
                                        <span className="text-muted-foreground">Due Date:</span>
                                        <span className="ml-2">{workflow.dueDate ? format(new Date(workflow.dueDate), 'MMM d, yyyy') : 'No due date'}</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Workflow Steps */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Workflow Steps</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {steps.map((step, index) => (
                                    <div key={step.id} className={`border rounded-lg p-4 ${step.status === 'In Progress' ? 'border-blue-200 bg-blue-50' : ''}`}>
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-start gap-3 flex-1">
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-sm font-mono text-muted-foreground">#{step.stepNumber}</span>
                                                    {getStatusIcon(step.status)}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <h4 className="font-semibold">{step.name}</h4>
                                                        <Badge variant={getStatusVariant(step.status)}>{step.status}</Badge>
                                                        {isStepOverdue(step) && (
                                                            <Badge variant="destructive" className="gap-1">
                                                                <AlertTriangle className="h-3 w-3" />
                                                                Overdue
                                                            </Badge>
                                                        )}
                                                        {step.isOptional && <Badge variant="outline">Optional</Badge>}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground mb-2">{step.description}</p>
                                                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                        <div className="flex items-center gap-1">
                                                            <UserIcon className="h-3 w-3" />
                                                            Required: {step.requiredRole}
                                                        </div>
                                                        {step.assignedToId && (
                                                            <div className="flex items-center gap-1">
                                                                <UserIcon className="h-3 w-3" />
                                                                Assigned: {getUserName(step.assignedToId)}
                                                            </div>
                                                        )}
                                                        {step.dueDate && (
                                                            <div className="flex items-center gap-1">
                                                                <Calendar className="h-3 w-3" />
                                                                Due: {format(new Date(step.dueDate), 'MMM d')}
                                                            </div>
                                                        )}
                                                    </div>
                                                    {step.comments && (
                                                        <div className="mt-2 p-2 bg-muted rounded text-sm">
                                                            <strong>Comments:</strong> {step.comments}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                {step.status === 'In Progress' && canCompleteStep(step) && (
                                                    <Button
                                                        size="sm"
                                                        onClick={() => setSelectedStep(step)}
                                                        disabled={isLoading}
                                                    >
                                                        Complete
                                                    </Button>
                                                )}
                                                {(currentUser?.role === 'admin' || currentUser?.role === 'Supervisor') && step.status !== 'Completed' && (
                                                    <Select onValueChange={(userId) => handleAssignStep(step.id, userId)}>
                                                        <SelectTrigger className="w-32 h-8">
                                                            <SelectValue placeholder="Reassign" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {users.filter(u => u.role === step.requiredRole || u.role === 'admin').map(user => (
                                                                <SelectItem key={user.id} value={user.id}>
                                                                    {user.firstName} {user.lastName}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Step Completion Dialog */}
                    {selectedStep && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Complete Step: {selectedStep.name}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Label htmlFor="comments">Completion Comments</Label>
                                    <Textarea
                                        id="comments"
                                        value={completionComments}
                                        onChange={(e) => setCompletionComments(e.target.value)}
                                        placeholder="Add any comments about completing this step..."
                                        rows={3}
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        onClick={() => handleCompleteStep(selectedStep.id)}
                                        disabled={isLoading}
                                    >
                                        Complete Step
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => setSelectedStep(null)}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default WorkflowDetailDialog;