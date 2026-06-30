import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api/users.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { X } from 'lucide-react';
import api from '@/api/axios';

const schema = z.object({
  title: z.string().min(2, 'Kamida 2 belgi'),
  description: z.string().optional(),
  dateTime: z.string().min(1, 'Sana va vaqt kiriting'),
  location: z.string().optional(),
  onlineLink: z.string().optional(),
  attendeeIds: z.array(z.string()).min(1, 'Kamida 1 qatnashuvchi'),
});

type FormData = z.infer<typeof schema>;

export function CreateMeetingModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();

  const { data: users } = useQuery({
    queryKey: ['users', { limit: 100 }],
    queryFn: () => usersApi.getAll({ limit: 100 }),
  });

  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { attendeeIds: [] },
  });

  const selectedAttendees = watch('attendeeIds') ?? [];

  function toggleAttendee(id: string) {
    if (selectedAttendees.includes(id)) {
      setValue('attendeeIds', selectedAttendees.filter((a) => a !== id));
    } else {
      setValue('attendeeIds', [...selectedAttendees, id]);
    }
  }

  const mutation = useMutation({
    mutationFn: (data: any) => api.post('/meetings', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['meetings'] });
      toast({ title: 'Muvaffaqiyatli', description: 'Uchrashuv yaratildi' });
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
        <h2 className="text-lg font-bold mb-6">Yangi Uchrashuv</h2>

        <form onSubmit={handleSubmit((data) => mutation.mutate({
          ...data,
          dateTime: new Date(data.dateTime).toISOString(),
        }))} className="space-y-4">

          <div>
            <label className="text-sm font-medium mb-1 block">Sarlavha *</label>
            <Input {...register('title')} placeholder="Haftalik yig'ilish" />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Sana va vaqt *</label>
            <Input {...register('dateTime')} type="datetime-local" />
            {errors.dateTime && <p className="text-xs text-red-500 mt-1">{errors.dateTime.message}</p>}
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Joy</label>
            <Input {...register('location')} placeholder="Ofis, 2-xona" />
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Online havola</label>
            <Input {...register('onlineLink')} placeholder="https://zoom.us/..." />
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Tavsif</label>
            <textarea {...register('description')} placeholder="Uchrashuv maqsadi..." className="flex min-h-16 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Qatnashuvchilar *</label>
            <div className="space-y-2 max-h-40 overflow-y-auto border rounded-lg p-2">
              {(users?.data ?? []).map((u: any) => (
                <label key={u.id} className="flex items-center gap-2 cursor-pointer hover:bg-muted/30 p-1 rounded">
                  <input
                    type="checkbox"
                    checked={selectedAttendees.includes(u.id)}
                    onChange={() => toggleAttendee(u.id)}
                    className="rounded"
                  />
                  <span className="text-sm">{u.fullName}</span>
                  <span className="text-xs text-muted-foreground">— {u.roles?.[0]?.name ?? ''}</span>
                </label>
              ))}
            </div>
            {errors.attendeeIds && <p className="text-xs text-red-500 mt-1">{errors.attendeeIds.message}</p>}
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
