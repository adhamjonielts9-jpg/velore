import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksApi } from '@/api/tasks.api';
import { Task, TaskStatus, TaskPriority } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { CheckCircle2, Circle, Clock, AlertTriangle, Calendar, Plus } from 'lucide-react';
import { CreateTaskModal } from './CreateTaskModal';

const PRIORITY_MAP: Record<TaskPriority, { label: string; variant: any; icon: React.ElementType }> = {
  LOW:    { label: 'Past',    variant: 'secondary', icon: Circle },
  MEDIUM: { label: 'O\'rta',  variant: 'info',      icon: Circle },
  HIGH:   { label: 'Yuqori', variant: 'warning',   icon: AlertTriangle },
  URGENT: { label: 'Shoshilinch', variant: 'destructive', icon: AlertTriangle },
};

const STATUS_TABS: { key: TaskStatus | 'ALL'; label: string }[] = [
  { key: 'ALL', label: 'Barchasi' },
  { key: 'TODO', label: 'Kutilmoqda' },
  { key: 'IN_PROGRESS', label: 'Jarayonda' },
  { key: 'COMPLETED', label: 'Bajarilgan' },
];

export function TasksPage() {
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['tasks', { status: statusFilter, page }],
    queryFn: () => tasksApi.getAll({
      status: statusFilter === 'ALL' ? undefined : statusFilter,
      page, limit: 20,
    }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => tasksApi.updateStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
    onError: () => toast({ title: 'Xato', description: 'Holatni o\'zgartirish xatosi', variant: 'destructive' }),
  });

  function nextStatus(current: TaskStatus): TaskStatus {
    if (current === 'TODO') return 'IN_PROGRESS';
    if (current === 'IN_PROGRESS') return 'COMPLETED';
    return 'TODO';
  }

  return (
    <div className="space-y-6">
      {showCreate && <CreateTaskModal onClose={() => setShowCreate(false)} />}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Vazifalar</h1>
          <p className="text-sm text-muted-foreground">Jami: {data?.meta?.total ?? 0} ta</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Yangi Vazifa
        </Button>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_TABS.map((tab) => (
          <Button
            key={tab.key}
            variant={statusFilter === tab.key ? 'default' : 'outline'}
            size="sm"
            onClick={() => { setStatusFilter(tab.key); setPage(1); }}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Tasks list */}
      <div className="space-y-2">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
          ))
        ) : !data?.data?.length ? (
          <Card><CardContent className="p-8 text-center text-muted-foreground">Vazifalar topilmadi</CardContent></Card>
        ) : (
          data.data.map((task: Task) => {
            const prio = PRIORITY_MAP[task.priority];
            const PrioIcon = prio.icon;
            const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED';

            return (
              <Card key={task.id} className={isOverdue ? 'border-red-200 dark:border-red-900' : ''}>
                <CardContent className="py-3 px-4 flex items-center gap-4">
                  <button
                    onClick={() => statusMutation.mutate({ id: task.id, status: nextStatus(task.status) })}
                    className="shrink-0"
                  >
                    {task.status === 'COMPLETED'
                      ? <CheckCircle2 className="h-5 w-5 text-green-500" />
                      : task.status === 'IN_PROGRESS'
                      ? <Clock className="h-5 w-5 text-blue-500" />
                      : <Circle className="h-5 w-5 text-muted-foreground" />
                    }
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${task.status === 'COMPLETED' ? 'line-through text-muted-foreground' : ''}`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className="text-xs text-muted-foreground">{task.assignedTo?.fullName}</span>
                      {task.customer && (
                        <span className="text-xs text-muted-foreground">• {task.customer.fullName}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Badge variant={prio.variant} className="hidden sm:flex items-center gap-1 text-xs">
                      <PrioIcon className="h-3 w-3" />
                      {prio.label}
                    </Badge>
                    {task.dueDate && (
                      <span className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-500' : 'text-muted-foreground'}`}>
                        <Calendar className="h-3 w-3" />
                        {formatDate(task.dueDate)}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{data.meta.total} ta</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Oldingi</Button>
            <Button variant="outline" size="sm" disabled={page >= data.meta.totalPages} onClick={() => setPage((p) => p + 1)}>Keyingi</Button>
          </div>
        </div>
      )}
    </div>
  );
}
