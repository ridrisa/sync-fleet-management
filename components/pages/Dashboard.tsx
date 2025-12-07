"use client";

import React, { useEffect, useState } from 'react';
import {
    Car, Users, Briefcase, Banknote, Building, BedDouble, TrendingUp, AlertCircle,
    DollarSign, Calendar, Clock, CheckCircle, XCircle, AlertTriangle, FileText,
    Fuel, Wrench, MapPin, Phone, Mail, Award, Target, Activity, BarChart3,
    PieChart, TrendingDown, Zap, Shield, Bell, Settings, Receipt, Package, BrainCircuit
} from
    'lucide-react';
import { Driver } from '@/entities/Driver';
import { Vehicle } from '@/entities/Vehicle';
import { LeaveRequest } from '@/entities/LeaveRequest';
import { LoanRequest } from '@/entities/LoanRequest';
import { Bed } from '@/entities/Bed';
import { Accommodation } from '@/entities/Accommodation';
import { Expense } from '@/entities/Expense';
import { VehicleLog } from '@/entities/VehicleLog';
import { Warning } from '@/entities/Warning';
import { Penalty } from '@/entities/Penalty';
import { CODLog } from '@/entities/CODLog';
import { Workflow } from '@/entities/Workflow';
import { FacilitiesLog } from '@/entities/FacilitiesLog';
import { Order } from '@/entities/Order';
import useAppLevelAuth from '@/hooks/useAppLevelAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useRouter } from 'next/navigation';
import { createPageUrl } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { User } from '@/entities/User';

