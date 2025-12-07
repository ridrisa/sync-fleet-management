import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { createPageUrl } from "@/lib/utils";
import { useRouter } from "next/navigation";
import useAppLevelAuth from "@/hooks/useAppLevelAuth";
import {
    Home,
    Users,
    Car,
    Briefcase,
    Banknote,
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
        // Load theme from localStorage - default to light mode (day mode)
        const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
        const initialTheme = savedTheme || 'light'; // Always default to light mode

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
        { label: "Loans", icon: <Banknote size={20} />, path: "Loans" },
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
            {/* Sidebar Header with Logo */}
            <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-4 border-b border-amber-700">
                <div className="flex items-center space-x-3">
                    <img src="https://storage.googleapis.com/space-apps-assets/store_plNMPOpy2U/QgZTMDRRON-logo.png" alt="BARQ Delivery Logo" className="h-10" />
                    <div>
                        <h1 className="font-bold text-lg">BARQ</h1>
                        <p className="text-xs text-amber-100">Fleet Management</p>
                    </div>
                </div>
            </div>
            {/* Navigation */}
            <nav className="bg-white dark:bg-slate-900 px-3 py-4 flex-1 space-y-1 overflow-y-auto scrollbar-thin">
                {filteredNavItems.map((item) =>
                    <Button
                        key={item.label}
                        onClick={() => handleNavigation({ ...item, active: currentPageName === item.path })}
                        variant={currentPageName === item.path ? "secondary" : "ghost"}
                        className={`w-full justify-start rounded-lg transition-all duration-200 ${
                            currentPageName === item.path
                                ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-l-4 border-amber-500'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                    >
                        <span className="mr-3">{item.icon}</span>
                        {item.label}
                    </Button>
                )}
            </nav>
            {/* Sidebar Footer */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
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
            <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
                <div className="w-full max-w-sm">
                    <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-2xl border border-amber-100 dark:border-slate-700">
                        <div className="text-center mb-8">
                            <div className="bg-gradient-to-r from-amber-500 to-orange-500 w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-lg shadow-amber-500/30">
                                <img src="https://storage.googleapis.com/space-apps-assets/store_plNMPOpy2U/QgZTMDRRON-logo.png" alt="BARQ Delivery Logo" className="h-12" />
                            </div>
                            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">BARQ Delivery</h1>
                            <p className="text-slate-600 dark:text-slate-400">Bullet-Fast Fleet Management</p>
                        </div>
                        <div className="space-y-4">
                            <Button
                                onClick={() => router.push(createPageUrl('login'))}
                                variant="primary"
                                size="lg"
                                className="w-full rounded-2xl">
                                Sign In
                            </Button>
                            <Button
                                onClick={() => router.push(createPageUrl('signup'))}
                                variant="outline"
                                size="lg"
                                className="w-full rounded-2xl">
                                Create Account
                            </Button>
                        </div>
                    </div>
                </div>
            </div>);

    }

    return (
        <div className="flex h-screen bg-gradient-to-br from-amber-50 via-slate-50 to-orange-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex md:flex-shrink-0">
                <div className="flex flex-col w-64">
                    <div className="flex flex-col h-0 flex-1 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-r border-white/50 dark:border-slate-800 shadow-lg shadow-slate-200/30 dark:shadow-slate-900/30">
                        <SidebarContent />
                    </div>
                </div>
            </aside>

            <div className="flex flex-col w-0 flex-1 overflow-hidden">
                {/* Mobile Header */}
                <header className="md:hidden relative z-10 flex-shrink-0 flex h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-sm border-b border-white/50 dark:border-slate-800">
                    <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" className="px-4 border-r border-slate-200/50 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                                <span className="sr-only">Open sidebar</span>
                                <Menu className="h-6 w-6" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-64 p-0">
                            <SidebarContent />
                        </SheetContent>
                    </Sheet>
                    <div className="flex-1 px-4 flex justify-between items-center">
                        <h1 className="text-lg font-bold text-slate-900 dark:text-white">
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

                <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none scrollbar-thin">
                    {/* Background decorative elements for glassmorphism */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <div className="absolute -top-40 -right-40 w-80 h-80 bg-amber-200/30 dark:bg-amber-500/10 rounded-full blur-3xl"></div>
                        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-orange-200/30 dark:bg-orange-500/10 rounded-full blur-3xl"></div>
                        <div className="absolute -bottom-40 right-1/3 w-80 h-80 bg-amber-100/40 dark:bg-amber-500/5 rounded-full blur-3xl"></div>
                    </div>
                    <div className="relative py-6 px-4 sm:px-6 lg:px-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>);

};

export default Layout;
