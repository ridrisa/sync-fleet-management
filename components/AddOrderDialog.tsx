"use client";

import React, { useState, useEffect } from 'react';
import { Order } from '@/entities/Order';
import { OrderItem } from '@/entities/OrderItem';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, Trash2, DollarSign } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { User } from '@/entities/User';

const AddOrderDialog = ({ isOpen, onOpenChange, onOrderAdded }) => {
    const { toast } = useToast();
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [city, setCity] = useState('');
    const [deliveryDate, setDeliveryDate] = useState('');
    const [notes, setNotes] = useState('');
    const [items, setItems] = useState([{ productName: '', quantity: 1, unitPrice: 0 }]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        if (isOpen) {
            User.me().then(setCurrentUser);
        }
    }, [isOpen]);

    const handleItemChange = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, { productName: '', quantity: 1, unitPrice: 0 }]);
    };

    const removeItem = (index) => {
        const newItems = items.filter((_, i) => i !== index);
        setItems(newItems);
    };

    const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (!currentUser?.organizationId) {
                throw new Error("User organization not found.");
            }
            const newOrder = await Order.create({
                customerName,
                customerPhone,
                deliveryAddress,
                city,
                deliveryDate,
                notes,
                totalAmount,
                status: 'Pending',
                organizationId: currentUser.organizationId,
            });

            for (const item of items) {
                await OrderItem.create({
                    orderId: newOrder.id,
                    organizationId: currentUser.organizationId,
                    ...item
                });
            }

            toast({ title: "Success", description: "Order created successfully." });
            onOrderAdded(newOrder);
            onOpenChange(false);
            // Reset form
            setCustomerName('');
            setCustomerPhone('');
            setDeliveryAddress('');
            setCity('');
            setDeliveryDate('');
            setNotes('');
            setItems([{ productName: '', quantity: 1, unitPrice: 0 }]);
        } catch (error) {
            console.error("Failed to create order:", error);
            toast({ title: "Error", description: "Failed to create order.", variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Create New Order</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-6 py-4 max-h-[70vh] overflow-y-auto px-2">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="customerName">Customer Name</Label>
                                <Input id="customerName" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="customerPhone">Customer Phone</Label>
                                <Input id="customerPhone" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} required />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="deliveryAddress">Delivery Address</Label>
                            <Textarea id="deliveryAddress" value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} required />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="city">City</Label>
                                <Select onValueChange={setCity} required>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a city" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Riyadh">Riyadh</SelectItem>
                                        <SelectItem value="Jeddah">Jeddah</SelectItem>
                                        <SelectItem value="Dammam">Dammam</SelectItem>
                                        <SelectItem value="Mecca">Mecca</SelectItem>
                                        <SelectItem value="Medina">Medina</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="deliveryDate">Delivery Date</Label>
                                <Input id="deliveryDate" type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} required />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <Label>Order Items</Label>
                            {items.map((item, index) => (
                                <div key={index} className="flex items-end gap-2 p-2 border rounded-md">
                                    <div className="flex-grow grid grid-cols-3 gap-2">
                                        <div className="space-y-1">
                                            <Label htmlFor={`productName-${index}`} className="text-xs">Product</Label>
                                            <Input id={`productName-${index}`} value={item.productName} onChange={(e) => handleItemChange(index, 'productName', e.target.value)} placeholder="Item name" required />
                                        </div>
                                        <div className="space-y-1">
                                            <Label htmlFor={`quantity-${index}`} className="text-xs">Qty</Label>
                                            <Input id={`quantity-${index}`} type="number" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 1)} required />
                                        </div>
                                        <div className="space-y-1">
                                            <Label htmlFor={`unitPrice-${index}`} className="text-xs">Unit Price</Label>
                                            <Input id={`unitPrice-${index}`} type="number" value={item.unitPrice} onChange={(e) => handleItemChange(index, 'unitPrice', parseFloat(e.target.value) || 0)} required />
                                        </div>
                                    </div>
                                    <Button type="button" variant="destructive" size="icon" onClick={() => removeItem(index)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                            <Button type="button" variant="outline" onClick={addItem}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add Item
                            </Button>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes">Notes</Label>
                            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any special instructions..." />
                        </div>

                        <div className="flex items-center justify-end text-lg font-bold p-4 bg-gray-50 rounded-md">
                            <DollarSign className="mr-2 h-5 w-5" />
                            Total Amount: ${totalAmount.toLocaleString()}
                        </div>
                    </div>
                    <DialogFooter className="mt-4">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Creating...' : 'Create Order'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default AddOrderDialog;