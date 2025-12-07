import React from 'react';

export const Tabs = ({ defaultValue, className = '', ...props }: any) => (
    <div className={`${className}`} {...props} />
);

export const TabsList = ({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`inline-flex h-10 items-center justify-center rounded-md bg-gray-100 p-1 text-gray-500 ${className}`} {...props} />
);

export const TabsTrigger = ({ className = '', value, ...props }: any) => (
    <button className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-gray-950 data-[state=active]:shadow-sm ${className}`} {...props} />
);

export const TabsContent = ({ className = '', value, ...props }: any) => (
    <div className={`mt-2 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950 focus-visible:ring-offset-2 ${className}`} {...props} />
);
