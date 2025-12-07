# Fleet Management UI Enhancement Plan

## Executive Summary

This document outlines a comprehensive plan to modernize and enhance the BARQ Fleet Management application UI. The current implementation uses basic Tailwind CSS with inconsistent styling patterns, hardcoded colors, and lacks modern design polish.

---

## Current State Analysis

### Issues Identified

#### 1. Design System Foundation
- **Inconsistent color usage**: Mix of hardcoded colors (`blue-600`, `amber-600`, `gray-100`) and CSS variables
- **No established design tokens**: Colors, spacing, and typography are scattered
- **Missing brand coherence**: Amber/orange theme is partially implemented but inconsistent
- **Dark mode incomplete**: CSS variables defined but components use hardcoded light mode colors

#### 2. Base UI Components (`/components/ui/`)
- **Button**: Basic styling, lacks hover/active states polish, no loading states
- **Card**: Simple shadow, no depth variations, hard borders
- **Input**: Basic focus states, no error/success states, no floating labels
- **Table**: Minimal styling, no zebra striping options, basic hover states
- **Dialog**: No smooth animations, basic backdrop, no close button
- **Select**: Non-functional state management, basic dropdown styling
- **Badge**: Limited variants, no status-specific colors
- **Progress**: Basic bar, no animations or gradient options
- **Avatar**: Simple fallback, no status indicators
- **Sheet**: Basic slide animation, no customization options
- **Tabs**: Minimal styling, no animated underline

#### 3. Feature Components
- **StatCard**: Good foundation but can be enhanced with better gradients and animations
- **PageHeader**: Functional but lacks visual hierarchy
- **Dialogs**: Consistent structure but need polish (spacing, animations, form styling)

#### 4. Layout Issues
- **Sidebar**: `bg-orange-100` and `bg-amber-900` clash visually
- **Main content**: `bg-orange-100` is overwhelming
- **Inconsistent spacing**: Mix of p-4, p-6, px-4 without clear system

---

## Enhancement Plan

### Phase 1: Design System Foundation (Priority: CRITICAL)
**Estimated Time**: 2-3 hours
**Impact**: High - Forms the base for all other improvements

#### 1.1 Update globals.css with Modern Design Tokens

**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/app/globals.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    /* Core Brand Colors - Amber/Gold Theme */
    --brand-50: 255 251 235;
    --brand-100: 254 243 199;
    --brand-200: 253 230 138;
    --brand-300: 252 211 77;
    --brand-400: 251 191 36;
    --brand-500: 245 158 11;
    --brand-600: 217 119 6;
    --brand-700: 180 83 9;
    --brand-800: 146 64 14;
    --brand-900: 120 53 15;
    --brand-950: 69 26 3;

    /* Semantic Colors */
    --background: 0 0% 100%;
    --foreground: 224 71% 4%;

    --card: 0 0% 100%;
    --card-foreground: 224 71% 4%;

    --popover: 0 0% 100%;
    --popover-foreground: 224 71% 4%;

    --primary: 43 96% 50%;
    --primary-foreground: 0 0% 100%;

    --secondary: 220 14% 96%;
    --secondary-foreground: 220 9% 46%;

    --muted: 220 14% 96%;
    --muted-foreground: 220 9% 46%;

    --accent: 43 96% 95%;
    --accent-foreground: 43 96% 30%;

    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 100%;

    --success: 142 76% 36%;
    --success-foreground: 0 0% 100%;

    --warning: 38 92% 50%;
    --warning-foreground: 0 0% 100%;

    --info: 199 89% 48%;
    --info-foreground: 0 0% 100%;

    --border: 220 13% 91%;
    --input: 220 13% 91%;
    --ring: 43 96% 50%;

    --radius: 0.75rem;

    /* Shadows */
    --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
    --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
    --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
    --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
  }

  .dark {
    --background: 224 71% 4%;
    --foreground: 213 31% 91%;

    --card: 224 71% 7%;
    --card-foreground: 213 31% 91%;

    --popover: 224 71% 7%;
    --popover-foreground: 213 31% 91%;

    --primary: 43 96% 50%;
    --primary-foreground: 224 71% 4%;

    --secondary: 215 28% 17%;
    --secondary-foreground: 213 31% 91%;

    --muted: 215 28% 17%;
    --muted-foreground: 215 20% 65%;

    --accent: 43 50% 20%;
    --accent-foreground: 43 96% 70%;

    --destructive: 0 62% 30%;
    --destructive-foreground: 0 0% 100%;

    --success: 142 50% 25%;
    --success-foreground: 142 76% 85%;

    --warning: 38 70% 30%;
    --warning-foreground: 38 92% 85%;

    --info: 199 70% 30%;
    --info-foreground: 199 89% 85%;

    --border: 215 28% 17%;
    --input: 215 28% 17%;
    --ring: 43 96% 50%;
  }
}

