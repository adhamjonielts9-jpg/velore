import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api/users.api';
import { rolesApi } from '@/api/roles.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { X } from 'lucide-react';

const schema = z.object({
  username: z.string().min(3, 'Kamida 3 belgi').regex(/^[a-z0-9_]+$/, 'Faqat kichik harf, raqam, _'),
  password: z.string().min(8, 'Kamida 8 belgi'),
  fullName: z.string().min(2, 'Kamida 2 belgi'),
  department: z.string().optional(),
  roleId: z.string().min(1, 'Rol tanlang'),
});

type FormData = z.infer<typeof schema>;

interface Props {
  onClose: () => void;
}

export function CreateUserModal({ onClose }: Props) {
  const qc = useQueryClient();

  const { data: roles } = useQuery({
    queryKey: ['roles'],
    queryFn: rolesApi.getAll,
  });

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const mutation = useMutation({
    mutationFn: usersApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      toast({ title: 'Muvaffaqiyatli', description: 'Xodim yaratildi' });
      onClose();
    },
    onError: (err: any) => {
      toast({ title: 'Xato', description: err?.response?.data?.error?.message ?? 'Xato yuz berdi', variant: 'destructive' });
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-background border rounded-xl shadow-xl w-full max-w-md p-6 relative animate-fade-in">
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-lg font-bold mb-6">Yangi Xodim</h2>

        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Ism Familiya</label>
            <Input {...register('fullName')} placeholder="Ali Karimov" />
            {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName.message}</p>}
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Username</label>
            <Input {...register('username')} placeholder="ali_karimov" />
            {errors.username && <p className="text-xs text-red-500 mt-1">{errors.username.message}</p>}
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Parol</label>
            <Input {...register('password')} type="password" placeholder="••••••••" />
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Bo'lim</label>
            <Input {...register('department')} placeholder="Sales, Marketing..." />
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Rol</label>
            <select
              {...register('roleId')}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">Rol tanlang...</option>
              {(roles ?? []).filter((r: any) => !r.isSystem).map((role: any) => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
            {errors.roleId && <p className="text-xs text-red-500 mt-1">{errors.roleId.message}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Bekor</Button>
            <Button type="submit" className="flex-1" loading={mutation.isPending}>Yaratish</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
