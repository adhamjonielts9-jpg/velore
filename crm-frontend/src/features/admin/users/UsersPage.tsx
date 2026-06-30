import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api/users.api';
import { User } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { Search, UserX, UserCheck, Trash2, Plus, Pencil } from 'lucide-react';
import { CreateUserModal } from './CreateUserModal';
import { EditUserModal } from './EditUserModal';
import { cn } from '@/lib/utils';

export function UsersPage() {
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['users', { search }],
    queryFn: () => usersApi.getAll({ search: search || undefined, limit: 50 }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'ACTIVE' | 'BLOCKED' }) =>
      usersApi.updateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      toast({ title: 'Yangilandi', description: 'Status o\'zgartirildi' });
    },
    onError: (err: any) =>
      toast({ title: 'Xato', description: err?.response?.data?.error?.message, variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: usersApi.delete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      toast({ title: 'O\'chirildi', description: 'Xodim o\'chirildi' });
    },
    onError: (err: any) =>
      toast({ title: 'Xato', description: err?.response?.data?.error?.message, variant: 'destructive' }),
  });

  return (
    <div className="space-y-5">
      {showCreate && <CreateUserModal onClose={() => setShowCreate(false)} />}
      {editingUser && <EditUserModal user={editingUser} onClose={() => setEditingUser(null)} />}

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Xodimlar</h1>
          <p className="text-sm text-muted-foreground">{data?.meta?.total ?? 0} ta xodim</p>
        </div>
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4 mr-1.5" />
          Yangi Xodim
        </Button>
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Qidirish..."
          className="pl-9 h-9 text-sm"
        />
      </div>

      <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-muted-foreground">Yuklanmoqda...</div>
        ) : !data?.data?.length ? (
          <div className="p-12 text-center">
            <p className="text-sm text-muted-foreground">Xodimlar topilmadi</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-muted/30">
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Xodim</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground hidden md:table-cell">Username</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground hidden lg:table-cell">Bo'lim</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Rol</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Status</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground hidden xl:table-cell">Kirish</th>
                <th className="py-3 px-4 w-24"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {data.data.map((user: User) => (
                <tr key={user.id} className="hover:bg-muted/20 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-semibold shrink-0">
                        {user.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <span className="font-medium">{user.fullName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 hidden md:table-cell">
                    <span className="font-mono text-xs text-muted-foreground">{user.username}</span>
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground hidden lg:table-cell">
                    {user.department ?? '—'}
                  </td>
                  <td className="py-3 px-4">
                    {user.roles?.[0] && (
                      <span className="inline-flex items-center rounded-full bg-primary/8 text-primary px-2.5 py-0.5 text-xs font-medium">
                        {user.roles[0].name}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={cn(
                      'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                      user.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                        : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400',
                    )}>
                      {user.status === 'ACTIVE' ? 'Faol' : 'Bloklangan'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground hidden xl:table-cell">
                    {user.lastLoginAt ? formatDate(user.lastLoginAt) : '—'}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-0.5">
                      <Button
                        variant="ghost" size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        onClick={() => setEditingUser(user)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost" size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        onClick={() => statusMutation.mutate({
                          id: user.id,
                          status: user.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE',
                        })}
                      >
                        {user.status === 'ACTIVE'
                          ? <UserX className="h-3.5 w-3.5 text-amber-500" />
                          : <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
                        }
                      </Button>
                      <Button
                        variant="ghost" size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => deleteMutation.mutate(user.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
