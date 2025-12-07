import React from 'react';

export const Sheet = ({ children, open, onOpenChange }: any) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex">
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-all duration-100 data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=closed]:fade-out" onClick={() => onOpenChange(false)} />
            <div className="fixed inset-y-0 right-0 z-50 h-full w-3/4 border-l bg-white p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm">
                {children}
            </div>
        </div>
    );
};

export const SheetContent = ({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`h-full flex flex-col ${className}`} {...props} />
);

export const SheetHeader = ({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`flex flex-col space-y-2 text-center sm:text-left ${className}`} {...props} />
);

export const SheetTitle = ({ className = '', ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3 className={`text-lg font-semibold text-gray-950 ${className}`} {...props} />
);

export const SheetDescription = ({ className = '', ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className={`text-sm text-gray-500 ${className}`} {...props} />
);

export const SheetFooter = ({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 ${className}`} {...props} />
);

export const SheetTrigger = ({ children, asChild, ...props }: any) => {
    return <div {...props}>{children}</div>;
}
