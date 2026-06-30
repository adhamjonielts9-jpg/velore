import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dealsApi } from '@/api/deals.api';
import { customersApi } from '@/api/customers.api';
import { usersApi } from '@/api/users.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { X } from 'lucide-react';

const schema = z.object({
  title: z.string().min(2, 'Kamida 2 belgi'),
  value: z.coerce.number().min(0).default(0),
  currency: z.string().default('UZS'),
  stage: z.enum(['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']).default('LEAD'),
  probability: z.coerce.number().min(0).max(100).default(0),
  customerId: z.string().min(1, 'Mijoz tanlang'),
  ownerId: z.string().min(1, 'Egasi tanlang'),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export function CreateDealModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();

  const { data: customers } = useQuery({
    queryKey: ['customers', { limit: 100 }],
    queryFn: () => customersApi.getAll({ limit: 100 }),
  });

  const { data: users } = useQuery({
    queryKey: ['users', { limit: 100 }],
    queryFn: () => usersApi.getAll({ limit: 100 }),
  });

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { stage: 'LEAD', currency: 'UZS', probability: 0 },
  });

  const mutation = useMutation({
    mutationFn: dealsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['deals'] });
      toast({ title: 'Muvaffaqiyatli', description: 'Bitim yaratildi' });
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
        <h2 className="text-lg font-bold mb-6">Yangi Bitim</h2>

        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Bitim nomi *</label>
            <Input {...register('title')} placeholder="Enterprise shartnoma" />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">Miqdor</label>
              <Input {...register('value')} type="number" placeholder="0" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Valyuta</label>
              <select {...register('currency')} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="UZS">UZS</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">Bosqich</label>
              <select {...register('stage')} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="LEAD">Lead</option>
                <option value="QUALIFIED">Qualified</option>
                <option value="PROPOSAL">Proposal</option>
                <option value="NEGOTIATION">Negotiation</option>
                <option value="WON">Won ✓</option>
                <option value="LOST">Lost ✗</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Ehtimollik %</label>
              <Input {...register('probability')} type="number" min="0" max="100" placeholder="50" />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Mijoz *</label>
            <select {...register('customerId')} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">Tanlang...</option>
              {(customers?.data ?? []).map((c: any) => (
                <option key={c.id} value={c.id}>{c.fullName} {c.company ? `— ${c.company}` : ''}</option>
              ))}
            </select>
            {errors.customerId && <p className="text-xs text-red-500 mt-1">{errors.customerId.message}</p>}
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Mas'ul xodim *</label>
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
            <textarea {...register('notes')} placeholder="Qo'shimcha ma'lumot..." className="flex min-h-16 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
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
