import React, { useEffect, useState } from 'react';
import { Expense } from '@/entities/Expense';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';
import AddExpenseDialog from '@/components/AddExpenseDialog';
import ExpenseDetailDialog from '@/components/ExpenseDetailDialog';

const Expenses: React.FC = () => {
    const [expenses, setExpenses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState<any | null>(null);

    useEffect(() => {
        fetchExpenses();
    }, []);

    const fetchExpenses = async () => {
        setIsLoading(true);
        try {
            const expenseList = await Expense.list('createdAt:desc');
            setExpenses(expenseList);
        } catch (error) {
            console.error("Failed to fetch expenses:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleExpenseAdded = () => {
        fetchExpenses();
    };

    const handleExpenseUpdated = () => {
        fetchExpenses();
    };

    const handleViewExpense = (expense: any) => {
        setSelectedExpense(expense);
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'Approved':
                return 'default';
            case 'Pending Approval':
                return 'secondary';
            case 'Rejected':
                return 'destructive';
            default:
                return 'outline';
        }
    };

    return (
        <div>
            <PageHeader title="Expense Management" subtitle="Track and approve business expenses.">
                <Button onClick={() => setIsAddDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Expense
                </Button>
            </PageHeader>
            <Card>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Driver/Vehicle</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center">Loading...</TableCell>
                                </TableRow>
                            ) : expenses.length > 0 ? (
                                expenses.map((expense) => (
                                    <TableRow key={expense.id}>
                                        <TableCell>{format(new Date(expense.date), 'PPP')}</TableCell>
                                        <TableCell>{expense.expenseType}</TableCell>
                                        <TableCell className="font-bold">${expense.amount.toLocaleString()}</TableCell>
                                        <TableCell>{expense.driverId ? 'Driver' : expense.vehicleId ? 'Vehicle' : 'General'}</TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusVariant(expense.status)}>{expense.status}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" onClick={() => handleViewExpense(expense)}>View</Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center">No expenses found.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            <AddExpenseDialog
                open={isAddDialogOpen}
                onOpenChange={setIsAddDialogOpen}
                onExpenseAdded={handleExpenseAdded}
            />
            {selectedExpense && (
                <ExpenseDetailDialog
                    open={!!selectedExpense}
                    onOpenChange={() => setSelectedExpense(null)}
                    expense={selectedExpense}
                    onExpenseUpdated={handleExpenseUpdated}
                />
            )}
        </div>
    );
};

export default Expenses;