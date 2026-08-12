export type Priority = 'low' | 'medium' | 'high';

interface PriorityDef {
  id: Priority;
  label: string;
  order: number;
}

export const PRIORITIES: PriorityDef[] = [
  { id: 'high', label: 'Yüksek', order: 0 },
  { id: 'medium', label: 'Orta', order: 1 },
  { id: 'low', label: 'Düşük', order: 2 },
];

export function priorityOrder(priority: Priority): number {
  return PRIORITIES.find((p) => p.id === priority)?.order ?? 1;
}

export function priorityLabel(priority: Priority): string {
  return PRIORITIES.find((p) => p.id === priority)?.label ?? 'Orta';
}
