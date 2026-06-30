import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { customersApi } from '@/api/customers.api';
import { Customer } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { Plus, Search, Trash2, Pencil, Phone, Building2 } from 'lucide-react';
import { CreateCustomerModal } from './CreateCustomerModal';
import { cn } from '@/lib/utils';

const STATUS_STYLE: Record<string, string> = {
  LEAD:     'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  ACTIVE:   'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400',
  INACTIVE: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400',
  ARCHIVED: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
};

const STATUS_LABEL: Record<string, string> = {
  LEAD: 'Lead', ACTIVE: 'Faol', INACTIVE: 'Nofaol', ARCHIVED: 'Arxiv',
};

export function CustomersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['customers', { search, page }],
    queryFn: () => customersApi.getAll({ search: search || undefined, page, limit: 20 }),
  });

  const deleteMutation = useMutation({
    mutationFn: customersApi.delete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customers'] });
      toast({ title: 'O\'chirildi', description: 'Mijoz o\'chirildi' });
    },
    onError: (err: any) => {
      toast({ title: 'Xato', description: err?.response?.data?.error?.message, variant: 'destructive' });
    },
  });

  return (
    <div className="space-y-5">
      {showCreate && <CreateCustomerModal onClose={() => setShowCreate(false)} />}

      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Mijozlar</h1>
          <p className="text-sm text-muted-foreground">{data?.meta?.total ?? 0} ta mijoz</p>
        </div>
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4 mr-1.5" />
          Yangi Mijoz
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Qidirish..."
          className="pl-9 h-9 text-sm"
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-muted-foreground">Yuklanmoqda...</div>
        ) : !data?.data?.length ? (
          <div className="p-12 text-center">
            <p className="text-sm text-muted-foreground">Mijozlar topilmadi</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-muted/30">
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Mijoz</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground hidden md:table-cell">Kompaniya</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground hidden lg:table-cell">Telefon</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Status</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground hidden lg:table-cell">Egasi</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground hidden xl:table-cell">Sana</th>
                <th className="py-3 px-4 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {data.data.map((customer: Customer) => (
                <tr key={customer.id} className="hover:bg-muted/20 transition-colors">
                  <td className="py-3 px-4">
                    <Link
                      to={`/customers/${customer.id}`}
                      className="font-medium hover:text-primary transition-colors"
                    >
                      {customer.fullName}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">
                    {customer.company && (
                      <span className="flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 shrink-0" />
                        {customer.company}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground hidden lg:table-cell">
                    {customer.phone && (
                      <span className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                        {customer.phone}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', STATUS_STYLE[customer.status])}>
                      {STATUS_LABEL[customer.status]}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground hidden lg:table-cell">
                    {customer.owner?.fullName}
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground hidden xl:table-cell">
                    {formatDate(customer.createdAt)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                        <Link to={`/customers/${customer.id}`}>
                          <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => deleteMutation.mutate(customer.id)}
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

      {/* Pagination */}
      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {(page - 1) * 20 + 1}–{Math.min(page * 20, data.meta.total)} / {data.meta.total}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="h-8 text-xs" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Oldingi</Button>
            <Button variant="outline" size="sm" className="h-8 text-xs" disabled={page >= data.meta.totalPages} onClick={() => setPage((p) => p + 1)}>Keyingi</Button>
          </div>
        </div>
      )}
    </div>
  );
}
