import React from 'react';

export const useToast = () => {
    return {
        toast: (props: any) => console.log('Toast:', props),
    };
};

export const Toaster = () => {
    return null; // Placeholder
};
