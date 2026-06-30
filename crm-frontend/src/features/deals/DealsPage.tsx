import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { dealsApi } from '@/api/deals.api';
import { Deal, DealStage } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus } from 'lucide-react';
import { CreateDealModal } from './CreateDealModal';

const STAGES: { key: DealStage; label: string; color: string }[] = [
  { key: 'LEAD',        label: "Yangi mijoz",     color: 'border-slate-300' },
  { key: 'QUALIFIED',   label: "Qiziqish bor",    color: 'border-blue-300' },
  { key: 'PROPOSAL',    label: "Taklif yuborildi", color: 'border-violet-300' },
  { key: 'NEGOTIATION', label: "Kelishuv",         color: 'border-amber-300' },
  { key: 'WON',         label: "Yutildi ✓",        color: 'border-green-300' },
  { key: 'LOST',        label: "Yutqazildi ✗",     color: 'border-red-300' },
];

function DealCard({ deal }: { deal: Deal }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: deal.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      className={`bg-card border rounded-lg p-3 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-shadow ${isDragging ? 'opacity-50 ring-2 ring-primary' : ''}`}
    >
      <p className="font-medium text-sm leading-tight">{deal.title}</p>
      {deal.customer && (
        <p className="text-xs text-muted-foreground mt-1">{deal.customer.fullName}</p>
      )}
      <div className="flex items-center justify-between mt-2">
        <span className="text-xs font-semibold text-primary">{formatCurrency(deal.value)}</span>
        {deal.probability > 0 && (
          <Badge variant="outline" className="text-xs">{deal.probability}%</Badge>
        )}
      </div>
      {deal.owner && (
        <div className="flex items-center gap-1 mt-2">
          <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-bold">
            {deal.owner.fullName.charAt(0)}
          </div>
          <span className="text-xs text-muted-foreground">{deal.owner.fullName}</span>
        </div>
      )}
    </div>
  );
}

export function DealsPage() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const { data: pipeline, isLoading } = useQuery({
    queryKey: ['deals', 'pipeline'],
    queryFn: () => dealsApi.getPipeline(),
  });

  const stageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) => dealsApi.updateStage(id, stage),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['deals'] }),
    onError: () => toast({ title: 'Xato', description: 'Bosqichni o\'zgartirib bo\'lmadi', variant: 'destructive' }),
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    // over.id — bosqich kaliti bo'lishi mumkin
    const newStage = over.id as string;
    if (STAGES.some((s) => s.key === newStage)) {
      stageMutation.mutate({ id: active.id as string, stage: newStage });
    }
  }

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Yuklanmoqda...</div>;

  const totalValue = Object.values(pipeline ?? {}).reduce((sum: number, col: any) => sum + (col.totalValue ?? 0), 0);
  const wonValue = pipeline?.WON?.totalValue ?? 0;

  return (
    <div className="space-y-6">
      {showCreate && <CreateDealModal onClose={() => setShowCreate(false)} />}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Savdo jarayoni</h1>
          <p className="text-sm text-muted-foreground">
            Yutilgan: {formatCurrency(wonValue)} / Jami: {formatCurrency(totalValue)}
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Yangi Bitim
        </Button>
      </div>

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage) => {
            const col = pipeline?.[stage.key] ?? { count: 0, totalValue: 0, deals: [] };
            return (
              <div key={stage.key} className="flex-shrink-0 w-72">
                <div className={`rounded-t-lg border-t-4 ${stage.color} bg-muted/40 px-3 py-2 flex items-center justify-between mb-2`}>
                  <span className="text-sm font-semibold">{stage.label}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">{col.count}</Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground px-1 mb-3">
                  {formatCurrency(col.totalValue)}
                </p>
                <SortableContext
                  items={col.deals.map((d: Deal) => d.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div
                    id={stage.key}
                    className="space-y-2 min-h-20 rounded-lg p-1 transition-colors"
                  >
                    {col.deals.map((deal: Deal) => (
                      <DealCard key={deal.id} deal={deal} />
                    ))}
                  </div>
                </SortableContext>
              </div>
            );
          })}
        </div>
      </DndContext>
    </div>
  );
}