@layer base {
  * {
    @apply border-border;
  }

  body {
    @apply bg-background text-foreground antialiased;
    font-feature-settings: "rlig" 1, "calt" 1;
  }

  /* Smooth scrolling */
  html {
    scroll-behavior: smooth;
  }

  /* Better focus styles */
  :focus-visible {
    @apply outline-none ring-2 ring-ring ring-offset-2 ring-offset-background;
  }
}

/* Custom utility classes */
@layer utilities {
  .glass {
    @apply bg-white/80 backdrop-blur-lg border border-white/20;
  }

  .glass-dark {
    @apply bg-gray-900/80 backdrop-blur-lg border border-gray-700/20;
  }

  .gradient-brand {
    @apply bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600;
  }

  .gradient-brand-subtle {
    @apply bg-gradient-to-r from-amber-50 to-orange-50;
  }

  .text-gradient-brand {
    @apply bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent;
  }

  .animate-fade-in {
    animation: fadeIn 0.3s ease-out;
  }

  .animate-slide-up {
    animation: slideUp 0.3s ease-out;
  }

  .animate-scale-in {
    animation: scaleIn 0.2s ease-out;
  }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
```

#### 1.2 Update tailwind.config.js

**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/tailwind.config.js`

Add these extensions to the theme:

```javascript
theme: {
  extend: {
    colors: {
      brand: {
        50: 'rgb(var(--brand-50) / <alpha-value>)',
        100: 'rgb(var(--brand-100) / <alpha-value>)',
        200: 'rgb(var(--brand-200) / <alpha-value>)',
        300: 'rgb(var(--brand-300) / <alpha-value>)',
        400: 'rgb(var(--brand-400) / <alpha-value>)',
        500: 'rgb(var(--brand-500) / <alpha-value>)',
        600: 'rgb(var(--brand-600) / <alpha-value>)',
        700: 'rgb(var(--brand-700) / <alpha-value>)',
        800: 'rgb(var(--brand-800) / <alpha-value>)',
        900: 'rgb(var(--brand-900) / <alpha-value>)',
        950: 'rgb(var(--brand-950) / <alpha-value>)',
      },
      success: {
        DEFAULT: 'hsl(var(--success))',
        foreground: 'hsl(var(--success-foreground))',
      },
      warning: {
        DEFAULT: 'hsl(var(--warning))',
        foreground: 'hsl(var(--warning-foreground))',
      },
      info: {
        DEFAULT: 'hsl(var(--info))',
        foreground: 'hsl(var(--info-foreground))',
      },
    },
    animation: {
      'fade-in': 'fadeIn 0.3s ease-out',
      'slide-up': 'slideUp 0.3s ease-out',
      'scale-in': 'scaleIn 0.2s ease-out',
      'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
    },
    boxShadow: {
      'inner-lg': 'inset 0 2px 4px 0 rgb(0 0 0 / 0.1)',
      'glow': '0 0 20px rgb(245 158 11 / 0.3)',
      'glow-lg': '0 0 40px rgb(245 158 11 / 0.4)',
    },
  },
},
```

---

### Phase 2: Base UI Components Enhancement (Priority: HIGH)
**Estimated Time**: 4-6 hours
**Impact**: High - These components are used everywhere

#### 2.1 Enhanced Button Component

**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/components/ui/button.tsx`

```tsx
import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'success' | 'link';
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'icon';
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({
        className = '',
        variant = 'primary',
        size = 'md',
        isLoading = false,
        leftIcon,
        rightIcon,
        children,
        disabled,
        ...props
    }, ref) => {
        const baseStyles = `
            inline-flex items-center justify-center gap-2
            font-medium rounded-lg
            transition-all duration-200 ease-out
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring
            disabled:opacity-50 disabled:pointer-events-none
            active:scale-[0.98]
        `;

        const variants = {
            primary: `
                bg-gradient-to-r from-amber-500 to-amber-600
                text-white
                hover:from-amber-600 hover:to-amber-700
                shadow-md hover:shadow-lg
                border border-amber-600
            `,
            secondary: `
                bg-slate-100 text-slate-900
                hover:bg-slate-200
                border border-slate-200
                dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 dark:border-slate-700
            `,
            outline: `
                border-2 border-amber-500 text-amber-600
                hover:bg-amber-50
                dark:hover:bg-amber-950
            `,
            ghost: `
                text-slate-600
                hover:bg-slate-100 hover:text-slate-900
                dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100
            `,
            destructive: `
                bg-gradient-to-r from-red-500 to-red-600
                text-white
                hover:from-red-600 hover:to-red-700
                shadow-md hover:shadow-lg
                border border-red-600
            `,
            success: `
                bg-gradient-to-r from-emerald-500 to-emerald-600
                text-white
                hover:from-emerald-600 hover:to-emerald-700
                shadow-md hover:shadow-lg
                border border-emerald-600
            `,
            link: `
                text-amber-600 underline-offset-4
                hover:underline hover:text-amber-700
            `,
        };

        const sizes = {
            xs: 'h-7 px-2 text-xs',
            sm: 'h-8 px-3 text-sm',
            md: 'h-10 px-4 text-sm',
            lg: 'h-11 px-6 text-base',
            xl: 'h-12 px-8 text-base',
            icon: 'h-10 w-10',
        };

        return (
            <button
                ref={ref}
                disabled={disabled || isLoading}
                className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
                {...props}
            >
                {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : leftIcon ? (
                    <span className="shrink-0">{leftIcon}</span>
                ) : null}
                {children}
                {rightIcon && !isLoading && (
                    <span className="shrink-0">{rightIcon}</span>
                )}
            </button>
        );
    }
);
Button.displayName = 'Button';
```

#### 2.2 Enhanced Card Component

**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/components/ui/card.tsx`

