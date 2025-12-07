"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { createPageUrl } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import {
    Car,
    Users,
    Briefcase,
    Banknote,
    BedDouble,
    Receipt,
    Workflow,
    FileText,
    Shield,
    BarChart3,
    Clock,
    CheckCircle,
    ArrowRight,
    Star,
    Zap,
    Globe,
    Smartphone,
    TrendingUp,
    Award,
    Target,
    Truck,
    MapPin,
    DollarSign,
    Calendar,
    AlertTriangle,
    Settings
} from 'lucide-react';

const Landing = () => {
    const router = useRouter();

    const features = [
        {
            icon: <Users className="h-8 w-8" />,
            title: "Driver Management",
            description: "Complete driver lifecycle from onboarding to performance tracking with automated workflows.",
            color: "from-blue-500 to-cyan-500"
        },
        {
            icon: <Car className="h-8 w-8" />,
            title: "Fleet Operations",
            description: "Real-time vehicle tracking, maintenance scheduling, and assignment management.",
            color: "from-purple-500 to-pink-500"
        },
        {
            icon: <DollarSign className="h-8 w-8" />,
            title: "Financial Control",
            description: "Expense tracking, loan management, salary processing, and COD settlement automation.",
            color: "from-green-500 to-emerald-500"
        },
        {
            icon: <BedDouble className="h-8 w-8" />,
            title: "Accommodation",
            description: "Complete housing management with room assignments and facility maintenance tracking.",
            color: "from-orange-500 to-red-500"
        },
        {
            icon: <Workflow className="h-8 w-8" />,
            title: "Smart Workflows",
            description: "Automated approval processes for leave, loans, expenses, and compliance management.",
            color: "from-indigo-500 to-purple-500"
        },
        {
            icon: <FileText className="h-8 w-8" />,
            title: "Document Hub",
            description: "Centralized document management with expiry tracking and automated renewals.",
            color: "from-teal-500 to-blue-500"
        }
    ];

    const stats = [
        { number: "500+", label: "Fleet Vehicles", icon: <Truck className="h-6 w-6" /> },
        { number: "1000+", label: "Active Drivers", icon: <Users className="h-6 w-6" /> },
        { number: "99.9%", label: "Uptime", icon: <TrendingUp className="h-6 w-6" /> },
        { number: "24/7", label: "Support", icon: <Clock className="h-6 w-6" /> }
    ];

    const benefits = [
        {
            icon: <Zap className="h-6 w-6" />,
            title: "Increase Efficiency",
            description: "Automate manual processes and reduce administrative overhead by up to 60%"
        },
        {
            icon: <Shield className="h-6 w-6" />,
            title: "Ensure Compliance",
            description: "Stay compliant with automated document tracking and renewal notifications"
        },
        {
            icon: <BarChart3 className="h-6 w-6" />,
            title: "Data-Driven Insights",
            description: "Make informed decisions with comprehensive analytics and reporting"
        },
        {
            icon: <Target className="h-6 w-6" />,
            title: "Optimize Operations",
            description: "Streamline fleet operations with intelligent resource allocation"
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
            {/* Header */}
            <header className="relative z-50 bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-3">
                            <img src="https://storage.googleapis.com/space-apps-assets/store_plNMPOpy2U/QgZTMDRRON-logo.png" alt="BARQ Delivery Logo" className="h-10" />
                        </div>
                        <div className="flex items-center space-x-4">
                            <Button
                                variant="ghost"
                                onClick={() => router.push(createPageUrl('login'))}
                                className="text-gray-600 hover:text-gray-900"
                            >
                                Sign In
                            </Button>
                            <Button
                                onClick={() => router.push(createPageUrl('OrgSignup'))}
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg"
                            >
                                Get Started
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="relative py-20 lg:py-32 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-600/10 to-orange-600/10"></div>
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
                    <div className="text-center max-w-4xl mx-auto">
                        <Badge className="mb-6 bg-blue-100 text-blue-800 border-blue-200">
                            <Star className="h-4 w-4 mr-1" />
                            Enterprise Fleet Management Solution
                        </Badge>
                        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                            Transform Your
                            <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent"> Delivery Operations</span>
                        </h1>
                        <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-3xl mx-auto">
                            Comprehensive fleet management platform that streamlines driver operations, vehicle tracking,
                            financial management, and accommodation services with intelligent automation.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <Button
                                size="lg"
                                onClick={() => router.push(createPageUrl('OrgSignup'))}
                                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-xl px-8 py-4 text-lg"
                            >
                                Start Free Trial
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                onClick={() => router.push(createPageUrl('Dashboard'))}
                                className="border-2 border-amber-300 hover:border-amber-500 hover:bg-amber-50 px-8 py-4 text-lg"
                            >
                                View Demo
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 bg-white/50 backdrop-blur-sm">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        {stats.map((stat, index) => (
                            <div key={index} className="text-center">
                                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white mb-4">
                                    {stat.icon}
                                </div>
                                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.number}</div>
                                <div className="text-gray-600">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <Badge className="mb-4 bg-indigo-100 text-indigo-800 border-indigo-200">
                            <Award className="h-4 w-4 mr-1" />
                            Comprehensive Features
                        </Badge>
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Everything You Need to Manage Your Fleet
                        </h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            From driver onboarding to financial management, our platform covers every aspect of fleet operations.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <Card key={index} className="group hover:shadow-xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm">
                                <CardContent className="p-8">
                                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-r ${feature.color} text-white mb-6 group-hover:scale-110 transition-transform duration-300`}>
                                        {feature.icon}
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                                    <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Benefits Section */}
            <section className="py-20 bg-gradient-to-r from-amber-600 to-orange-600 text-white">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            Why Choose FleetERP 360?
                        </h2>
                        <p className="text-xl text-blue-100 max-w-3xl mx-auto">
                            Built specifically for modern fleet operations with Saudi market expertise.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {benefits.map((benefit, index) => (
                            <div key={index} className="text-center">
                                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm mb-6">
                                    {benefit.icon}
                                </div>
                                <h3 className="text-lg font-semibold mb-3">{benefit.title}</h3>
                                <p className="text-blue-100 text-sm leading-relaxed">{benefit.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Workflow Showcase */}
            <section className="py-20 bg-white/50">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <Badge className="mb-4 bg-green-100 text-green-800 border-green-200">
                            <Workflow className="h-4 w-4 mr-1" />
                            Smart Automation
                        </Badge>
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Automated Workflows That Work
                        </h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Streamline approvals and processes with intelligent workflow automation.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6">
                            <div className="flex items-start space-x-4">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                    <CheckCircle className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-2">Driver Onboarding</h3>
                                    <p className="text-gray-600">Automated document verification and approval process</p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-4">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                                    <CheckCircle className="h-5 w-5 text-green-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-2">Leave Management</h3>
                                    <p className="text-gray-600">Smart leave balance tracking and approval workflows</p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-4">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                                    <CheckCircle className="h-5 w-5 text-purple-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-2">Financial Processing</h3>
                                    <p className="text-gray-600">Automated loan processing and salary calculations</p>
                                </div>
                            </div>
                        </div>
                        <div className="relative">
                            <div className="bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl p-8 text-white">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-semibold">Active Workflows</h3>
                                    <Badge className="bg-white/20 text-white">Live</Badge>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-3 bg-white/10 rounded-lg">
                                        <span className="text-sm">Driver Onboarding - Ahmed</span>
                                        <span className="text-xs bg-green-500 px-2 py-1 rounded">Step 3/5</span>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-white/10 rounded-lg">
                                        <span className="text-sm">Leave Request - Mohammed</span>
                                        <span className="text-xs bg-yellow-500 px-2 py-1 rounded">Pending</span>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-white/10 rounded-lg">
                                        <span className="text-sm">Loan Processing - Ali</span>
                                        <span className="text-xs bg-blue-500 px-2 py-1 rounded">Review</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-r from-slate-900 to-slate-800 text-white">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">
                        Ready to Transform Your Fleet Operations?
                    </h2>
                    <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                        Join hundreds of fleet operators who trust FleetERP 360 for their daily operations.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <Button
                            size="lg"
                            onClick={() => router.push(createPageUrl('OrgSignup'))}
                            className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-xl px-8 py-4 text-lg"
                        >
                            Start Your Free Trial
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            onClick={() => router.push(createPageUrl('login'))}
                            className="border-2 border-gray-600 hover:border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 text-lg"
                        >
                            Sign In
                        </Button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div className="col-span-1 md:col-span-2">
                            <div className="flex items-center space-x-3 mb-4">
                                <img src="https://storage.googleapis.com/space-apps-assets/store_plNMPOpy2U/QgZTMDRRON-logo.png" alt="BARQ Delivery Logo" className="h-10 filter invert" />
                            </div>
                            <p className="text-gray-400 mb-4 max-w-md">
                                Bullet-fast delivery management solution designed for modern transportation companies in Saudi Arabia.
                            </p>
                            <div className="flex items-center space-x-4 text-sm text-gray-400">
                                <span className="flex items-center">
                                    <Globe className="h-4 w-4 mr-1" />
                                    Saudi Arabia
                                </span>
                                <span className="flex items-center">
                                    <Smartphone className="h-4 w-4 mr-1" />
                                    Mobile Ready
                                </span>
                            </div>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Features</h4>
                            <ul className="space-y-2 text-sm text-gray-400">
                                <li>Driver Management</li>
                                <li>Fleet Operations</li>
                                <li>Financial Control</li>
                                <li>Accommodation</li>
                                <li>Smart Workflows</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Support</h4>
                            <ul className="space-y-2 text-sm text-gray-400">
                                <li>24/7 Support</li>
                                <li>Documentation</li>
                                <li>Training</li>
                                <li>API Access</li>
                                <li>System Status</li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
                        <p>&copy; 2024 BARQ Delivery. All rights reserved. Built for Saudi Arabian fleet operators.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Landing;