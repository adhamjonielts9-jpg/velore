import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { rolesApi } from '@/api/roles.api';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { X, CheckCircle2, XCircle } from 'lucide-react';

interface Props {
  role: any;
  onClose: () => void;
}

export function EditRoleModal({ role, onClose }: Props) {
  const qc = useQueryClient();

  // Barcha modullar
  const { data: modules } = useQuery({
    queryKey: ['modules'],
    queryFn: () => import('@/api/modules.api').then((m) => m.modulesApi.getAll()),
  });

  // Joriy permissionlarni state ga olish
  const [perms, setPerms] = useState<Record<string, {
    canView: boolean; canCreate: boolean; canEdit: boolean; canDelete: boolean;
  }>>(() => {
    const map: Record<string, any> = {};
    for (const p of role.permissions ?? []) {
      map[p.moduleId] = {
        canView: p.canView,
        canCreate: p.canCreate,
        canEdit: p.canEdit,
        canDelete: p.canDelete,
      };
    }
    return map;
  });

  const mutation = useMutation({
    mutationFn: () => rolesApi.updatePermissions(role.id, Object.entries(perms).map(([moduleId, p]) => ({
      moduleId,
      ...p,
    }))),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['roles'] });
      toast({ title: 'Saqlandi', description: 'Ruxsatlar yangilandi' });
      onClose();
    },
    onError: (err: any) => {
      toast({ title: 'Xato', description: err?.response?.data?.error?.message, variant: 'destructive' });
    },
  });

  function toggle(moduleId: string, field: 'canView' | 'canCreate' | 'canEdit' | 'canDelete') {
    setPerms((prev) => ({
      ...prev,
      [moduleId]: {
        canView: false,
        canCreate: false,
        canEdit: false,
        canDelete: false,
        ...prev[moduleId],
        [field]: !prev[moduleId]?.[field],
      },
    }));
  }

  const activeModules = (modules ?? []).filter((m: any) => m.isActive && m.key !== 'admin');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-background border rounded-xl shadow-xl w-full max-w-2xl p-6 relative animate-fade-in max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-lg font-bold mb-1">{role.name} — Ruxsatlar</h2>
        <p className="text-sm text-muted-foreground mb-6">Har bir modul uchun ruxsatlarni belgilang</p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 pr-4 font-medium">Modul</th>
                <th className="text-center py-2 px-3 font-medium">Ko'rish</th>
                <th className="text-center py-2 px-3 font-medium">Yaratish</th>
                <th className="text-center py-2 px-3 font-medium">Tahrirlash</th>
                <th className="text-center py-2 px-3 font-medium">O'chirish</th>
              </tr>
            </thead>
            <tbody>
              {activeModules.map((module: any) => (
                <tr key={module.id} className="border-b hover:bg-muted/30">
                  <td className="py-3 pr-4 font-medium">{module.name}</td>
                  {(['canView', 'canCreate', 'canEdit', 'canDelete'] as const).map((field) => (
                    <td key={field} className="py-3 px-3 text-center">
                      <button onClick={() => toggle(module.id, field)}>
                        {perms[module.id]?.[field]
                          ? <CheckCircle2 className="h-5 w-5 text-green-500 mx-auto" />
                          : <XCircle className="h-5 w-5 text-muted-foreground/30 mx-auto" />
                        }
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="outline" className="flex-1" onClick={onClose}>Bekor</Button>
          <Button className="flex-1" loading={mutation.isPending} onClick={() => mutation.mutate()}>
            Saqlash
          </Button>
        </div>
      </div>
    </div>
  );
}
