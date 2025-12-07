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
    User as UserIcon,
    Receipt,
    GitMerge,
    Wrench,
    Workflow,
    FileText,
    Bell,
    ShieldAlert,
    Menu,
    X,
    Package,
    BrainCircuit,
    Sun,
    Moon,
    Loader2,
    Settings
} from
    "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User } from "@/entities/User";
import { Badge } from "@/components/ui/badge";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTrigger
} from
    "@/components/ui/sheet";

type LayoutProps = {
    children: React.ReactNode;
    currentPageName: string;
};

type NavItem = {
    label: string;
    icon: React.ReactNode;
    path: string;
    active?: boolean;
    show?: boolean;
    onClick?: () => void;
};

const Layout = ({ children, currentPageName }: LayoutProps) => {
    const router = useRouter();
    const { isLoggedIn, logout } = useAppLevelAuth();
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [theme, setTheme] = useState<'light' | 'dark'>('light');
    const [isLoadingUser, setIsLoadingUser] = useState(true);

    useEffect(() => {
        // Load theme from localStorage
        const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');

        setTheme(initialTheme);
        document.documentElement.classList.toggle('dark', initialTheme === 'dark');
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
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

    if (currentPageName === "Landing" || currentPageName === "Onboarding" || currentPageName === "OrgSignup") {
        return <>{children}</>;
    }

    const handleLogout = async () => {
        await logout();
        router.push(createPageUrl("Dashboard"));
    };

    const navItems: NavItem[] = [
        { label: "Dashboard", icon: <Home size={20} />, path: "Dashboard" },
        { label: "Drivers", icon: <Users size={20} />, path: "Drivers" },
        { label: "Vehicles", icon: <Car size={20} />, path: "Vehicles" },
        { label: "Orders", icon: <Package size={20} />, path: "Orders" },
        { label: "Leave", icon: <Briefcase size={20} />, path: "Leave" },
        { label: "Loans", icon: <HandCoins size={20} />, path: "Loans" },
        { label: "Expenses", icon: <Receipt size={20} />, path: "Expenses" },
        { label: "Housing", icon: <BedDouble size={20} />, path: "Accommodations" },
        { label: "Facilities", icon: <Wrench size={20} />, path: "Facilities" },
        { label: "Workflows", icon: <Workflow size={20} />, path: "Workflows" },
        { label: "AI Hub", icon: <BrainCircuit size={20} />, path: "Dashboard" },
        { label: "Documents", icon: <FileText size={20} />, path: "Documents" },
        { label: "Notifications", icon: <Bell size={20} />, path: "Notifications" },
        { label: "System", icon: <GitMerge size={20} />, path: "SystemDiagram" },
        { label: "Settings", icon: <Settings size={20} />, path: "Settings", show: currentUser?.role === 'admin' },
        { label: "Login", icon: <LogIn size={20} />, path: "login", show: !isLoggedIn }];


    const handleNavigation = (item: NavItem) => {
        if (item.onClick) {
            item.onClick();
        } else {
            router.push(createPageUrl(item.path));
        }
        setIsMobileMenuOpen(false);
    };

    const filteredNavItems = navItems.filter((item) => item.show !== false);

    const SidebarContent = () =>
        <div className="flex flex-col h-full">
            <div className="bg-amber-900 text-slate-1000 p-4 border-b">
                <div className="flex items-center space-x-3">
                    <img src="https://storage.googleapis.com/space-apps-assets/store_plNMPOpy2U/QgZTMDRRON-logo.png" alt="BARQ Delivery Logo" className="h-10" />
                </div>
            </div>
            <nav className="bg-orange-100 text-zinc-900 px-4 py-4 flex-1 space-y-2 overflow-y-auto">
                {filteredNavItems.map((item) =>
                    <Button
                        key={item.label}
                        onClick={() => handleNavigation({ ...item, active: currentPageName === item.path })}
                        variant={currentPageName === item.path ? "secondary" : "ghost"} className="inline-flex items-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 w-full justify-start">


                        <span className="mr-3">{item.icon}</span>
                        {item.label}
                    </Button>
                )}
            </nav>
            <div className="bg-orange-100 text-gray-1000 p-4 border-t space-y-2">
                <Button
                    variant="ghost"
                    className="w-full justify-start"
                    onClick={toggleTheme}>

                    {theme === 'light' ?
                        <>
                            <Moon className="mr-3 h-5 w-5" />
                            Dark Mode
                        </> :

                        <>
                            <Sun className="mr-3 h-5 w-5" />
                            Light Mode
                        </>
                    }
                </Button>
                {isLoggedIn ?
                    <div className="space-y-2">
                        {currentUser &&
                            <div className="flex items-center space-x-3">
                                <Avatar>
                                    <AvatarFallback className="bg-primary/20">
                                        {`${currentUser.firstName?.[0] || ''}${currentUser.lastName?.[0] || 'U'}`.toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold text-sm">{currentUser.firstName} {currentUser.lastName}</p>
                                    <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                                </div>
                            </div>
                        }
                        <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
                            <LogOut size={20} className="mr-3" />
                            Logout
                        </Button>
                    </div> :
                    null}
            </div>
        </div>;


    if (isLoadingUser) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!isLoggedIn) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
                <div className="w-full max-w-sm">
                    <div className="bg-white rounded-3xl p-8 shadow-2xl border border-gray-100">
                        <div className="text-center mb-8">
                            <img src="https://storage.googleapis.com/space-apps-assets/store_plNMPOpy2U/QgZTMDRRON-logo.png" alt="BARQ Delivery Logo" className="h-16 mx-auto mb-6" />
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">BARQ Delivery</h1>
                            <p className="text-gray-600">Bullet-Fast Fleet Management</p>
                        </div>
                        <div className="space-y-4">
                            <Button
                                onClick={() => router.push(createPageUrl('login'))}
                                className="w-full h-14 text-lg font-semibold rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg">

                                Sign In
                            </Button>
                            <Button
                                onClick={() => router.push(createPageUrl('signup'))}
                                variant="outline"
                                className="w-full h-14 text-lg font-semibold rounded-2xl border-2 border-gray-200">

                                Create Account
                            </Button>
                        </div>
                    </div>
                </div>
            </div>);

    }

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex md:flex-shrink-0">
                <div className="flex flex-col w-64">
                    <div className="flex flex-col h-0 flex-1 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
                        <SidebarContent />
                    </div>
                </div>
            </aside>

            <div className="flex flex-col w-0 flex-1 overflow-hidden">
                {/* Mobile Header */}
                <header className="md:hidden relative z-10 flex-shrink-0 flex h-16 bg-white dark:bg-gray-800 shadow">
                    <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" className="px-4 border-r border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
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
                                {theme === 'light' ?
                                    <Moon className="h-5 w-5" /> :

                                    <Sun className="h-5 w-5" />
                                }
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => router.push(createPageUrl('Notifications'))}>
                                <Bell className="h-6 w-6" />
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="bg-orange-100 text-slate-1000 flex-1 relative z-0 overflow-y-auto focus:outline-none">
                    <div className="py-6 px-4 sm:px-6 lg:px-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>);

};

export default Layout;
