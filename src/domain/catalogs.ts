import { StationType, StationZone, VisitFrequency } from './model';

export interface Option<T extends string> {
  value: T;
  label: string;
}

export const STATION_TYPES: Option<StationType>[] = [
  { value: 'bait_station', label: 'Cebadero (roedores)' },
  { value: 'snap_trap', label: 'Trampa de golpe' },
  { value: 'live_trap', label: 'Trampa de captura viva' },
  { value: 'glue_board', label: 'Trampa adhesiva' },
  { value: 'light_trap', label: 'Trampa de luz (voladores)' },
  { value: 'pheromone_trap', label: 'Trampa de feromonas' },
  { value: 'other', label: 'Otro' },
];

export const STATION_ZONES: Option<StationZone>[] = [
  { value: 'exterior', label: 'Exterior' },
  { value: 'perimeter', label: 'Perímetro' },
  { value: 'interior', label: 'Interior' },
  { value: 'production', label: 'Producción / cocina' },
  { value: 'storage', label: 'Bodega' },
  { value: 'other', label: 'Otra' },
];

export const VISIT_FREQUENCIES: Option<VisitFrequency>[] = [
  { value: 'weekly', label: 'Semanal' },
  { value: 'biweekly', label: 'Quincenal' },
  { value: 'monthly', label: 'Mensual' },
  { value: 'bimonthly', label: 'Bimestral' },
  { value: 'quarterly', label: 'Trimestral' },
  { value: 'on_demand', label: 'A pedido' },
];

export const labelOf = <T extends string>(options: Option<T>[], value: T | string | undefined) =>
  options.find((o) => o.value === value)?.label ?? '—';

/** E-001, E-002… a partir del contador del local */
export const stationCode = (n: number) => `E-${String(n).padStart(3, '0')}`;
