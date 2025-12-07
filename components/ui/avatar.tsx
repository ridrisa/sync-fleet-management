import React, { useState } from 'react';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
type AvatarStatus = 'online' | 'offline' | 'busy' | 'away' | 'idle';

const avatarSizes: Record<AvatarSize, string> = {
    xs: 'h-6 w-6 text-xs',
    sm: 'h-8 w-8 text-sm',
    md: 'h-10 w-10 text-base',
    lg: 'h-12 w-12 text-lg',
    xl: 'h-16 w-16 text-xl',
    '2xl': 'h-20 w-20 text-2xl',
};

const statusDotSizes: Record<AvatarSize, string> = {
    xs: 'h-1.5 w-1.5 border',
    sm: 'h-2 w-2 border-2',
    md: 'h-2.5 w-2.5 border-2',
    lg: 'h-3 w-3 border-2',
    xl: 'h-3.5 w-3.5 border-2',
    '2xl': 'h-4 w-4 border-2',
};

const statusColors: Record<AvatarStatus, string> = {
    online: 'bg-emerald-500',
    offline: 'bg-slate-400',
    busy: 'bg-red-500',
    away: 'bg-yellow-500',
    idle: 'bg-slate-400',
};

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
    size?: AvatarSize;
    status?: AvatarStatus;
    showStatus?: boolean;
    bordered?: boolean;
}

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
    ({
        className = '',
        size = 'md',
        status,
        showStatus = false,
        bordered = false,
        children,
        ...props
    }, ref) => (
        <div
            ref={ref}
            className={`
                relative inline-flex shrink-0
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        >
            <div className={`
                relative flex items-center justify-center
                rounded-full overflow-hidden
                ${avatarSizes[size]}
                ${bordered ? 'ring-2 ring-white dark:ring-slate-900 ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-800' : ''}
            `.replace(/\s+/g, ' ').trim()}>
                {children}
            </div>
            {showStatus && status && (
                <span className={`
                    absolute bottom-0 right-0
                    block rounded-full
                    border-white dark:border-slate-900
                    ${statusDotSizes[size]}
                    ${statusColors[status]}
                `.replace(/\s+/g, ' ').trim()} />
            )}
        </div>
    )
);

Avatar.displayName = 'Avatar';

// Avatar Image
export interface AvatarImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    fallback?: string;
}

export const AvatarImage = React.forwardRef<HTMLImageElement, AvatarImageProps>(
    ({ className = '', src, alt = '', fallback, onError, ...props }, ref) => {
        const [hasError, setHasError] = useState(false);

        if (hasError && fallback) {
            return (
                <img
                    ref={ref}
                    src={fallback}
                    alt={alt}
                    className={`aspect-square h-full w-full object-cover ${className}`}
                    {...props}
                />
            );
        }

        return (
            <img
                ref={ref}
                src={src}
                alt={alt}
                onError={(e) => {
                    setHasError(true);
                    onError?.(e);
                }}
                className={`aspect-square h-full w-full object-cover ${className}`}
                {...props}
            />
        );
    }
);

AvatarImage.displayName = 'AvatarImage';

// Avatar Fallback
export interface AvatarFallbackProps extends React.HTMLAttributes<HTMLDivElement> {
    delayMs?: number;
}

export const AvatarFallback = React.forwardRef<HTMLDivElement, AvatarFallbackProps>(
    ({ className = '', children, ...props }, ref) => (
        <div
            ref={ref}
            className={`
                flex h-full w-full items-center justify-center
                bg-gradient-to-br from-amber-100 to-orange-100
                dark:from-amber-900/30 dark:to-orange-900/30
                text-amber-700 dark:text-amber-400
                font-semibold
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        >
            {children}
        </div>
    )
);

AvatarFallback.displayName = 'AvatarFallback';

// Avatar Group
export interface AvatarGroupProps {
    children: React.ReactNode;
    max?: number;
    size?: AvatarSize;
    className?: string;
}

export const AvatarGroup = ({
    children,
    max = 5,
    size = 'md',
    className = '',
}: AvatarGroupProps) => {
    const childArray = React.Children.toArray(children);
    const visibleChildren = childArray.slice(0, max);
    const remainingCount = childArray.length - max;

    const overlapSizes: Record<AvatarSize, string> = {
        xs: '-space-x-1.5',
        sm: '-space-x-2',
        md: '-space-x-2.5',
        lg: '-space-x-3',
        xl: '-space-x-4',
        '2xl': '-space-x-5',
    };

    return (
        <div className={`flex items-center ${overlapSizes[size]} ${className}`}>
            {visibleChildren.map((child, index) => (
                <div
                    key={index}
                    className="relative ring-2 ring-white dark:ring-slate-900 rounded-full"
                    style={{ zIndex: visibleChildren.length - index }}
                >
                    {child}
                </div>
            ))}
            {remainingCount > 0 && (
                <Avatar size={size} className="ring-2 ring-white dark:ring-slate-900">
                    <AvatarFallback className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        +{remainingCount}
                    </AvatarFallback>
                </Avatar>
            )}
        </div>
    );
};

AvatarGroup.displayName = 'AvatarGroup';

// Named Avatar (auto-generates initials)
export const NamedAvatar = React.forwardRef<HTMLDivElement, AvatarProps & {
    name: string;
    src?: string;
}>(({ name, src, size = 'md', ...props }, ref) => {
    const getInitials = (name: string) => {
        const parts = name.trim().split(/\s+/);
        if (parts.length === 1) {
            return parts[0].charAt(0).toUpperCase();
        }
        return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    };

    return (
        <Avatar ref={ref} size={size} {...props}>
            {src ? (
                <AvatarImage src={src} alt={name} />
            ) : (
                <AvatarFallback>{getInitials(name)}</AvatarFallback>
            )}
        </Avatar>
    );
});

NamedAvatar.displayName = 'NamedAvatar';
