"use client";

import React, { useState, useEffect } from 'react';
import { Order } from '@/entities/Order';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { InvokeLLM } from '@/integrations/Core';
import { BrainCircuit, Check, User, Car, FileText, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const AI_AssignOrderDialog = ({ isOpen, onOpenChange, order, drivers, vehicles, onSuccess }) => {
    const { toast } = useToast();
    const [isProcessing, setIsProcessing] = useState(false);
    const [suggestion, setSuggestion] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen && order) {
            getAISuggestion();
        } else {
            // Reset state when dialog is closed
            setSuggestion(null);
            setError(null);
            setIsProcessing(false);
        }
    }, [isOpen, order]);

    const getAISuggestion = async () => {
        setIsProcessing(true);
        setError(null);
        setSuggestion(null);

        const availableDrivers = drivers.filter(d => d.status === 'Active').map(d => ({ id: d.id, name: d.name, position: d.position }));
        const availableVehicles = vehicles.filter(v => v.status === 'Active').map(v => ({ id: v.id, make: v.make, model: v.model, plateNumber: v.plateNumber, fuelType: v.fuelType }));

        const prompt = `
      You are an expert fleet logistics coordinator for a company in Saudi Arabia.
      Your task is to find the optimal driver and vehicle for the given order.

      Order Details:
      - City: ${order.city}
      - Address: ${order.deliveryAddress}
      - Total Amount: ${order.totalAmount} SAR
      - Notes: ${order.notes || 'None'}

      Available Resources:
      - Drivers: ${JSON.stringify(availableDrivers)}
      - Vehicles: ${JSON.stringify(availableVehicles)}

      Decision Criteria:
      1.  Both driver and vehicle must be from the available lists.
      2.  Prioritize drivers who are couriers for standard deliveries. Use heavy-duty drivers for high-value orders (e.g., > 1000 SAR).
      3.  Consider vehicle fuel type for city efficiency (Petrol is generally good for city deliveries).
      4.  Provide a clear, concise reason for your selection.

      Return your suggestion in the specified JSON format.
    `;

        try {
            const response = await InvokeLLM({
                prompt,
                response_json_schema: {
                    type: "object",
                    properties: {
                        driverId: { type: "string" },
                        vehicleId: { type: "string" },
                        reasoning: { type: "string" }
                    },
                    required: ["driverId", "vehicleId", "reasoning"]
                }
            });

            if (response && response.driverId && response.vehicleId) {
                const suggestedDriver = drivers.find(d => d.id === response.driverId);
                const suggestedVehicle = vehicles.find(v => v.id === response.vehicleId);

                if (suggestedDriver && suggestedVehicle) {
                    setSuggestion({ ...response, driver: suggestedDriver, vehicle: suggestedVehicle });
                } else {
                    throw new Error("AI suggested an invalid driver or vehicle ID.");
                }
            } else {
                throw new Error("AI failed to provide a valid suggestion.");
            }
        } catch (err) {
            console.error("AI suggestion failed:", err);
            setError("The AI assistant could not find a suitable assignment. Please assign manually.");
            toast({ title: "AI Error", description: err.message, variant: "destructive" });
        } finally {
            setIsProcessing(false);
        }
    };

    const handleApprove = async () => {
        if (!suggestion) return;
        setIsProcessing(true);
        try {
            const updatedOrder = await Order.update(order.id, {
                assignedDriverId: suggestion.driverId,
                vehicleId: suggestion.vehicleId,
                status: 'Assigned'
            });

            toast({ title: "Success", description: "AI assignment approved and applied." });
            onSuccess({ ...order, ...updatedOrder });
            onOpenChange(false);
        } catch (error) {
            console.error("Failed to approve assignment:", error);
            toast({ title: "Error", description: "Failed to update order.", variant: "destructive" });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <BrainCircuit className="text-primary" />
                        AI Assignment Assistant
                    </DialogTitle>
                    <DialogDescription>
                        Let our AI suggest the best driver and vehicle for Order #{order?.id.slice(-6).toUpperCase()}.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-6">
                    {isProcessing && !suggestion && (
                        <div className="flex flex-col items-center justify-center space-y-4 h-48">
                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                            <p className="text-muted-foreground">Analyzing options...</p>
                        </div>
                    )}

                    {error && (
                        <div className="flex flex-col items-center justify-center space-y-4 h-48 text-center">
                            <p className="text-destructive">{error}</p>
                            <Button variant="outline" onClick={getAISuggestion}>Retry</Button>
                        </div>
                    )}

                    {suggestion && (
                        <div className="space-y-4 animate-in fade-in-50">
                            <h3 className="font-semibold">AI Suggestion:</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Card>
                                    <CardContent className="p-4 flex items-center gap-3">
                                        <User className="h-8 w-8 text-primary" />
                                        <div>
                                            <p className="font-semibold">{suggestion.driver.name}</p>
                                            <p className="text-sm text-muted-foreground">{suggestion.driver.position}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="p-4 flex items-center gap-3">
                                        <Car className="h-8 w-8 text-primary" />
                                        <div>
                                            <p className="font-semibold">{suggestion.vehicle.plateNumber}</p>
                                            <p className="text-sm text-muted-foreground">{suggestion.vehicle.make} {suggestion.vehicle.model}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                            <Card className="bg-blue-50 border-blue-200">
                                <CardContent className="p-4">
                                    <div className="flex items-start gap-3">
                                        <FileText className="h-5 w-5 text-blue-600 mt-1" />
                                        <div>
                                            <h4 className="font-semibold text-blue-800">Reasoning</h4>
                                            <p className="text-sm text-blue-700">{suggestion.reasoning}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleApprove} disabled={isProcessing || !suggestion}>
                        {isProcessing && suggestion ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                        Approve Assignment
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AI_AssignOrderDialog;