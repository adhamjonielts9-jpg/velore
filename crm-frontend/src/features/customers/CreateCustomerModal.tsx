import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { customersApi } from '@/api/customers.api';
import { usersApi } from '@/api/users.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { X } from 'lucide-react';

const schema = z.object({
  fullName: z.string().min(2, 'Kamida 2 belgi'),
  company: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  status: z.enum(['LEAD', 'ACTIVE', 'INACTIVE', 'ARCHIVED']).default('LEAD'),
  notes: z.string().optional(),
  ownerId: z.string().min(1, 'Egasi tanlang'),
});

type FormData = z.infer<typeof schema>;

export function CreateCustomerModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();

  const { data: users } = useQuery({
    queryKey: ['users', { limit: 100 }],
    queryFn: () => usersApi.getAll({ limit: 100 }),
  });

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'LEAD' },
  });

  const mutation = useMutation({
    mutationFn: customersApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customers'] });
      toast({ title: 'Muvaffaqiyatli', description: 'Mijoz yaratildi' });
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
        <h2 className="text-lg font-bold mb-6">Yangi Mijoz</h2>

        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Ism Familiya *</label>
            <Input {...register('fullName')} placeholder="Alisher Umarov" />
            {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Kompaniya</label>
            <Input {...register('company')} placeholder="Tech LLC" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Telefon</label>
            <Input {...register('phone')} placeholder="+998901234567" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Manzil</label>
            <Input {...register('address')} placeholder="Toshkent, Chilonzor" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Status</label>
            <select {...register('status')} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="LEAD">Lead</option>
              <option value="ACTIVE">Faol</option>
              <option value="INACTIVE">Nofaol</option>
              <option value="ARCHIVED">Arxiv</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Egasi *</label>
            <select {...register('ownerId')} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">Tanlang...</option>
              {(users?.data ?? []).map((u: any) => (
                <option key={u.id} value={u.id}>{u.fullName}</option>
              ))}
            </select>
            {errors.ownerId && <p className="text-xs text-red-500 mt-1">{errors.ownerId.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Izoh</label>
            <textarea {...register('notes')} placeholder="Qo'shimcha ma'lumot..." className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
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
