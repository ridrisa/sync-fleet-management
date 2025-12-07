import React, { useState, useEffect } from 'react';
import { Workflow } from '@/entities/Workflow';
import { WorkflowStep } from '@/entities/WorkflowStep';
import { User } from '@/entities/User';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Clock, CheckCircle, AlertTriangle, Play, Pause, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format, formatDistanceToNow } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import WorkflowDetailDialog from '@/components/WorkflowDetailDialog';
import CreateWorkflowDialog from '@/components/CreateWorkflowDialog';

const Workflows: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [workflows, setWorkflows] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [dialogState, setDialogState] = useState({
        createWorkflow: false,
        viewWorkflow: null,
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [workflowData, userData] = await Promise.all([
                Workflow.list("createdAt:desc"),
                User.list(),
            ]);

            const userMap = new Map(userData.map(u => [u.id, u]));

            const populatedWorkflows = await Promise.all(
                workflowData.map(async (workflow) => {
                    const steps = await WorkflowStep.filter({ workflowId: workflow.id }, "stepNumber:asc");
                    const completedSteps = steps.filter(s => s.status === 'Completed').length;

                    return {
                        ...workflow,
                        initiatedBy: userMap.get(workflow.initiatedById),
                        assignedTo: userMap.get(workflow.assignedToId),
                        steps,
                        completedSteps,
                        progress: (completedSteps / workflow.totalSteps) * 100
                    };
                })
            );

            setWorkflows(populatedWorkflows);
            setUsers(userData);
        } catch (error) {
            console.error('Failed to fetch workflows:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'Active': return 'default';
            case 'Completed': return 'success';
            case 'Paused': return 'secondary';
            case 'Cancelled': return 'destructive';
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

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Active': return <Play className="h-4 w-4 text-blue-500" />;
            case 'Completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
            case 'Paused': return <Pause className="h-4 w-4 text-yellow-500" />;
            case 'Cancelled': return <X className="h-4 w-4 text-red-500" />;
            default: return <Clock className="h-4 w-4 text-gray-500" />;
        }
    };

    const renderWorkflowList = (filteredWorkflows: any[]) => {
        if (isLoading) {
            return (
                <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                        <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
                    ))}
                </div>
            );
        }

        if (filteredWorkflows.length === 0) {
            return <p className="text-center text-muted-foreground py-8">No workflows found.</p>;
        }

        return (
            <div className="space-y-4">
                {filteredWorkflows.map(workflow => (
                    <Card key={workflow.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setDialogState({ ...dialogState, viewWorkflow: workflow })}>
                        <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    {getStatusIcon(workflow.status)}
                                    <div>
                                        <h3 className="font-semibold">{workflow.name}</h3>
                                        <p className="text-sm text-muted-foreground">{workflow.type}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Badge variant={getPriorityVariant(workflow.priority)}>{workflow.priority}</Badge>
                                    <Badge variant={getStatusVariant(workflow.status)}>{workflow.status}</Badge>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Progress: {workflow.completedSteps}/{workflow.totalSteps} steps</span>
                                    <span>{Math.round(workflow.progress)}%</span>
                                </div>
                                <Progress value={workflow.progress} className="h-2" />
                            </div>

                            <div className="flex justify-between items-center mt-3 text-xs text-muted-foreground">
                                <span>Assigned to: {workflow.assignedTo?.firstName || 'Unassigned'}</span>
                                <span>{workflow.dueDate ? `Due: ${format(new Date(workflow.dueDate), 'MMM d')}` : 'No due date'}</span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    };

    return (
        <div>
            <PageHeader
                title="Workflow Management"
                subtitle="Manage and track business process workflows."
            >
                <Button onClick={() => setDialogState({ ...dialogState, createWorkflow: true })}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Workflow
                </Button>
            </PageHeader>

            <Tabs defaultValue="active" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="active">Active</TabsTrigger>
                    <TabsTrigger value="completed">Completed</TabsTrigger>
                    <TabsTrigger value="overdue">Overdue</TabsTrigger>
                    <TabsTrigger value="all">All</TabsTrigger>
                </TabsList>
                <TabsContent value="active" className="mt-4">
                    {renderWorkflowList(workflows.filter(w => w.status === 'Active'))}
                </TabsContent>
                <TabsContent value="completed" className="mt-4">
                    {renderWorkflowList(workflows.filter(w => w.status === 'Completed'))}
                </TabsContent>
                <TabsContent value="overdue" className="mt-4">
                    {renderWorkflowList(workflows.filter(w => w.dueDate && new Date(w.dueDate) < new Date() && w.status === 'Active'))}
                </TabsContent>
                <TabsContent value="all" className="mt-4">
                    {renderWorkflowList(workflows)}
                </TabsContent>
            </Tabs>

            <CreateWorkflowDialog
                open={dialogState.createWorkflow}
                onOpenChange={() => setDialogState({ ...dialogState, createWorkflow: false })}
                onWorkflowCreated={fetchData}
            />
            {dialogState.viewWorkflow && (
                <WorkflowDetailDialog
                    open={!!dialogState.viewWorkflow}
                    onOpenChange={() => setDialogState({ ...dialogState, viewWorkflow: null })}
                    workflow={dialogState.viewWorkflow}
                    onWorkflowUpdated={fetchData}
                />
            )}
        </div>
    );
};

export default Workflows;