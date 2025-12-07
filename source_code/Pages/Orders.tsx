"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Order } from '@/entities/Order';
import { Driver } from '@/entities/Driver';
import { Vehicle } from '@/entities/Vehicle';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Search, Package, Truck, UserCheck, CheckCircle, XCircle, Clock, MoreHorizontal } from 'lucide-react';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { createPageUrl } from '@/utils';
import PageHeader from '../components/PageHeader';
import AddOrderDialog from '../components/AddOrderDialog';
import AssignDriverVehicleDialog from '../components/AssignDriverVehicleDialog';
import AI_AssignOrderDialog from '../components/AI_AssignOrderDialog';

const statusConfig = {
    Pending: { icon: Clock, color: "bg-yellow-500" },
    Processing: { icon: Clock, color: "bg-blue-500" },
    Assigned: { icon: UserCheck, color: "bg-indigo-500" },
    'In Transit': { icon: Truck, color: "bg-purple-500" },
    Delivered: { icon: CheckCircle, color: "bg-green-500" },
    Cancelled: { icon: XCircle, color: "bg-red-500" },
};

const OrdersPage = () => {
    const router = useRouter();
    const [orders, setOrders] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [isAddOrderOpen, setAddOrderOpen] = useState(false);
    const [isAssignDialogOpen, setAssignDialogOpen] = useState(false);
    const [isAiAssignDialogOpen, setAiAssignDialogOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [ordersData, driversData, vehiclesData] = await Promise.all([
                Order.list("createdAt:desc"),
                Driver.list(),
                Vehicle.list()
            ]);
            setOrders(ordersData);
            setDrivers(driversData);
            setVehicles(vehiclesData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOrderAdded = (newOrder) => {
        setOrders([newOrder, ...orders]);
    };

    const handleAssignmentSuccess = (updatedOrder) => {
        setOrders(orders.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    };

    const openAssignDialog = (order) => {
        setSelectedOrder(order);
        setAssignDialogOpen(true);
    };

    const openAiAssignDialog = (order) => {
        setSelectedOrder(order);
        setAiAssignDialogOpen(true);
    };

    const filteredOrders = useMemo(() => {
        return orders.filter(order => {
            const searchMatch = order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.id.toLowerCase().includes(searchTerm.toLowerCase());
            const statusMatch = statusFilter === 'All' || order.status === statusFilter;
            return searchMatch && statusMatch;
        });
    }, [orders, searchTerm, statusFilter]);

    const getDriverName = (driverId) => drivers.find(d => d.id === driverId)?.name || 'N/A';
    const getVehiclePlate = (vehicleId) => vehicles.find(v => v.id === vehicleId)?.plateNumber || 'N/A';

    return (
        <div className="space-y-6">
            <PageHeader
                title="Order Management"
                subtitle="Track and manage all customer orders from creation to delivery."
                icon={<Package className="h-6 w-6" />}
            >
                <Button onClick={() => setAddOrderOpen(true)} className="bg-amber-600 hover:bg-amber-700 text-white">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Order
                </Button>
            </PageHeader>

            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row items-center gap-4">
                        <div className="relative w-full md:w-auto md:flex-grow">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by customer or order ID..."
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-full md:w-[180px]">
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="All">All Statuses</SelectItem>
                                {Object.keys(statusConfig).map(status => (
                                    <SelectItem key={status} value={status}>{status}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Delivery Date</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Driver</TableHead>
                                <TableHead>Vehicle</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell colSpan={8} className="text-center">
                                            <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : filteredOrders.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-12">
                                        No orders found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredOrders.map(order => {
                                    const config = statusConfig[order.status];
                                    return (
                                        <TableRow key={order.id} className="hover:bg-muted/50">
                                            <TableCell className="font-medium text-blue-600">{order.id.slice(-6).toUpperCase()}</TableCell>
                                            <TableCell>{order.customerName}</TableCell>
                                            <TableCell>{format(new Date(order.deliveryDate), 'PP')}</TableCell>
                                            <TableCell>${order.totalAmount.toLocaleString()}</TableCell>
                                            <TableCell>
                                                <Badge variant="secondary" className="text-white" style={{ backgroundColor: config.color }}>
                                                    <config.icon className="mr-1 h-3 w-3" />
                                                    {order.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{getDriverName(order.assignedDriverId)}</TableCell>
                                            <TableCell>{getVehiclePlate(order.vehicleId)}</TableCell>
                                            <TableCell className="text-right space-x-1">
                                                <Button variant="outline" size="sm" onClick={() => openAssignDialog(order)}>
                                                    Assign
                                                </Button>
                                                <Button variant="default" size="sm" onClick={() => openAiAssignDialog(order)}>
                                                    AI Assign
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <AddOrderDialog
                isOpen={isAddOrderOpen}
                onOpenChange={setAddOrderOpen}
                onOrderAdded={handleOrderAdded}
            />

            {selectedOrder && (
                <AssignDriverVehicleDialog
                    isOpen={isAssignDialogOpen}
                    onOpenChange={setAssignDialogOpen}
                    order={selectedOrder}
                    drivers={drivers}
                    vehicles={vehicles}
                    onSuccess={handleAssignmentSuccess}
                />
            )}

            {selectedOrder && (
                <AI_AssignOrderDialog
                    isOpen={isAiAssignDialogOpen}
                    onOpenChange={setAiAssignDialogOpen}
                    order={selectedOrder}
                    drivers={drivers}
                    vehicles={vehicles}
                    onSuccess={handleAssignmentSuccess}
                />
            )}
        </div>
    );
};

export default OrdersPage;