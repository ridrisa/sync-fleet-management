import React, { useState, useEffect } from 'react';
import { FacilitiesLog } from '@/entities/FacilitiesLog';
import { User } from '@/entities/User';
import { Accommodation } from '@/entities/Accommodation';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, AlertTriangle, Wrench, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format, formatDistanceToNow } from 'date-fns';
import AddFacilityIssueDialog from '@/components/AddFacilityIssueDialog';
import FacilityIssueDetailDialog from '@/components/FacilityIssueDetailDialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Facilities: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [issues, setIssues] = useState<any[]>([]);
    const [dialogState, setDialogState] = useState({
        addIssue: false,
        viewIssue: null,
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [logs, users, accommodations] = await Promise.all([
                FacilitiesLog.list("logDateTime:desc"),
                User.list(),
                Accommodation.list(),
            ]);

            const userMap = new Map(users.map(u => [u.id, u]));
            const accommodationMap = new Map(accommodations.map(a => [a.id, a]));

            const populatedLogs = logs.map(log => ({
                ...log,
                reportedBy: userMap.get(log.reportedById),
                accommodation: accommodationMap.get(log.accommodationId),
            }));

            setIssues(populatedLogs);
        } catch (error) {
            console.error('Failed to fetch facility issues:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'Reported': return 'destructive';
            case 'In Progress': return 'secondary';
            case 'Resolved': return 'default';
            case 'Closed': return 'outline';
            default: return 'secondary';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Reported': return <AlertTriangle className="h-4 w-4 text-red-500" />;
            case 'In Progress': return <Wrench className="h-4 w-4 text-yellow-500 animate-spin" />;
            case 'Resolved': return <CheckCircle className="h-4 w-4 text-green-500" />;
            default: return <div className="h-4 w-4" />;
        }
    };

    const renderIssueList = (filteredIssues: any[]) => {
        if (isLoading) {
            return (
                <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                        <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
                    ))}
                </div>
            );
        }

        if (filteredIssues.length === 0) {
            return <p className="text-center text-muted-foreground py-8">No issues found.</p>;
        }

        return (
            <div className="space-y-4">
                {filteredIssues.map(issue => (
                    <Card key={issue.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setDialogState({ ...dialogState, viewIssue: issue })}>
                        <CardContent className="p-4 flex items-start gap-4">
                            <div className="pt-1">{getStatusIcon(issue.status)}</div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <p className="font-semibold">{issue.issueType}</p>
                                    <Badge variant={getStatusVariant(issue.status)}>{issue.status}</Badge>
                                </div>
                                <p className="text-sm text-muted-foreground truncate">{issue.description}</p>
                                <div className="text-xs text-muted-foreground mt-2 flex justify-between">
                                    <span>{issue.accommodation ? issue.accommodation.name : 'General'}</span>
                                    <span>{formatDistanceToNow(new Date(issue.logDateTime), { addSuffix: true })}</span>
                                </div>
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
                title="Facilities Management"
                subtitle="Track and resolve maintenance and facility issues."
            >
                <Button onClick={() => setDialogState({ ...dialogState, addIssue: true })}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Report Issue
                </Button>
            </PageHeader>

            <Tabs defaultValue="open" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="open">Open</TabsTrigger>
                    <TabsTrigger value="resolved">Resolved</TabsTrigger>
                    <TabsTrigger value="all">All</TabsTrigger>
                </TabsList>
                <TabsContent value="open" className="mt-4">
                    {renderIssueList(issues.filter(i => i.status === 'Reported' || i.status === 'In Progress'))}
                </TabsContent>
                <TabsContent value="resolved" className="mt-4">
                    {renderIssueList(issues.filter(i => i.status === 'Resolved' || i.status === 'Closed'))}
                </TabsContent>
                <TabsContent value="all" className="mt-4">
                    {renderIssueList(issues)}
                </TabsContent>
            </Tabs>

            <AddFacilityIssueDialog
                open={dialogState.addIssue}
                onOpenChange={() => setDialogState({ ...dialogState, addIssue: false })}
                onIssueAdded={fetchData}
            />
            {dialogState.viewIssue && (
                <FacilityIssueDetailDialog
                    open={!!dialogState.viewIssue}
                    onOpenChange={() => setDialogState({ ...dialogState, viewIssue: null })}
                    issue={dialogState.viewIssue}
                    onIssueUpdated={fetchData}
                />
            )}
        </div>
    );
};

export default Facilities;