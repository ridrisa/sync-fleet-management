"use client";

import React, { useState } from 'react';
import { User } from '@/entities/User';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

interface UserManagementTableProps {
    users: any[];
    onUsersChange: (users: any[]) => void;
}

const UserManagementTable: React.FC<UserManagementTableProps> = ({ users, onUsersChange }) => {
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<any>(null);

    React.useEffect(() => {
        User.me().then(setCurrentUser);
    }, []);

    const handleRoleChange = async (userId: string, newRole: string) => {
        try {
            await User.update(userId, { role: newRole });
            onUsersChange(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
            toast({ title: "Success", description: "User role updated." });
        } catch (error) {
            console.error("Failed to update role:", error);
            toast({ title: "Error", description: "Could not update user role.", variant: "destructive" });
        }
    };

    const handleDeleteUser = async (userId: string) => {
        try {
            await User.delete(userId);
            onUsersChange(users.filter(u => u.id !== userId));
            toast({ title: "Success", description: "User has been removed from the organization." });
        } catch (error) {
            console.error("Failed to delete user:", error);
            toast({ title: "Error", description: "Could not remove user.", variant: "destructive" });
        }
    };

    const roles = ["admin", "user", "Driver", "Supervisor", "HROfficer", "FinanceOfficer", "FleetManager"];

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {(users || []).map(user => (
                    <TableRow key={user.id}>
                        <TableCell>{user.firstName} {user.lastName}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                            <Select
                                value={user.role}
                                onValueChange={(newRole) => handleRoleChange(user.id, newRole)}
                                disabled={user.id === currentUser?.id}
                            >
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {roles.map(role => (
                                        <SelectItem key={role} value={role}>{role}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </TableCell>
                        <TableCell className="text-right">
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" disabled={user.id === currentUser?.id}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This will permanently remove the user from your organization. They will no longer have access.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDeleteUser(user.id)}>
                                            Continue
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
};

export default UserManagementTable;
