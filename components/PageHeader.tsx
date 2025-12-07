import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    children?: React.ReactNode;
    actions?: React.ReactNode;
    onBack?: () => void;
    goBack?: () => void;
    icon?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, children, actions, onBack, goBack, icon }) => {
    const handleBack = onBack || goBack;
    const actionsContent = children || actions;
    return (
        <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-center gap-4">
                    {handleBack && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleBack}
                            className="h-10 w-10 p-0 rounded-xl border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600"
                        >
                            <ArrowLeft className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                        </Button>
                    )}
                    <div className="flex items-center gap-4">
                        {icon && (
                            <div className="p-3 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 text-amber-600 dark:text-amber-400">
                                {icon}
                            </div>
                        )}
                        <div>
                            <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                                {title}
                            </h1>
                            {subtitle && (
                                <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm lg:text-base">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
                {actionsContent && (
                    <div className="flex flex-wrap gap-2 lg:gap-3">
                        {actionsContent}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PageHeader;