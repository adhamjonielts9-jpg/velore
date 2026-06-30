import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api/users.api';
import { rolesApi } from '@/api/roles.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { X } from 'lucide-react';

interface Props {
  user: any;
  onClose: () => void;
}

export function EditUserModal({ user, onClose }: Props) {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'info' | 'password'>('info');

  const { data: roles } = useQuery({
    queryKey: ['roles'],
    queryFn: rolesApi.getAll,
  });

  const { register: regInfo, handleSubmit: handleInfo } = useForm({
    defaultValues: {
      fullName: user.fullName,
      department: user.department ?? '',
      roleId: user.roles?.[0]?.id ?? '',
    },
  });

  const { register: regPass, handleSubmit: handlePass, reset: resetPass } = useForm<{ newPassword: string }>();

  const updateMutation = useMutation({
    mutationFn: (data: any) => usersApi.update(user.id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      toast({ title: 'Saqlandi', description: 'Xodim ma\'lumotlari yangilandi' });
      onClose();
    },
    onError: (err: any) => {
      toast({ title: 'Xato', description: err?.response?.data?.error?.message, variant: 'destructive' });
    },
  });

  const passwordMutation = useMutation({
    mutationFn: (data: { newPassword: string }) => usersApi.changePassword(user.id, data.newPassword),
    onSuccess: () => {
      toast({ title: 'Saqlandi', description: 'Parol o\'zgartirildi' });
      resetPass();
      onClose();
    },
    onError: (err: any) => {
      toast({ title: 'Xato', description: err?.response?.data?.error?.message, variant: 'destructive' });
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-background border rounded-xl shadow-xl w-full max-w-md p-6 relative animate-fade-in">
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-lg font-bold mb-1">{user.fullName}</h2>
        <p className="text-sm text-muted-foreground mb-4">@{user.username}</p>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          <button
            className={`pb-2 px-1 text-sm font-medium border-b-2 transition-colors ${tab === 'info' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
            onClick={() => setTab('info')}
          >
            Ma'lumotlar
          </button>
          <button
            className={`pb-2 px-1 text-sm font-medium border-b-2 transition-colors ${tab === 'password' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
            onClick={() => setTab('password')}
          >
            Parol
          </button>
        </div>

        {tab === 'info' ? (
          <form onSubmit={handleInfo((data) => updateMutation.mutate(data))} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Ism Familiya</label>
              <Input {...regInfo('fullName')} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Bo'lim</label>
              <Input {...regInfo('department')} placeholder="Savdo, Marketing..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Rol</label>
              <select
                {...regInfo('roleId')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Rol tanlang...</option>
                {(roles ?? []).filter((r: any) => !r.isSystem).map((role: any) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Bekor</Button>
              <Button type="submit" className="flex-1" loading={updateMutation.isPending}>Saqlash</Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handlePass((data) => passwordMutation.mutate(data))} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Yangi Parol</label>
              <Input {...regPass('newPassword', { required: true })} type="password" placeholder="Kamida 8 belgi, katta harf, raqam" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Bekor</Button>
              <Button type="submit" className="flex-1" loading={passwordMutation.isPending}>O'zgartirish</Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
