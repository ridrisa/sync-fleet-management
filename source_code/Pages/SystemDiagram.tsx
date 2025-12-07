import React from 'react';
import PageHeader from '@/components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    User, Users, Car, Briefcase, HandCoins, Receipt, BedDouble, Wrench, Workflow, FileText, Bell, GitMerge, ShieldAlert, Activity
} from 'lucide-react';

const EntityCard = ({ icon, title, fields }: { icon: React.ReactNode, title: string, fields: string[] }) => (
    <div className="bg-white rounded-lg shadow-lg p-4 border border-gray-200 flex flex-col h-full">
        <div className="flex items-center mb-3">
            {icon}
            <h3 className="text-md font-bold ml-2 text-gray-800">{title}</h3>
        </div>
        <ul className="text-xs text-gray-600 space-y-1 list-disc list-inside flex-grow">
            {fields.map(field => <li key={field}>{field}</li>)}
        </ul>
    </div>
);

const Connector = ({ from, to }: { from: string, to: string }) => {
    // This is a simplified visual connector for demonstration.
    // In a real scenario, you might use a library like react-flow.
    return null; // Visual connectors are complex; focusing on entity layout.
};

const SystemDiagram: React.FC = () => {
    const entities = [
        { id: 'user', icon: <User className="h-5 w-5 text-purple-600" />, title: 'User', fields: ['Role', 'Permissions', 'Contact Info'] },
        { id: 'driver', icon: <Users className="h-5 w-5 text-blue-600" />, title: 'Driver', fields: ['Employment Details', 'License Info', 'Assignments'] },
        { id: 'vehicle', icon: <Car className="h-5 w-5 text-green-600" />, title: 'Vehicle', fields: ['VIN & Plate', 'Maintenance Status', 'Insurance'] },
        { id: 'workflow', icon: <Workflow className="h-5 w-5 text-indigo-600" />, title: 'Workflow', fields: ['Type (Onboarding, etc.)', 'Status', 'Steps', 'Assignments'] },
        { id: 'document', icon: <FileText className="h-5 w-5 text-gray-600" />, title: 'Document', fields: ['Type (License, etc.)', 'File URL', 'Expiry Date'] },
        { id: 'notification', icon: <Bell className="h-5 w-5 text-red-600" />, title: 'Notification', fields: ['Recipient', 'Type', 'Read Status'] },
        { id: 'leave', icon: <Briefcase className="h-5 w-5 text-cyan-600" />, title: 'Leave Request', fields: ['Type', 'Dates', 'Status'] },
        { id: 'loan', icon: <HandCoins className="h-5 w-5 text-amber-600" />, title: 'Loan Request', fields: ['Amount', 'Installments', 'Status'] },
        { id: 'expense', icon: <Receipt className="h-5 w-5 text-pink-600" />, title: 'Expense', fields: ['Type', 'Amount', 'Receipt', 'Status'] },
        { id: 'accommodation', icon: <BedDouble className="h-5 w-5 text-teal-600" />, title: 'Accommodation', fields: ['Building', 'Apartment', 'Room', 'Bed'] },
        { id: 'facility', icon: <Wrench className="h-5 w-5 text-orange-600" />, title: 'Facilities Log', fields: ['Issue Type', 'Location', 'Status'] },
        { id: 'penalty', icon: <ShieldAlert className="h-5 w-5 text-red-700" />, title: 'Penalty', fields: ['Reason', 'Amount', 'Date'] },
        { id: 'audit', icon: <Activity className="h-5 w-5 text-slate-600" />, title: 'Audit Trail', fields: ['Action', 'Entity', 'User', 'Timestamp'] },
    ];

    return (
        <div>
            <PageHeader
                title="System Architecture Diagram"
                subtitle="Visual representation of the entities and workflows in FleetERP 360."
            />
            <Card>
                <CardContent className="p-6">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold">FleetERP 360 Integrated Ecosystem</h2>
                        <p className="text-muted-foreground">This diagram shows the core data models and their primary relationships.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {entities.map(entity => (
                            <EntityCard key={entity.id} {...entity} />
                        ))}
                    </div>
                    <div className="mt-8 text-center text-muted-foreground text-sm">
                        <p><strong>Key Relationships:</strong></p>
                        <p><strong>Workflows</strong> are triggered by Requests (Leave, Loan, Expense, Facility) and core processes (Onboarding).</p>
                        <p><strong>Drivers</strong> and <strong>Vehicles</strong> are central assets, linked through Assignments.</p>
                        <p><strong>Documents</strong> and <strong>Notifications</strong> are linked to most other entities to provide context and alerts.</p>
                        <p>All actions are logged in the <strong>Audit Trail</strong> for compliance and security.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default SystemDiagram;