```tsx
import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'outlined' | 'elevated' | 'glass';
    padding?: 'none' | 'sm' | 'md' | 'lg';
    hover?: boolean;
}

export const Card = ({
    className = '',
    variant = 'default',
    padding = 'md',
    hover = false,
    ...props
}: CardProps) => {
    const variants = {
        default: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm',
        outlined: 'bg-transparent border-2 border-slate-200 dark:border-slate-700',
        elevated: 'bg-white dark:bg-slate-900 shadow-lg border-0',
        glass: 'bg-white/70 dark:bg-slate-900/70 backdrop-blur-lg border border-white/20 dark:border-slate-700/20',
    };

    const paddings = {
        none: '',
        sm: 'p-3',
        md: 'p-5',
        lg: 'p-6',
    };

    const hoverStyles = hover ? 'transition-all duration-300 hover:shadow-xl hover:scale-[1.01] hover:border-amber-200 dark:hover:border-amber-800 cursor-pointer' : '';

    return (
        <div
            className={`rounded-xl ${variants[variant]} ${paddings[padding]} ${hoverStyles} ${className}`}
            {...props}
        />
    );
};

export const CardHeader = ({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`flex flex-col space-y-1.5 pb-4 ${className}`} {...props} />
);

export const CardTitle = ({ className = '', ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3 className={`text-xl font-semibold leading-tight tracking-tight text-slate-900 dark:text-slate-100 ${className}`} {...props} />
);

export const CardDescription = ({ className = '', ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className={`text-sm text-slate-500 dark:text-slate-400 ${className}`} {...props} />
);

export const CardContent = ({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`${className}`} {...props} />
);

export const CardFooter = ({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`flex items-center pt-4 border-t border-slate-100 dark:border-slate-800 ${className}`} {...props} />
);
```

#### 2.3 Enhanced Input Component

**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/components/ui/input.tsx`

```tsx
import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    error?: boolean;
    helperText?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className = '', error, helperText, leftIcon, rightIcon, ...props }, ref) => {
        const baseStyles = `
            flex h-11 w-full rounded-lg
            bg-white dark:bg-slate-900
            px-4 py-2 text-sm
            text-slate-900 dark:text-slate-100
            placeholder:text-slate-400 dark:placeholder:text-slate-500
            transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-offset-0
            disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-slate-50 dark:disabled:bg-slate-800
        `;

        const borderStyles = error
            ? 'border-2 border-red-500 focus:border-red-500 focus:ring-red-500/20'
            : 'border border-slate-200 dark:border-slate-700 focus:border-amber-500 focus:ring-amber-500/20 hover:border-slate-300 dark:hover:border-slate-600';

        const paddingStyles = leftIcon ? 'pl-11' : rightIcon ? 'pr-11' : '';

        return (
            <div className="relative w-full">
                {leftIcon && (
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                        {leftIcon}
                    </div>
                )}
                <input
                    ref={ref}
                    className={`${baseStyles} ${borderStyles} ${paddingStyles} ${className}`}
                    {...props}
                />
                {rightIcon && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                        {rightIcon}
                    </div>
                )}
                {helperText && (
                    <p className={`mt-1.5 text-xs ${error ? 'text-red-500' : 'text-slate-500'}`}>
                        {helperText}
                    </p>
                )}
            </div>
        );
    }
);
Input.displayName = 'Input';
```

#### 2.4 Enhanced Badge Component

**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/components/ui/badge.tsx`

