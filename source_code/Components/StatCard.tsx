import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    description?: string;
    subtitle?: string;
    trend?: { positive: boolean; value: string };
    onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, description, subtitle, trend, onClick }) => {
    return (
        <Card
            className={`hover:shadow-lg transition-all duration-300 border-amber-200/50 ${onClick ? 'cursor-pointer hover:border-amber-400' : ''}`}
            onClick={onClick}
        >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-700">{title}</CardTitle>
                <div className="text-amber-600">{icon}</div>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-slate-900">{value}</div>
                {description && <p className="text-xs text-slate-600 mt-1">{description}</p>}
                {subtitle && <p className="text-xs text-slate-600 mt-1">{subtitle}</p>}
                {trend && (
                    <p className={`text-xs mt-1 font-medium ${trend.positive ? 'text-green-600' : 'text-red-600'}`}>
                        {trend.value}
                    </p>
                )}
            </CardContent>
        </Card>
    );
};

export default StatCard;