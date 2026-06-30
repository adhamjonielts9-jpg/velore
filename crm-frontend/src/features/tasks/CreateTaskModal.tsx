import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tasksApi } from '@/api/tasks.api';
import { usersApi } from '@/api/users.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { X } from 'lucide-react';

const schema = z.object({
  title: z.string().min(2, 'Kamida 2 belgi'),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']).default('TODO'),
  assignedToId: z.string().min(1, 'Xodim tanlang'),
});

type FormData = z.infer<typeof schema>;

export function CreateTaskModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();

  const { data: users } = useQuery({
    queryKey: ['users', { limit: 100 }],
    queryFn: () => usersApi.getAll({ limit: 100 }),
  });

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { priority: 'MEDIUM', status: 'TODO' },
  });

  const mutation = useMutation({
    mutationFn: tasksApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      toast({ title: 'Muvaffaqiyatli', description: 'Vazifa yaratildi' });
      onClose();
    },
    onError: (err: any) => {
      toast({ title: 'Xato', description: err?.response?.data?.error?.message ?? 'Xato', variant: 'destructive' });
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-background border rounded-xl shadow-xl w-full max-w-md p-6 relative animate-fade-in max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
          <X className="h-5 w-5" />
        </button>
        <h2 className="text-lg font-bold mb-6">Yangi Vazifa</h2>

        <form onSubmit={handleSubmit((data) => mutation.mutate({
          ...data,
          dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined,
        }))} className="space-y-4">

          <div>
            <label className="text-sm font-medium mb-1 block">Vazifa nomi *</label>
            <Input {...register('title')} placeholder="Mijoz bilan qo'ng'iroq" />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Tavsif</label>
            <textarea {...register('description')} placeholder="Qo'shimcha ma'lumot..." className="flex min-h-16 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">Muddat</label>
              <Input {...register('dueDate')} type="datetime-local" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Muhimlik darajasi</label>
              <select {...register('priority')} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="LOW">Past</option>
                <option value="MEDIUM">O'rta</option>
                <option value="HIGH">Yuqori</option>
                <option value="URGENT">Shoshilinch</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Holat</label>
            <select {...register('status')} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="TODO">Kutilmoqda</option>
              <option value="IN_PROGRESS">Jarayonda</option>
              <option value="COMPLETED">Bajarilgan</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Mas'ul xodim *</label>
            <select {...register('assignedToId')} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">Tanlang...</option>
              {(users?.data ?? []).map((u: any) => (
                <option key={u.id} value={u.id}>{u.fullName}</option>
              ))}
            </select>
            {errors.assignedToId && <p className="text-xs text-red-500 mt-1">{errors.assignedToId.message}</p>}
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