```tsx
import React from 'react';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    dot?: boolean;
}

export const Badge = ({
    className = '',
    variant = 'default',
    size = 'md',
    dot = false,
    children,
    ...props
}: BadgeProps) => {
    const baseStyles = `
        inline-flex items-center gap-1.5
        font-medium rounded-full
        transition-colors
    `;

    const variants = {
        default: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
        secondary: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
        destructive: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
        success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
        warning: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
        info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
        outline: 'border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300',
    };

    const sizes = {
        sm: 'px-2 py-0.5 text-[10px]',
        md: 'px-2.5 py-1 text-xs',
        lg: 'px-3 py-1.5 text-sm',
    };

    const dotColors = {
        default: 'bg-amber-500',
        secondary: 'bg-slate-500',
        destructive: 'bg-red-500',
        success: 'bg-emerald-500',
        warning: 'bg-orange-500',
        info: 'bg-blue-500',
        outline: 'bg-slate-500',
    };

    return (
        <span className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
            {dot && (
                <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]} animate-pulse`} />
            )}
            {children}
        </span>
    );
};
```

#### 2.5 Enhanced Table Components

**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/components/ui/table.tsx`

```tsx
import React from 'react';

export const Table = React.forwardRef<HTMLTableElement, React.HTMLAttributes<HTMLTableElement>>(
    ({ className, ...props }, ref) => (
        <div className="w-full overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table
                ref={ref}
                className={`w-full caption-bottom text-sm ${className}`}
                {...props}
            />
        </div>
    )
);
Table.displayName = "Table";

export const TableHeader = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
    ({ className, ...props }, ref) => (
        <thead
            ref={ref}
            className={`bg-slate-50 dark:bg-slate-800/50 [&_tr]:border-b [&_tr]:border-slate-200 dark:[&_tr]:border-slate-700 ${className}`}
            {...props}
        />
    )
);
TableHeader.displayName = "TableHeader";

export const TableBody = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
    ({ className, ...props }, ref) => (
        <tbody
            ref={ref}
            className={`[&_tr:last-child]:border-0 divide-y divide-slate-100 dark:divide-slate-800 ${className}`}
            {...props}
        />
    )
);
TableBody.displayName = "TableBody";

export const TableFooter = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
    ({ className, ...props }, ref) => (
        <tfoot
            ref={ref}
            className={`bg-slate-50 dark:bg-slate-800/50 font-medium border-t border-slate-200 dark:border-slate-700 ${className}`}
            {...props}
        />
    )
);
TableFooter.displayName = "TableFooter";

export const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
    ({ className, ...props }, ref) => (
        <tr
            ref={ref}
            className={`
                transition-colors
                hover:bg-amber-50/50 dark:hover:bg-amber-900/10
                data-[state=selected]:bg-amber-50 dark:data-[state=selected]:bg-amber-900/20
                ${className}
            `}
            {...props}
        />
    )
);
TableRow.displayName = "TableRow";

export const TableHead = React.forwardRef<HTMLTableCellElement, React.ThHTMLAttributes<HTMLTableCellElement>>(
    ({ className, ...props }, ref) => (
        <th
            ref={ref}
            className={`
                h-12 px-4 text-left align-middle
                font-semibold text-slate-700 dark:text-slate-300
                text-xs uppercase tracking-wider
                [&:has([role=checkbox])]:pr-0
                ${className}
            `}
            {...props}
        />
    )
);
TableHead.displayName = "TableHead";

export const TableCell = React.forwardRef<HTMLTableCellElement, React.TdHTMLAttributes<HTMLTableCellElement>>(
    ({ className, ...props }, ref) => (
        <td
            ref={ref}
            className={`
                px-4 py-3.5 align-middle
                text-slate-600 dark:text-slate-400
                [&:has([role=checkbox])]:pr-0
                ${className}
            `}
            {...props}
        />
    )
);
TableCell.displayName = "TableCell";

export const TableCaption = React.forwardRef<HTMLTableCaptionElement, React.HTMLAttributes<HTMLTableCaptionElement>>(
    ({ className, ...props }, ref) => (
        <caption
            ref={ref}
            className={`mt-4 text-sm text-slate-500 dark:text-slate-400 ${className}`}
            {...props}
        />
    )
);
TableCaption.displayName = "TableCaption";
```

