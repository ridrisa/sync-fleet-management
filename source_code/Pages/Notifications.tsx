import React, { useState, useEffect } from 'react';
import { Notification } from '@/entities/Notification';
import { User } from '@/entities/User';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Bell, CheckCircle, AlertTriangle, Info, Clock, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format, formatDistanceToNow } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from '@/components/ui/use-toast';

const Notifications: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const { toast } = useToast();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            const notificationData = await Notification.filter({ recipientId: user.id }, "createdAt:desc");

            setCurrentUser(user);
            setNotifications(notificationData);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const markAsRead = async (notificationId: string) => {
        try {
            await Notification.update(notificationId, {
                isRead: true,
                readDate: new Date().toISOString()
            });
            setNotifications(prev => prev.map(n =>
                n.id === notificationId ? { ...n, isRead: true, readDate: new Date().toISOString() } : n
            ));
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    };

    const deleteNotification = async (notificationId: string) => {
        try {
            await Notification.delete(notificationId);
            setNotifications(prev => prev.filter(n => n.id !== notificationId));
            toast({ title: 'Success', description: 'Notification deleted.' });
        } catch (error) {
            console.error('Failed to delete notification:', error);
            toast({ title: 'Error', description: 'Failed to delete notification.', variant: 'destructive' });
        }
    };

    const markAllAsRead = async () => {
        try {
            const unreadNotifications = notifications.filter(n => !n.isRead);
            await Promise.all(
                unreadNotifications.map(n =>
                    Notification.update(n.id, { isRead: true, readDate: new Date().toISOString() })
                )
            );
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true, readDate: new Date().toISOString() })));
            toast({ title: 'Success', description: 'All notifications marked as read.' });
        } catch (error) {
            console.error('Failed to mark all as read:', error);
            toast({ title: 'Error', description: 'Failed to mark all as read.', variant: 'destructive' });
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'Success': return <CheckCircle className="h-4 w-4 text-green-500" />;
            case 'Warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
            case 'Error': return <AlertTriangle className="h-4 w-4 text-red-500" />;
            case 'Reminder': return <Clock className="h-4 w-4 text-blue-500" />;
            case 'Approval Required': return <AlertTriangle className="h-4 w-4 text-orange-500" />;
            case 'Task Assigned': return <Bell className="h-4 w-4 text-purple-500" />;
            default: return <Info className="h-4 w-4 text-blue-500" />;
        }
    };

    const getPriorityVariant = (priority: string) => {
        switch (priority) {
            case 'Critical': return 'destructive';
            case 'High': return 'warning';
            case 'Medium': return 'secondary';
            case 'Low': return 'outline';
            default: return 'outline';
        }
    };

    const renderNotificationList = (filteredNotifications: any[]) => {
        if (isLoading) {
            return (
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                        <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
                    ))}
                </div>
            );
        }

        if (filteredNotifications.length === 0) {
            return <p className="text-center text-muted-foreground py-8">No notifications found.</p>;
        }

        return (
            <div className="space-y-3">
                {filteredNotifications.map(notification => (
                    <Card
                        key={notification.id}
                        className={`cursor-pointer transition-all duration-200 ${!notification.isRead ? 'border-blue-200 bg-blue-50/30' : 'hover:bg-muted/50'
                            }`}
                        onClick={() => !notification.isRead && markAsRead(notification.id)}
                    >
                        <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                                <div className="pt-1">{getTypeIcon(notification.type)}</div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className={`font-medium truncate ${!notification.isRead ? 'font-semibold' : ''}`}>
                                            {notification.title}
                                        </h3>
                                        <div className="flex items-center gap-2 ml-2">
                                            <Badge variant={getPriorityVariant(notification.priority)} className="text-xs">
                                                {notification.priority}
                                            </Badge>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deleteNotification(notification.id);
                                                }}
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                                        <span>{formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}</span>
                                        {!notification.isRead && (
                                            <Badge variant="secondary" className="text-xs">New</Badge>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div>
            <PageHeader
                title="Notifications"
                subtitle={`You have ${unreadCount} unread notifications.`}
            >
                {unreadCount > 0 && (
                    <Button onClick={markAllAsRead} variant="outline">
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Mark All Read
                    </Button>
                )}
            </PageHeader>

            <Tabs defaultValue="all" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="all">All ({notifications.length})</TabsTrigger>
                    <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
                    <TabsTrigger value="important">Important</TabsTrigger>
                    <TabsTrigger value="system">System</TabsTrigger>
                </TabsList>
                <TabsContent value="all" className="mt-4">
                    {renderNotificationList(notifications)}
                </TabsContent>
                <TabsContent value="unread" className="mt-4">
                    {renderNotificationList(notifications.filter(n => !n.isRead))}
                </TabsContent>
                <TabsContent value="important" className="mt-4">
                    {renderNotificationList(notifications.filter(n => n.priority === 'High' || n.priority === 'Critical'))}
                </TabsContent>
                <TabsContent value="system" className="mt-4">
                    {renderNotificationList(notifications.filter(n => n.type === 'System Alert'))}
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default Notifications;