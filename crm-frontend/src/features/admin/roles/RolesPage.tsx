import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { rolesApi } from '@/api/roles.api';
import { Role } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, Pencil } from 'lucide-react';
import { EditRoleModal } from './EditRoleModal';

export function RolesPage() {
  const [editingRole, setEditingRole] = useState<any>(null);

  const { data: roles, isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: rolesApi.getAll,
  });

  return (
    <div className="space-y-6">
      {editingRole && (
        <EditRoleModal role={editingRole} onClose={() => setEditingRole(null)} />
      )}

      <div>
        <h1 className="text-2xl font-bold">Rollar va Permissionlar</h1>
        <p className="text-sm text-muted-foreground">Har bir rol uchun bo'limlarni sozlang</p>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-muted-foreground">Yuklanmoqda...</div>
      ) : (
        <div className="grid gap-4">
          {(roles ?? []).map((role: Role) => (
            <Card key={role.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-base">{role.name}</CardTitle>
                    {role.isSystem && <Badge variant="info">Tizim</Badge>}
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary">{role.userCount ?? 0} xodim</Badge>
                    {!role.isSystem && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingRole(role)}
                      >
                        <Pencil className="h-4 w-4 mr-1" />
                        Sozlash
                      </Button>
                    )}
                  </div>
                </div>
                {role.description && (
                  <p className="text-sm text-muted-foreground">{role.description}</p>
                )}
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Modul</th>
                        <th className="text-center py-2 px-3 font-medium text-muted-foreground">Ko'rish</th>
                        <th className="text-center py-2 px-3 font-medium text-muted-foreground">Yaratish</th>
                        <th className="text-center py-2 px-3 font-medium text-muted-foreground">Tahrirlash</th>
                        <th className="text-center py-2 px-3 font-medium text-muted-foreground">O'chirish</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(role.permissions ?? []).map((perm) => (
                        <tr key={perm.moduleId} className="border-b hover:bg-muted/30">
                          <td className="py-2 pr-4 font-medium">{perm.moduleName}</td>
                          {(['canView', 'canCreate', 'canEdit', 'canDelete'] as const).map((action) => (
                            <td key={action} className="py-2 px-3 text-center">
                              {perm[action]
                                ? <CheckCircle2 className="h-4 w-4 text-green-500 mx-auto" />
                                : <XCircle className="h-4 w-4 text-muted-foreground/30 mx-auto" />
                              }
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