#### 2.6 Enhanced Dialog Component

**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/components/ui/dialog.tsx`

```tsx
import React from 'react';
import { X } from 'lucide-react';

interface DialogProps {
    children: React.ReactNode;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export const Dialog = ({ children, open, onOpenChange }: DialogProps) => {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
                onClick={() => onOpenChange(false)}
            />
            {/* Dialog Container */}
            <div className="fixed z-50 w-full max-w-lg animate-scale-in">
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    {children}
                </div>
            </div>
        </div>
    );
};

export const DialogContent = ({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`p-6 ${className}`} {...props}>
        {children}
    </div>
);

export const DialogHeader = ({ className = '', children, onClose, ...props }: React.HTMLAttributes<HTMLDivElement> & { onClose?: () => void }) => (
    <div className={`flex items-start justify-between p-6 pb-4 border-b border-slate-100 dark:border-slate-800 ${className}`} {...props}>
        <div className="flex-1">{children}</div>
        {onClose && (
            <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
                <X className="h-5 w-5" />
            </button>
        )}
    </div>
);

export const DialogFooter = ({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`flex items-center justify-end gap-3 p-6 pt-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 ${className}`} {...props} />
);

export const DialogTitle = ({ className = '', ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2 className={`text-xl font-semibold text-slate-900 dark:text-slate-100 ${className}`} {...props} />
);

export const DialogDescription = ({ className = '', ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className={`mt-1.5 text-sm text-slate-500 dark:text-slate-400 ${className}`} {...props} />
);

export const DialogTrigger = ({ children, asChild, ...props }: any) => {
    return <div className="cursor-pointer" {...props}>{children}</div>;
};
```

---

### Phase 3: Feature Components Enhancement (Priority: MEDIUM)
**Estimated Time**: 3-4 hours
**Impact**: Medium - Improves specific feature areas

#### 3.1 Enhanced StatCard Component

**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/components/StatCard.tsx`

```tsx
import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    description?: string;
    subtitle?: string;
    trend?: { positive: boolean; value: string };
    onClick?: () => void;
    variant?: 'default' | 'gradient' | 'outline';
    accentColor?: 'amber' | 'blue' | 'green' | 'red' | 'purple';
}

const accentStyles = {
    amber: {
        gradient: 'from-amber-500 to-orange-600',
        light: 'bg-amber-50 dark:bg-amber-900/20',
        text: 'text-amber-600 dark:text-amber-400',
        border: 'border-amber-200 dark:border-amber-800',
    },
    blue: {
        gradient: 'from-blue-500 to-cyan-600',
        light: 'bg-blue-50 dark:bg-blue-900/20',
        text: 'text-blue-600 dark:text-blue-400',
        border: 'border-blue-200 dark:border-blue-800',
    },
    green: {
        gradient: 'from-emerald-500 to-teal-600',
        light: 'bg-emerald-50 dark:bg-emerald-900/20',
        text: 'text-emerald-600 dark:text-emerald-400',
        border: 'border-emerald-200 dark:border-emerald-800',
    },
    red: {
        gradient: 'from-red-500 to-rose-600',
        light: 'bg-red-50 dark:bg-red-900/20',
        text: 'text-red-600 dark:text-red-400',
        border: 'border-red-200 dark:border-red-800',
    },
    purple: {
        gradient: 'from-purple-500 to-violet-600',
        light: 'bg-purple-50 dark:bg-purple-900/20',
        text: 'text-purple-600 dark:text-purple-400',
        border: 'border-purple-200 dark:border-purple-800',
    },
};

const StatCard: React.FC<StatCardProps> = ({
    title,
    value,
    icon,
    description,
    subtitle,
    trend,
    onClick,
    variant = 'default',
    accentColor = 'amber'
}) => {
    const accent = accentStyles[accentColor];

    const baseStyles = `
        relative overflow-hidden
        rounded-xl p-6
        transition-all duration-300
        ${onClick ? 'cursor-pointer hover:scale-[1.02] active:scale-[0.99]' : ''}
    `;

    const variantStyles = {
        default: `bg-white dark:bg-slate-900 border ${accent.border} shadow-sm hover:shadow-lg`,
        gradient: `bg-gradient-to-br ${accent.gradient} text-white shadow-lg hover:shadow-xl`,
        outline: `bg-transparent border-2 ${accent.border}`,
    };

    const isGradient = variant === 'gradient';

    return (
        <div className={`${baseStyles} ${variantStyles[variant]}`} onClick={onClick}>
            {/* Decorative element */}
            {variant === 'default' && (
                <div className={`absolute top-0 right-0 w-32 h-32 ${accent.light} rounded-full -translate-y-1/2 translate-x-1/2 opacity-50`} />
            )}

            <div className="relative z-10">
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <p className={`text-sm font-medium mb-1 ${isGradient ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>
                            {title}
                        </p>
                        <p className={`text-3xl font-bold tracking-tight ${isGradient ? 'text-white' : 'text-slate-900 dark:text-slate-100'}`}>
                            {value}
                        </p>
                        {subtitle && (
                            <p className={`text-sm mt-1 ${isGradient ? 'text-white/70' : 'text-slate-500 dark:text-slate-400'}`}>
                                {subtitle}
                            </p>
                        )}
                        {description && (
                            <p className={`text-sm mt-1 ${isGradient ? 'text-white/70' : 'text-slate-500 dark:text-slate-400'}`}>
                                {description}
                            </p>
                        )}
                        {trend && (
                            <div className={`flex items-center mt-2 text-sm font-medium ${
                                trend.positive
                                    ? isGradient ? 'text-green-200' : 'text-emerald-600 dark:text-emerald-400'
                                    : isGradient ? 'text-red-200' : 'text-red-600 dark:text-red-400'
                            }`}>
                                {trend.positive ? (
                                    <TrendingUp className="h-4 w-4 mr-1" />
                                ) : (
                                    <TrendingDown className="h-4 w-4 mr-1" />
                                )}
                                {trend.value}
                            </div>
                        )}
                    </div>
                    <div className={`p-3 rounded-xl ${
                        isGradient
                            ? 'bg-white/20'
                            : accent.light
                    }`}>
                        <div className={isGradient ? 'text-white' : accent.text}>
                            {icon}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StatCard;
```

#### 3.2 Enhanced PageHeader Component

**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/components/PageHeader.tsx`

```tsx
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
    badge?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    subtitle,
    children,
    actions,
    onBack,
    goBack,
    icon,
    badge
}) => {
    const handleBack = onBack || goBack;
    const actionsContent = children || actions;

    return (
        <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-center gap-4">
                    {handleBack && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleBack}
                            className="shrink-0"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    )}
                    <div className="flex items-center gap-4">
                        {icon && (
                            <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
                                {icon}
                            </div>
                        )}
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-slate-100">
                                    {title}
                                </h1>
                                {badge}
                            </div>
                            {subtitle && (
                                <p className="text-slate-500 dark:text-slate-400 mt-1">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
                {actionsContent && (
                    <div className="flex flex-wrap items-center gap-3">
                        {actionsContent}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PageHeader;
```

---

### Phase 4: Layout Enhancement (Priority: HIGH)
**Estimated Time**: 3-4 hours
**Impact**: High - Affects the entire application feel

#### 4.1 Enhanced Layout Component

**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/components/Layout.tsx`

Key changes needed:
1. Replace `bg-orange-100` with `bg-slate-50 dark:bg-slate-950`
2. Modernize sidebar with subtle gradients
3. Add smooth transitions
4. Improve mobile navigation

```tsx
// Key style changes for Layout.tsx:

// Sidebar container (line ~148-152)
<div className="flex flex-col h-full bg-white dark:bg-slate-900">
    {/* Logo Section */}
    <div className="bg-gradient-to-r from-amber-600 to-orange-600 p-4">
        <div className="flex items-center space-x-3">
            <img src="..." alt="BARQ Delivery Logo" className="h-10" />
        </div>
    </div>

    {/* Navigation */}
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {/* Nav items with improved styling */}
    </nav>

    {/* Footer */}
    <div className="border-t border-slate-200 dark:border-slate-800 p-4">
        {/* User info and theme toggle */}
    </div>
</div>

// Main content area (line ~288)
<main className="flex-1 bg-slate-50 dark:bg-slate-950 overflow-y-auto">
    <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {children}
    </div>
</main>

// Navigation button styling
<Button
    variant={currentPageName === item.path ? "secondary" : "ghost"}
    className={`
        w-full justify-start gap-3 h-11
        ${currentPageName === item.path
            ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 font-medium'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
        }
    `}
>
    <span>{item.icon}</span>
    {item.label}
</Button>
```

---

### Phase 5: Polish and Micro-interactions (Priority: MEDIUM)
**Estimated Time**: 2-3 hours
**Impact**: Medium - Adds delight and professional feel

#### 5.1 Add Loading States

Create a new component:
**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/components/ui/skeleton.tsx`

```tsx
import React from 'react';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'text' | 'circular' | 'rectangular';
    width?: string | number;
    height?: string | number;
}

export const Skeleton = ({
    className = '',
    variant = 'rectangular',
    width,
    height,
    ...props
}: SkeletonProps) => {
    const variants = {
        text: 'h-4 rounded',
        circular: 'rounded-full',
        rectangular: 'rounded-lg',
    };

    const style = {
        width: width ? (typeof width === 'number' ? `${width}px` : width) : undefined,
        height: height ? (typeof height === 'number' ? `${height}px` : height) : undefined,
    };

    return (
        <div
            className={`
                animate-pulse bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800
                bg-[length:200%_100%]
                ${variants[variant]}
                ${className}
            `}
            style={style}
            {...props}
        />
    );
};

// Preset skeleton components
export const SkeletonText = ({ lines = 3, className = '' }: { lines?: number; className?: string }) => (
    <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }).map((_, i) => (
            <Skeleton
                key={i}
                variant="text"
                width={i === lines - 1 ? '60%' : '100%'}
            />
        ))}
    </div>
);

export const SkeletonCard = ({ className = '' }: { className?: string }) => (
    <div className={`p-6 rounded-xl border border-slate-200 dark:border-slate-800 ${className}`}>
        <div className="flex items-start justify-between">
            <div className="flex-1 space-y-3">
                <Skeleton variant="text" width="40%" />
                <Skeleton variant="text" width="60%" height={28} />
                <Skeleton variant="text" width="30%" />
            </div>
            <Skeleton variant="circular" width={48} height={48} />
        </div>
    </div>
);

export const SkeletonTable = ({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) => (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 flex gap-4">
            {Array.from({ length: columns }).map((_, i) => (
                <Skeleton key={i} variant="text" width="100px" />
            ))}
        </div>
        {Array.from({ length: rows }).map((_, rowIndex) => (
            <div key={rowIndex} className="p-4 flex gap-4 border-t border-slate-100 dark:border-slate-800">
                {Array.from({ length: columns }).map((_, colIndex) => (
                    <Skeleton key={colIndex} variant="text" width="100px" />
                ))}
            </div>
        ))}
    </div>
);
```

#### 5.2 Add Toast/Notification Styling

**File**: `/Users/ramiz_new/Desktop/sync fleet management _ BuildAI_files/components/ui/use-toast.tsx`

Enhance the toast component with better animations and styling:

```tsx
// Add these toast variants
const toastVariants = {
    default: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
    success: 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800',
    error: 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800',
    warning: 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800',
    info: 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800',
};
```

---

## Quick Wins (Immediate Impact)

These changes can be made quickly for immediate visual improvement:

### 1. Update Main Background Color
**File**: `Layout.tsx` line 288
```diff
- <main className="bg-orange-100 text-slate-1000 flex-1...">
+ <main className="bg-slate-50 dark:bg-slate-950 flex-1...">
```

### 2. Update Sidebar Colors
**File**: `Layout.tsx` lines 148-153, 166
```diff
- <div className="bg-amber-900 text-slate-1000 p-4 border-b">
+ <div className="bg-gradient-to-r from-amber-600 to-orange-600 p-4">

- <nav className="bg-orange-100 text-zinc-900 px-4 py-4...">
+ <nav className="bg-white dark:bg-slate-900 px-3 py-4...">

- <div className="bg-orange-100 text-gray-1000 p-4 border-t...">
+ <div className="bg-slate-50 dark:bg-slate-800/50 p-4 border-t border-slate-200 dark:border-slate-700...">
```

### 3. Add Focus Rings
**File**: `globals.css`
```css
:focus-visible {
    @apply outline-none ring-2 ring-amber-500 ring-offset-2;
}
```

### 4. Improve Card Shadows
**File**: `card.tsx`
```diff
- <div className="rounded-lg border bg-white text-gray-950 shadow-sm">
+ <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow">
```

### 5. Add Button Transitions
**File**: `button.tsx`
```diff
- const baseStyles = 'inline-flex items-center...';
+ const baseStyles = 'inline-flex items-center... transition-all duration-200 active:scale-[0.98]';
```

---

## Components Needing Most Work

| Component | Priority | Issues | Effort |
|-----------|----------|--------|--------|
| Layout.tsx | CRITICAL | Orange background overwhelming, inconsistent colors | 2h |
| button.tsx | HIGH | Missing loading state, basic hover/active states | 1h |
| card.tsx | HIGH | Hard borders, no variants | 1h |
| dialog.tsx | HIGH | No close button, basic animations | 1.5h |
| input.tsx | MEDIUM | No error states, no icons support | 1h |
| table.tsx | MEDIUM | Basic styling, no zebra striping | 1h |
| select.tsx | HIGH | Non-functional, needs complete rewrite | 2h |
| StatCard.tsx | MEDIUM | Good base, needs variants | 1h |

---

## Design Direction Summary

### Color Palette
- **Primary**: Amber/Gold gradient (`from-amber-500 to-orange-600`)
- **Background**: Light slate (`slate-50`) / Dark slate (`slate-950`)
- **Cards**: White with subtle borders and shadows
- **Text**: Slate scale for consistency
- **Accents**: Emerald (success), Red (error), Blue (info)

### Typography
- **Headings**: Bold, tight tracking
- **Body**: Regular weight, good line height
- **Captions**: Muted colors, smaller size

### Spacing
- **Cards**: `p-6` standard padding
- **Sections**: `space-y-8` between major sections
- **Components**: `gap-4` standard gap

### Shadows
- Use softer, more diffuse shadows
- Add hover shadow transitions
- Consider `shadow-lg` for elevated elements

### Border Radius
- Cards: `rounded-xl` (12px)
- Buttons: `rounded-lg` (8px)
- Badges: `rounded-full`
- Inputs: `rounded-lg` (8px)

### Animations
- Use subtle transitions (200-300ms)
- Scale on active state (0.98)
- Fade in for modals
- Slide for sheets/drawers

---

## Implementation Order

1. **Week 1**: Phase 1 (Design System) + Quick Wins
2. **Week 2**: Phase 2 (Base Components) - Button, Card, Input
3. **Week 3**: Phase 2 continued - Table, Dialog, Badge
4. **Week 4**: Phase 3 (Feature Components) + Phase 4 (Layout)
5. **Week 5**: Phase 5 (Polish) + Testing

---

## Files to Modify (Summary)

### Critical Priority
1. `/app/globals.css` - Design tokens
2. `/tailwind.config.js` - Theme extensions
3. `/components/Layout.tsx` - Main layout fixes
4. `/components/ui/button.tsx` - Complete enhancement
5. `/components/ui/card.tsx` - Complete enhancement

### High Priority
6. `/components/ui/input.tsx` - Add error states, icons
7. `/components/ui/dialog.tsx` - Add animations, close button
8. `/components/ui/table.tsx` - Better styling
9. `/components/ui/badge.tsx` - More variants
10. `/components/StatCard.tsx` - Variant support

### Medium Priority
11. `/components/ui/select.tsx` - Functionality fix
12. `/components/ui/tabs.tsx` - Animated underline
13. `/components/ui/progress.tsx` - Gradient, animation
14. `/components/ui/avatar.tsx` - Status indicators
15. `/components/ui/skeleton.tsx` - Create/enhance
16. `/components/PageHeader.tsx` - Polish

---

## Testing Checklist

After implementing changes:
- [ ] Test all pages in light mode
- [ ] Test all pages in dark mode
- [ ] Test responsive breakpoints (mobile, tablet, desktop)
- [ ] Test all form interactions
- [ ] Test all button states (hover, active, disabled, loading)
- [ ] Test modal/dialog open/close animations
- [ ] Test table sorting/filtering if applicable
- [ ] Verify accessibility (color contrast, focus states)
- [ ] Cross-browser testing (Chrome, Firefox, Safari)

---

## Notes

- Keep Inter font for consistency
- Maintain amber as primary brand color but modernize application
- Ensure dark mode works consistently across all components
- Add smooth transitions everywhere for professional feel
- Consider adding subtle micro-animations for engagement
