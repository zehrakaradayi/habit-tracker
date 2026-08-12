export interface CategoryDef {
  id: string;
  label: string;
  color: string;
}

export const CATEGORIES: CategoryDef[] = [
  { id: 'saglik', label: 'Sağlık', color: '#2E7D32' },
  { id: 'is', label: 'İş', color: '#1565C0' },
  { id: 'egitim', label: 'Eğitim', color: '#6A1B9A' },
  { id: 'kisisel', label: 'Kişisel', color: '#EF6C00' },
  { id: 'diger', label: 'Diğer', color: '#546E7A' },
];

export function getCategory(id: string | null | undefined): CategoryDef | null {
  if (!id) return null;
  return CATEGORIES.find((c) => c.id === id) ?? null;
}
