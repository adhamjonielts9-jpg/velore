import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/api/axios';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/utils';
import { Search, Monitor } from 'lucide-react';

export function ActivityLogPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['activity-logs', { search, page }],
    queryFn: () => api.get('/activity-logs', {
      params: { search: search || undefined, page, limit: 50 }
    }).then((r) => r.data),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Faoliyat Tarixi</h1>
        <p className="text-sm text-muted-foreground">Jami: {data?.meta?.total ?? 0} ta yozuv</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Amal yoki tavsif..." className="pl-10" />
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Yuklanmoqda...</div>
          ) : !data?.data?.length ? (
            <div className="p-8 text-center text-muted-foreground">Yozuvlar topilmadi</div>
          ) : (
            <div className="divide-y">
              {data.data.map((log: any) => (
                <div key={log.id} className="py-3 px-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{log.user?.fullName ?? 'Tizim'}</span>
                        <Badge variant="secondary" className="text-xs font-mono">{log.action}</Badge>
                        {log.entityType && (
                          <Badge variant="outline" className="text-xs">{log.entityType}</Badge>
                        )}
                      </div>
                      {log.description && (
                        <p className="text-sm text-muted-foreground mt-0.5 truncate">{log.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="text-xs text-muted-foreground">{formatDateTime(log.createdAt)}</span>
                        {log.ipAddress && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Monitor className="h-3 w-3" />
                            {log.ipAddress}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {data && data.meta?.totalPages > 1 && (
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
