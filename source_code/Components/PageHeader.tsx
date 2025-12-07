import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    children?: React.ReactNode;
    onBack?: () => void;
    icon?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, children, onBack, icon }) => {
    return (
        <div className="mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-center gap-4">
                    {onBack && (
                        <Button variant="outline" size="sm" onClick={onBack} className="border-amber-200 hover:bg-amber-50">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    )}
                    <div className="flex items-center gap-3">
                        {icon && <div className="text-amber-600">{icon}</div>}
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
                            {subtitle && <p className="text-slate-600 mt-1">{subtitle}</p>}
                        </div>
                    </div>
                </div>
                {children && <div className="flex gap-2">{children}</div>}
            </div>
        </div>
    );
};

export default PageHeader;