import React from 'react';

export const Select = ({ children, onValueChange, defaultValue }: any) => {
    return <div>{children}</div>;
};

export const SelectTrigger = ({ className = '', children, ...props }: any) => (
    <button className={`flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`} {...props}>
        {children}
    </button>
);

export const SelectValue = ({ placeholder, ...props }: any) => (
    <span className="block truncate" {...props}>{placeholder}</span>
);

export const SelectContent = ({ className = '', children, ...props }: any) => (
    <div className={`relative z-50 min-w-[8rem] overflow-hidden rounded-md border bg-white text-gray-950 shadow-md animate-in fade-in-80 ${className}`} {...props}>
        <div className="p-1">{children}</div>
    </div>
);

export const SelectItem = ({ className = '', children, ...props }: any) => (
    <div className={`relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-gray-100 focus:text-gray-900 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 ${className}`} {...props}>
        <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
            {/* Check icon placeholder */}
        </span>
        <span className="truncate">{children}</span>
    </div>
);
