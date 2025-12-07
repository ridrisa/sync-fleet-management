import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { createPageUrl } from "@/utils";
import { useRouter } from "next/navigation";
import useAppLevelAuth from "@/hooks/useAppLevelAuth";
import {
    Home,
    Users,
    Car,
    Briefcase,
    HandCoins,
    BedDouble,
    LogIn,
    LogOut,
    Receipt,
    Workflow,
    FileText,
    Bell,
    Menu,
    Package,
    BrainCircuit,
    Sun,
    Moon,
    Loader2,
    Settings,
    Wrench,
    GitMerge,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User } from "@/entities/User";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { LoadingState } from "@/components/common";

type LayoutProps = {
    children: React.ReactNode;
    currentPageName: string;
};

type NavItem = {
    label: string;
    icon: React.ReactNode;
    path: string;
    badge?: number;
    show?: boolean;
    category?: string;
};

const Layout = ({ children, currentPageName }: LayoutProps) => {
    const router = useRouter();
    const { isLoggedIn, logout } = useAppLevelAuth();
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [theme, setTheme] = useState<'light' | 'dark'>('light');
    const [isLoadingUser, setIsLoadingUser] = useState(true);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    useEffect(() => {
        // Load theme from localStorage
        const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');

        setTheme(initialTheme);
        document.documentElement.classList.toggle('dark', initialTheme === 'dark');

        // Load sidebar collapsed state
        const savedCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
        setSidebarCollapsed(savedCollapsed);
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
    };

    const toggleSidebar = () => {
        const newCollapsed = !sidebarCollapsed;
        setSidebarCollapsed(newCollapsed);
        localStorage.setItem('sidebarCollapsed', String(newCollapsed));
    };

    useEffect(() => {
        const fetchUser = async () => {
            if (isLoggedIn) {
                setIsLoadingUser(true);
                try {
                    const user = await User.me();
                    setCurrentUser(user);
                    // Multi-tenancy check
                    if (!user.organizationId && currentPageName !== 'Onboarding') {
                        router.replace(createPageUrl('Onboarding'));
                    }
                } catch (error) {
                    console.warn("Could not fetch current user", error);
                    setCurrentUser(null);
                } finally {
                    setIsLoadingUser(false);
                }
            } else {
                setIsLoadingUser(false);
            }
        };
        fetchUser();
    }, [isLoggedIn, currentPageName, router]);

    // Skip layout for special pages
    if (currentPageName === "Landing" || currentPageName === "Onboarding" || currentPageName === "OrgSignup") {
        return <>{children}</>;
    }

    const handleLogout = async () => {
        await logout();
        router.push(createPageUrl("Dashboard"));
    };

    // Navigation items organized by category
    const navItems: NavItem[] = [
        // Core
        { label: "Dashboard", icon: <Home size={20} />, path: "Dashboard", category: "Core" },

        // Operations
        { label: "Drivers", icon: <Users size={20} />, path: "Drivers", category: "Operations" },
        { label: "Vehicles", icon: <Car size={20} />, path: "Vehicles", category: "Operations" },
        { label: "Orders", icon: <Package size={20} />, path: "Orders", category: "Operations" },

        // HR & Finance
        { label: "Leave", icon: <Briefcase size={20} />, path: "Leave", category: "HR & Finance" },
        { label: "Loans", icon: <HandCoins size={20} />, path: "Loans", category: "HR & Finance" },
        { label: "Expenses", icon: <Receipt size={20} />, path: "Expenses", category: "HR & Finance" },

        // Facilities
        { label: "Housing", icon: <BedDouble size={20} />, path: "Accommodations", category: "Facilities" },
        { label: "Facilities", icon: <Wrench size={20} />, path: "Facilities", category: "Facilities" },

        // System
        { label: "Workflows", icon: <Workflow size={20} />, path: "Workflows", category: "System" },
        { label: "AI Hub", icon: <BrainCircuit size={20} />, path: "Dashboard", category: "System" },
        { label: "Documents", icon: <FileText size={20} />, path: "Documents", category: "System" },
        { label: "Notifications", icon: <Bell size={20} />, path: "Notifications", category: "System" },
        { label: "System", icon: <GitMerge size={20} />, path: "SystemDiagram", category: "System" },
        { label: "Settings", icon: <Settings size={20} />, path: "Settings", category: "System", show: currentUser?.role === 'admin' },

        // Auth
        { label: "Login", icon: <LogIn size={20} />, path: "login", show: !isLoggedIn },
    ];

    const handleNavigation = (item: NavItem) => {
        router.push(createPageUrl(item.path));
        setIsMobileMenuOpen(false);
    };

    const filteredNavItems = navItems.filter((item) => item.show !== false);

    // Group items by category
    const groupedNavItems = filteredNavItems.reduce((acc, item) => {
        const category = item.category || 'Other';
        if (!acc[category]) acc[category] = [];
        acc[category].push(item);
        return acc;
    }, {} as Record<string, NavItem[]>);

    const SidebarContent = ({ collapsed = false }: { collapsed?: boolean }) => (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white p-4 border-b border-amber-700">
                <div className={cn(
                    "flex items-center transition-all duration-200",
                    collapsed ? "justify-center" : "space-x-3"
                )}>
                    <img
                        src="https://storage.googleapis.com/space-apps-assets/store_plNMPOpy2U/QgZTMDRRON-logo.png"
                        alt="BARQ Delivery Logo"
                        className={cn("transition-all duration-200", collapsed ? "h-8" : "h-10")}
                    />
                    {!collapsed && (
                        <div className="flex flex-col">
                            <span className="font-bold text-lg">BARQ Fleet</span>
                            <span className="text-xs text-amber-200">Management System</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <nav className="bg-orange-50 dark:bg-gray-800 text-zinc-900 dark:text-white px-3 py-4 flex-1 space-y-6 overflow-y-auto">
                {Object.entries(groupedNavItems).map(([category, items]) => (
                    <div key={category}>
                        {!collapsed && (
                            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-3 mb-2">
                                {category}
                            </h3>
                        )}
                        <div className="space-y-1">
                            {items.map((item) => (
                                <Button
                                    key={item.label}
                                    onClick={() => handleNavigation(item)}
                                    variant={currentPageName === item.path ? "secondary" : "ghost"}
                                    className={cn(
                                        "w-full transition-all duration-200",
                                        collapsed ? "justify-center px-2" : "justify-start px-4",
                                        currentPageName === item.path && "bg-amber-100 dark:bg-amber-900 text-amber-900 dark:text-amber-100"
                                    )}
                                    title={collapsed ? item.label : undefined}
                                >
                                    <span className={cn(collapsed ? "" : "mr-3")}>{item.icon}</span>
                                    {!collapsed && (
                                        <>
                                            <span className="flex-1 text-left">{item.label}</span>
                                            {item.badge && (
                                                <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                                                    {item.badge}
                                                </span>
                                            )}
                                        </>
                                    )}
                                </Button>
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Footer */}
            <div className="bg-orange-50 dark:bg-gray-800 text-gray-900 dark:text-white p-4 border-t space-y-2">
                <Button
                    variant="ghost"
                    className={cn(
                        "w-full transition-all duration-200",
                        collapsed ? "justify-center px-2" : "justify-start"
                    )}
                    onClick={toggleTheme}
                    title={collapsed ? (theme === 'light' ? 'Dark Mode' : 'Light Mode') : undefined}
                >
                    {theme === 'light' ? (
                        <>
                            <Moon className={cn("h-5 w-5", !collapsed && "mr-3")} />
                            {!collapsed && 'Dark Mode'}
                        </>
                    ) : (
                        <>
                            <Sun className={cn("h-5 w-5", !collapsed && "mr-3")} />
                            {!collapsed && 'Light Mode'}
                        </>
                    )}
                </Button>

                {isLoggedIn && (
                    <div className="space-y-2">
                        {currentUser && !collapsed && (
                            <div className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-white dark:bg-gray-700">
                                <Avatar>
                                    <AvatarFallback className="bg-amber-600 text-white">
                                        {`${currentUser.firstName?.[0] || ''}${currentUser.lastName?.[0] || 'U'}`.toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-sm truncate">
                                        {currentUser.firstName} {currentUser.lastName}
                                    </p>
                                    <p className="text-xs text-muted-foreground truncate">
                                        {currentUser.email}
                                    </p>
                                </div>
                            </div>
                        )}
                        <Button
                            variant="ghost"
                            className={cn(
                                "w-full transition-all duration-200",
                                collapsed ? "justify-center px-2" : "justify-start"
                            )}
                            onClick={handleLogout}
                            title={collapsed ? 'Logout' : undefined}
                        >
                            <LogOut size={20} className={cn(!collapsed && "mr-3")} />
                            {!collapsed && 'Logout'}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );

    if (isLoadingUser) {
        return <LoadingState fullScreen message="Loading your workspace..." size="lg" />;
    }

    if (!isLoggedIn) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
                <div className="w-full max-w-sm">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-2xl border border-gray-100 dark:border-gray-700">
                        <div className="text-center mb-8">
                            <img
                                src="https://storage.googleapis.com/space-apps-assets/store_plNMPOpy2U/QgZTMDRRON-logo.png"
                                alt="BARQ Delivery Logo"
                                className="h-16 mx-auto mb-6"
                            />
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                                BARQ Delivery
                            </h1>
                            <p className="text-gray-600 dark:text-gray-400">
                                Bullet-Fast Fleet Management
                            </p>
                        </div>
                        <div className="space-y-4">
                            <Button
                                onClick={() => router.push(createPageUrl('login'))}
                                className="w-full h-14 text-lg font-semibold rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg"
                            >
                                Sign In
                            </Button>
                            <Button
                                onClick={() => router.push(createPageUrl('signup'))}
                                variant="outline"
                                className="w-full h-14 text-lg font-semibold rounded-2xl border-2 border-gray-200 dark:border-gray-600"
                            >
                                Create Account
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
            {/* Desktop Sidebar */}
            <aside className={cn(
                "hidden md:flex md:flex-shrink-0 transition-all duration-300",
                sidebarCollapsed ? "w-16" : "w-64"
            )}>
                <div className="flex flex-col flex-1 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 relative">
                    <SidebarContent collapsed={sidebarCollapsed} />

                    {/* Collapse Toggle */}
                    <button
                        onClick={toggleSidebar}
                        className="absolute -right-3 top-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full p-1 shadow-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                        {sidebarCollapsed ? (
                            <ChevronRight className="h-4 w-4" />
                        ) : (
                            <ChevronLeft className="h-4 w-4" />
                        )}
                    </button>
                </div>
            </aside>

            <div className="flex flex-col w-0 flex-1 overflow-hidden">
                {/* Mobile Header */}
                <header className="md:hidden relative z-10 flex-shrink-0 flex h-16 bg-white dark:bg-gray-800 shadow">
                    <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                className="px-4 border-r border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400"
                            >
                                <span className="sr-only">Open sidebar</span>
                                <Menu className="h-6 w-6" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-64 p-0">
                            <SidebarContent />
                        </SheetContent>
                    </Sheet>
                    <div className="flex-1 px-4 flex justify-between items-center">
                        <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                            {currentPageName}
                        </h1>
                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon" onClick={toggleTheme}>
                                {theme === 'light' ? (
                                    <Moon className="h-5 w-5" />
                                ) : (
                                    <Sun className="h-5 w-5" />
                                )}
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => router.push(createPageUrl('Notifications'))}
                            >
                                <Bell className="h-6 w-6" />
                            </Button>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none bg-gray-50 dark:bg-gray-900">
                    <div className="py-6 px-4 sm:px-6 lg:px-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