const Dashboard: React.FC = () => {
    const { isLoggedIn } = useAppLevelAuth();
    const router = useRouter();
    const [dashboardData, setDashboardData] = useState({
        // Core Stats
        totalDrivers: 0,
        activeDrivers: 0,
        onLeaveDrivers: 0,
        pendingOnboardingDrivers: 0,

        // Vehicle Stats
        totalVehicles: 0,
        activeVehicles: 0,
        maintenanceVehicles: 0,
        decommissionedVehicles: 0,

        // Financial Stats
        pendingLeaveRequests: 0,
        approvedLeaveRequests: 0,
        pendingLoanRequests: 0,
        totalLoanAmount: 0,
        pendingExpenses: 0,
        totalExpenseAmount: 0,
        codCollected: 0,
        codPending: 0,

        // Accommodation Stats
        totalBuildings: 0,
        totalBeds: 0,
        occupiedBeds: 0,
        availableBeds: 0,
        maintenanceBeds: 0,

        // Workflow & Issues
        activeWorkflows: 0,
        completedWorkflows: 0,
        pendingFacilityIssues: 0,
        totalWarnings: 0,
        totalPenalties: 0,

        // Order Stats
        pendingOrders: 0,
        inTransitOrders: 0,
        unassignedOrders: 0,

        // Recent Activity
        recentActivities: [],

        // Charts Data
        monthlyExpenses: [],
        driverStatusDistribution: [],
        vehicleStatusDistribution: [],
        accommodationOccupancy: [],
        workflowProgress: [],
        codTrends: []
    });

    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isLoggedIn) {
            fetchDashboardData();
        }
    }, [isLoggedIn]);

    const fetchDashboardData = async () => {
        setIsLoading(true);
        try {
            const currentUser = await User.me();
            if (!currentUser || !currentUser.organizationId) {
                setIsLoading(false);
                return;
            }
            const orgId = currentUser.organizationId;

            const [
                drivers, vehicles, leaveRequests, loanRequests, expenses, beds, accommodations,
                vehicleLogs, warnings, penalties, codLogs, workflows, facilityIssues, orders] =
                await Promise.all([
                    Driver.filter({ organizationId: orgId }),
                    Vehicle.filter({ organizationId: orgId }),
                    LeaveRequest.filter({ organizationId: orgId }),
                    LoanRequest.filter({ organizationId: orgId }),
                    Expense.filter({ organizationId: orgId }),
                    Bed.filter({ organizationId: orgId }),
                    Accommodation.filter({ organizationId: orgId }),
                    VehicleLog.filter({ organizationId: orgId }),
                    Warning.filter({ organizationId: orgId }),
                    Penalty.filter({ organizationId: orgId }),
                    CODLog.filter({ organizationId: orgId }),
                    Workflow.filter({ organizationId: orgId }),
                    FacilitiesLog.filter({ organizationId: orgId }),
                    Order.filter({ organizationId: orgId })]
                );

            // Process driver statistics
            const activeDrivers = drivers.filter((d) => d.status === 'Active').length;
            const onLeaveDrivers = drivers.filter((d) => d.status === 'On Leave').length;
            const pendingOnboardingDrivers = drivers.filter((d) => d.status === 'Pending Onboarding').length;

            // Process vehicle statistics
            const activeVehicles = vehicles.filter((v) => v.status === 'Active').length;
            const maintenanceVehicles = vehicles.filter((v) => v.status === 'In Maintenance').length;
            const decommissionedVehicles = vehicles.filter((v) => v.status === 'Decommissioned').length;

            // Process financial statistics
            const pendingLeave = leaveRequests.filter((l) => l.status === 'Pending Approval').length;
            const approvedLeave = leaveRequests.filter((l) => l.status === 'Approved').length;
            const pendingLoans = loanRequests.filter((l) => l.status === 'Pending Approval').length;
            const totalLoanAmount = loanRequests.reduce((sum, l) => sum + (l.amount || 0), 0);
            const pendingExpenses = expenses.filter((e) => e.status === 'Pending Approval').length;
            const totalExpenseAmount = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
            const codCollected = codLogs.filter((c) => c.status === 'Collected').reduce((sum, c) => sum + (c.amount || 0), 0);
            const codPending = codLogs.filter((c) => c.status === 'Pending Settlement').reduce((sum, c) => sum + (c.amount || 0), 0);

            // Process accommodation statistics
            const occupiedBeds = beds.filter((b) => b.status === 'Occupied').length;
            const availableBeds = beds.filter((b) => b.status === 'Available').length;
            const maintenanceBeds = beds.filter((b) => b.status === 'Maintenance').length;

            // Process workflow statistics
            const activeWorkflows = workflows.filter((w) => w.status === 'Active').length;
            const completedWorkflows = workflows.filter((w) => w.status === 'Completed').length;
            const pendingFacilityIssues = facilityIssues.filter((f) => f.status === 'Reported' || f.status === 'In Progress').length;

            // Process order statistics
            const pendingOrders = orders.filter((o) => ['Pending', 'Processing'].includes(o.status)).length;
            const inTransitOrders = orders.filter((o) => o.status === 'In Transit').length;
            const unassignedOrders = orders.filter((o) => !o.assignedDriverId).length;

            // Generate chart data
            const monthlyExpenses = generateMonthlyExpenseData(expenses);
            const driverStatusDistribution = [
                { name: 'Active', value: activeDrivers, color: '#10b981' },
                { name: 'On Leave', value: onLeaveDrivers, color: '#f59e0b' },
                { name: 'Pending', value: pendingOnboardingDrivers, color: '#6366f1' },
                { name: 'Offboarding', value: drivers.filter((d) => d.status === 'Offboarding').length, color: '#ef4444' }];


            const vehicleStatusDistribution = [
                { name: 'Active', value: activeVehicles, color: '#10b981' },
                { name: 'Maintenance', value: maintenanceVehicles, color: '#f59e0b' },
                { name: 'Decommissioned', value: decommissionedVehicles, color: '#6b7280' }];


            const accommodationOccupancy = [
                { name: 'Occupied', value: occupiedBeds, color: '#3b82f6' },
                { name: 'Available', value: availableBeds, color: '#10b981' },
                { name: 'Maintenance', value: maintenanceBeds, color: '#f59e0b' }];


            const workflowProgress = generateWorkflowProgressData(workflows);
            const codTrends = generateCODTrendsData(codLogs);

            // Generate recent activities
            const recentActivities = generateRecentActivities(
                drivers, vehicles, leaveRequests, loanRequests, expenses, workflows, orders
            );

            setDashboardData({
                totalDrivers: drivers.length,
                activeDrivers,
                onLeaveDrivers,
                pendingOnboardingDrivers,
                totalVehicles: vehicles.length,
                activeVehicles,
                maintenanceVehicles,
                decommissionedVehicles,
                pendingLeaveRequests: pendingLeave,
                approvedLeaveRequests: approvedLeave,
                pendingLoanRequests: pendingLoans,
                totalLoanAmount,
                pendingExpenses,
                totalExpenseAmount,
                codCollected,
                codPending,
                totalBuildings: accommodations.length,
                totalBeds: beds.length,
                occupiedBeds,
                availableBeds,
                maintenanceBeds,
                activeWorkflows,
                completedWorkflows,
                pendingFacilityIssues,
                totalWarnings: warnings.length,
                totalPenalties: penalties.length,
                pendingOrders,
                inTransitOrders,
                unassignedOrders,
                recentActivities,
                monthlyExpenses,
                driverStatusDistribution,
                vehicleStatusDistribution,
                accommodationOccupancy,
                workflowProgress,
                codTrends
            });
        } catch (error) {
            console.error("Failed to fetch dashboard data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const generateMonthlyExpenseData = (expenses) => {
        const monthlyData = {};
        const currentDate = new Date();

        for (let i = 5; i >= 0; i--) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
            const monthKey = date.toISOString().slice(0, 7);
            monthlyData[monthKey] = { month: date.toLocaleDateString('en', { month: 'short' }), amount: 0 };
        }

        expenses.forEach((expense) => {
            const expenseMonth = expense.date.slice(0, 7);
            if (monthlyData[expenseMonth]) {
                monthlyData[expenseMonth].amount += expense.amount;
            }
        });

        return Object.values(monthlyData);
    };

    const generateWorkflowProgressData = (workflows) => {
        const workflowTypes = {};
        workflows.forEach((workflow) => {
            if (!workflowTypes[workflow.type]) {
                workflowTypes[workflow.type] = { total: 0, completed: 0 };
            }
            workflowTypes[workflow.type].total++;
            if (workflow.status === 'Completed') {
                workflowTypes[workflow.type].completed++;
            }
        });

        return Object.entries(workflowTypes).map(([type, data]) => ({
            type: type.replace(/([A-Z])/g, ' $1').trim(),
            progress: data.total > 0 ? Math.round(data.completed / data.total * 100) : 0,
            completed: data.completed,
            total: data.total
        }));
    };

    const generateCODTrendsData = (codLogs) => {
        const dailyData = {};
        const last7Days = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateKey = date.toISOString().split('T')[0];
            last7Days.push(dateKey);
            dailyData[dateKey] = { date: date.toLocaleDateString('en', { weekday: 'short' }), collected: 0, pending: 0 };
        }

        codLogs.forEach((log) => {
            const logDate = log.transactionDate;
            if (dailyData[logDate]) {
                if (log.status === 'Collected') {
                    dailyData[logDate].collected += log.amount;
                } else if (log.status === 'Pending Settlement') {
                    dailyData[logDate].pending += log.amount;
                }
            }
        });

        return last7Days.map((date) => dailyData[date]);
    };

    const generateRecentActivities = (drivers, vehicles, leaveRequests, loanRequests, expenses, workflows, orders) => {
        const activities = [];

        // Recent order activities
        orders.slice(0, 2).forEach((order) => {
            activities.push({
                id: `order-${order.id}`,
                type: 'order',
                message: `New order for ${order.customerName} (${order.status})`,
                time: 'Just now',
                urgent: order.status === 'Pending',
                icon: Package
            });
        });

        // Recent driver activities
        drivers.slice(0, 2).forEach((driver) => {
            activities.push({
                id: `driver-${driver.id}`,
                type: 'driver',
                message: `${driver.firstName} ${driver.lastName} - ${driver.status}`,
                time: '2 hours ago',
                urgent: driver.status === 'Pending Onboarding',
                icon: Users
            });
        });

        // Recent vehicle activities
        vehicles.filter((v) => v.status === 'In Maintenance').slice(0, 2).forEach((vehicle) => {
            activities.push({
                id: `vehicle-${vehicle.id}`,
                type: 'vehicle',
                message: `${vehicle.make} ${vehicle.model} (${vehicle.plateNumber}) needs maintenance`,
                time: '4 hours ago',
                urgent: true,
                icon: Car
            });
        });

        // Recent leave requests
        leaveRequests.filter((l) => l.status === 'Pending Approval').slice(0, 2).forEach((leave) => {
            activities.push({
                id: `leave-${leave.id}`,
                type: 'leave',
                message: `${leave.driverName} requested ${leave.leaveType.toLowerCase()} leave`,
                time: '6 hours ago',
                urgent: false,
                icon: Briefcase
            });
        });

        // Recent workflows
        workflows.filter((w) => w.status === 'Active').slice(0, 2).forEach((workflow) => {
            activities.push({
                id: `workflow-${workflow.id}`,
                type: 'workflow',
                message: `${workflow.name} - Step ${workflow.currentStep}/${workflow.totalSteps}`,
                time: '1 hour ago',
                urgent: workflow.priority === 'High' || workflow.priority === 'Critical',
                icon: Activity
            });
        });

        return activities.slice(0, 8);
    };

    const StatCard = ({ title, value, icon: Icon, color, subtitle, trend, onClick }) =>
        <Card variant="interactive" className="group" onClick={onClick}>
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div className="flex-1">
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
                        <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-1">
                            {isLoading ? '...' : value}
                        </p>
                        {subtitle &&
                            <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
                        }
                        {trend &&
                            <div className={`flex items-center mt-2 text-sm ${trend.positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                                {trend.positive ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                                {trend.value}
                            </div>
                        }
                    </div>
                    <div className={`p-4 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300 ${color}`}>
                        <Icon size={28} className="text-white" />
                    </div>
                </div>
            </CardContent>
        </Card>;


    const ChartCard = ({ title, children, className = "" }) =>
        <Card variant="elevated" className={`${className}`}>
            <CardHeader>
                <CardTitle className="text-lg font-semibold">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                {children}
            </CardContent>
        </Card>;


    if (!isLoggedIn) return null;

    return (
        <div className="space-y-8">
            {/* Welcome Header */}
            <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 rounded-2xl p-8 text-white relative overflow-hidden shadow-lg shadow-amber-500/20">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
                <div className="relative z-10">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Fleet Command Center</h1>
                            <p className="text-amber-100 text-lg">Complete overview of your fleet operations</p>
                        </div>
                        <div className="mt-4 lg:mt-0 flex items-center space-x-6">
                            <div className="text-center px-4 py-2 bg-white/10 rounded-xl backdrop-blur-sm">
                                <div className="text-2xl font-bold">{dashboardData.totalDrivers}</div>
                                <div className="text-amber-100 text-sm">Total Drivers</div>
                            </div>
                            <div className="text-center px-4 py-2 bg-white/10 rounded-xl backdrop-blur-sm">
                                <div className="text-2xl font-bold">{dashboardData.totalVehicles}</div>
                                <div className="text-amber-100 text-sm">Fleet Size</div>
                            </div>
                            <div className="text-center px-4 py-2 bg-white/10 rounded-xl backdrop-blur-sm">
                                <div className="text-2xl font-bold">{dashboardData.activeWorkflows}</div>
                                <div className="text-amber-100 text-sm">Active Workflows</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Key Performance Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Active Drivers"
                    value={dashboardData.activeDrivers}
                    icon={Users}
                    color="bg-gradient-to-r from-green-500 to-emerald-500"
                    subtitle={`${dashboardData.totalDrivers} total drivers`}
                    trend={{ positive: true, value: "+5.2%" }}
                    onClick={() => router.push(createPageUrl('Drivers'))} />

                <StatCard
                    title="Fleet Vehicles"
                    value={dashboardData.activeVehicles}
                    icon={Car}
                    color="bg-gradient-to-r from-blue-500 to-cyan-500"
                    subtitle={`${dashboardData.maintenanceVehicles} in maintenance`}
                    trend={{ positive: false, value: "-2.1%" }}
                    onClick={() => router.push(createPageUrl('Vehicles'))} />

                <StatCard
                    title="Pending Approvals"
                    value={dashboardData.pendingLeaveRequests + dashboardData.pendingLoanRequests + dashboardData.pendingExpenses}
                    icon={Clock}
                    color="bg-gradient-to-r from-orange-500 to-amber-500"
                    subtitle="Requires attention"
                    onClick={() => router.push(createPageUrl('Workflows'))} />

                <StatCard
                    title="AI-Ready Orders"
                    value={dashboardData.unassignedOrders}
                    icon={BrainCircuit}
                    color="bg-gradient-to-r from-rose-500 to-red-500"
                    subtitle="Ready for assignment"
                    onClick={() => router.push(createPageUrl('Orders'))} />

                <StatCard
                    title="COD Collections"
                    value={`$${(dashboardData.codCollected / 1000).toFixed(1)}K`}
                    icon={DollarSign}
                    color="bg-gradient-to-r from-purple-500 to-violet-500"
                    subtitle={`$${(dashboardData.codPending / 1000).toFixed(1)}K pending`}
                    trend={{ positive: true, value: "+12.3%" }} />

            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Monthly Expenses Chart */}
                <ChartCard title="Monthly Expenses Trend">
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={dashboardData.monthlyExpenses}>
                                <defs>
                                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="month" stroke="#6b7280" />
                                <YAxis stroke="#6b7280" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                                    formatter={(value) => [`$${value.toLocaleString()}`, 'Amount']} />

                                <Area
                                    type="monotone"
                                    dataKey="amount"
                                    stroke="#3b82f6"
                                    strokeWidth={2}
                                    fill="url(#expenseGradient)" />

                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>

                {/* COD Trends Chart */}
                <ChartCard title="COD Collection Trends (Last 7 Days)">
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={dashboardData.codTrends}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="date" stroke="#6b7280" />
                                <YAxis stroke="#6b7280" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                                    formatter={(value) => [`$${value.toLocaleString()}`, '']} />

                                <Bar dataKey="collected" fill="#10b981" name="Collected" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="pending" fill="#f59e0b" name="Pending" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>
            </div>

            {/* Status Distribution Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Driver Status Distribution */}
                <ChartCard title="Driver Status Distribution">
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <RechartsPieChart>
                                <Pie
                                    data={dashboardData.driverStatusDistribution}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={80}
                                    dataKey="value">

                                    {dashboardData.driverStatusDistribution.map((entry, index) =>
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    )}
                                </Pie>
                                <Tooltip formatter={(value) => [value, 'Drivers']} />
                            </RechartsPieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 space-y-2">
                        {dashboardData.driverStatusDistribution.map((item, index) =>
                            <div key={index} className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
                                    <span className="text-sm">{item.name}</span>
                                </div>
                                <span className="text-sm font-semibold">{item.value}</span>
                            </div>
                        )}
                    </div>
                </ChartCard>

                {/* Vehicle Status Distribution */}
                <ChartCard title="Vehicle Status Distribution">
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <RechartsPieChart>
                                <Pie
                                    data={dashboardData.vehicleStatusDistribution}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={80}
                                    dataKey="value">

                                    {dashboardData.vehicleStatusDistribution.map((entry, index) =>
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    )}
                                </Pie>
                                <Tooltip formatter={(value) => [value, 'Vehicles']} />
                            </RechartsPieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 space-y-2">
                        {dashboardData.vehicleStatusDistribution.map((item, index) =>
                            <div key={index} className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
                                    <span className="text-sm">{item.name}</span>
                                </div>
                                <span className="text-sm font-semibold">{item.value}</span>
                            </div>
                        )}
                    </div>
                </ChartCard>

                {/* Accommodation Occupancy */}
                <ChartCard title="Accommodation Occupancy">
                    <div className="space-y-4">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                                {dashboardData.totalBeds > 0 ? Math.round(dashboardData.occupiedBeds / dashboardData.totalBeds * 100) : 0}%
                            </div>
                            <div className="text-slate-600 dark:text-slate-400">Occupancy Rate</div>
                        </div>
                        <div className="space-y-3">
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span>Occupied ({dashboardData.occupiedBeds})</span>
                                    <span>{dashboardData.totalBeds > 0 ? Math.round(dashboardData.occupiedBeds / dashboardData.totalBeds * 100) : 0}%</span>
                                </div>
                                <Progress value={dashboardData.totalBeds > 0 ? dashboardData.occupiedBeds / dashboardData.totalBeds * 100 : 0} className="h-2" />
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span>Available ({dashboardData.availableBeds})</span>
                                    <span>{dashboardData.totalBeds > 0 ? Math.round(dashboardData.availableBeds / dashboardData.totalBeds * 100) : 0}%</span>
                                </div>
                                <Progress value={dashboardData.totalBeds > 0 ? dashboardData.availableBeds / dashboardData.totalBeds * 100 : 0} className="h-2" />
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span>Maintenance ({dashboardData.maintenanceBeds})</span>
                                    <span>{dashboardData.totalBeds > 0 ? Math.round(dashboardData.maintenanceBeds / dashboardData.totalBeds * 100) : 0}%</span>
                                </div>
                                <Progress value={dashboardData.totalBeds > 0 ? dashboardData.maintenanceBeds / dashboardData.totalBeds * 100 : 0} className="h-2" />
                            </div>
                        </div>
                    </div>
                </ChartCard>
            </div>

            {/* Workflow Progress & Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Workflow Progress */}
                <ChartCard title="Workflow Progress Overview">
                    <div className="space-y-4">
                        {dashboardData.workflowProgress.map((workflow, index) =>
                            <div key={index} className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{workflow.type}</span>
                                    <span className="text-sm text-slate-500 dark:text-slate-400">{workflow.completed}/{workflow.total}</span>
                                </div>
                                <Progress value={workflow.progress} className="h-2" />
                                <div className="text-xs text-slate-500 dark:text-slate-400">{workflow.progress}% Complete</div>
                            </div>
                        )}
                    </div>
                </ChartCard>

                {/* Recent Activity Feed */}
                <ChartCard title="Recent Activity">
                    <div className="space-y-4 max-h-80 overflow-y-auto scrollbar-thin">
                        {dashboardData.recentActivities.map((activity, index) =>
                            <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <div className={`p-2 rounded-xl ${activity.urgent ? 'bg-red-100 dark:bg-red-900/30' : 'bg-amber-100 dark:bg-amber-900/30'}`}>
                                    <activity.icon size={16} className={activity.urgent ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{activity.message}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{activity.time}</p>
                                </div>
                                {activity.urgent &&
                                    <Badge variant="danger" className="text-xs">
                                        Urgent
                                    </Badge>
                                }
                            </div>
                        )}
                    </div>
                </ChartCard>
            </div>

            {/* Financial Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-green-100 text-sm">Total Expenses</p>
                                <p className="text-3xl font-bold">${(dashboardData.totalExpenseAmount / 1000).toFixed(1)}K</p>
                                <p className="text-green-100 text-sm">{dashboardData.pendingExpenses} pending approval</p>
                            </div>
                            <Receipt size={32} />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-blue-100 text-sm">Active Loans</p>
                                <p className="text-3xl font-bold">${(dashboardData.totalLoanAmount / 1000).toFixed(1)}K</p>
                                <p className="text-blue-100 text-sm">{dashboardData.pendingLoanRequests} pending requests</p>
                            </div>
                            <Banknote size={32} />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-r from-purple-500 to-violet-500 text-white">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-purple-100 text-sm">Compliance Issues</p>
                                <p className="text-3xl font-bold">{dashboardData.totalWarnings + dashboardData.totalPenalties}</p>
                                <p className="text-purple-100 text-sm">{dashboardData.pendingFacilityIssues} facility issues</p>
                            </div>
                            <AlertTriangle size={32} />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center">
                        <Zap className="mr-2 h-5 w-5 text-amber-600 dark:text-amber-400" />
                        Quick Actions
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Button
                            variant="outline"
                            className="h-20 flex-col space-y-2 hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                            onClick={() => router.push(createPageUrl('Drivers'))}>
                            <Users size={24} className="text-amber-600 dark:text-amber-400" />
                            <span className="text-sm">Add Driver</span>
                        </Button>
                        <Button
                            variant="outline"
                            className="h-20 flex-col space-y-2 hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                            onClick={() => router.push(createPageUrl('Vehicles'))}>
                            <Car size={24} className="text-amber-600 dark:text-amber-400" />
                            <span className="text-sm">Add Vehicle</span>
                        </Button>
                        <Button
                            variant="outline"
                            className="h-20 flex-col space-y-2 hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                            onClick={() => router.push(createPageUrl('Expenses'))}>
                            <Receipt size={24} className="text-amber-600 dark:text-amber-400" />
                            <span className="text-sm">Log Expense</span>
                        </Button>
                        <Button
                            variant="outline"
                            className="h-20 flex-col space-y-2 hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                            onClick={() => router.push(createPageUrl('Workflows'))}>
                            <Activity size={24} className="text-amber-600 dark:text-amber-400" />
                            <span className="text-sm">Start Workflow</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>);

};

export default Dashboard;