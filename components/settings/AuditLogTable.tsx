"use client";

import React, { useState, useEffect } from 'react';
import { Audit } from '@/entities/Audit';
import { User } from '@/entities/User';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';

const AuditLogTable: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [users, setUsers] = useState<Map<string, any>>(new Map());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [logData, userData] = await Promise.all([
          Audit.list("timestamp:desc"),
          User.list()
        ]);

        const userMap = new Map(userData.map((u: any) => [u.id, u]));
        setUsers(userMap);
        setLogs(logData);
      } catch (error) {
        console.error("Failed to fetch audit logs:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const getSeverityVariant = (severity: string): "destructive" | "secondary" | "outline" => {
    switch (severity?.toLowerCase()) {
      case 'critical': return 'destructive';
      case 'high': return 'secondary';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[...Array(10)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Timestamp</TableHead>
          <TableHead>User</TableHead>
          <TableHead>Action</TableHead>
          <TableHead>Entity</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Severity</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {logs.map(log => {
          const user = users.get(log.userId);
          return (
            <TableRow key={log.id}>
              <TableCell>{format(new Date(log.timestamp), 'PPpp')}</TableCell>
              <TableCell>{user ? `${user.firstName} ${user.lastName}` : 'System'}</TableCell>
              <TableCell><Badge variant="secondary">{log.action}</Badge></TableCell>
              <TableCell>{log.entityType}</TableCell>
              <TableCell>{log.description}</TableCell>
              <TableCell><Badge variant={getSeverityVariant(log.severity)}>{log.severity}</Badge></TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};

export default AuditLogTable;
