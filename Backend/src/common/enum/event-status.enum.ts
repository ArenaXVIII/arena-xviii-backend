export enum EventStatus {
  PLANNING = 'planning',
  PLANNED = 'planned',
  PUBLISHED = 'published',
  IN_ORGANIZATION = 'in_organization',
  RESCHEDULED = 'rescheduled',
  CANCELLED = 'cancelled',
  HELD = 'held',
  CLOSED = 'closed',
}

// Estados visiveis na consulta publica (UC26 listar, UC27 buscar).
// Decisao de 2026-12-01: eventos com vendas abertas (in_organization) continuam publicos.
export const PUBLIC_EVENT_STATUSES: readonly EventStatus[] = [
  EventStatus.PUBLISHED,
  EventStatus.IN_ORGANIZATION,
];
