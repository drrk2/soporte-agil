import type { Timestamp } from 'firebase/firestore';

export type Rol = 'solicitante' | 'tecnico' | 'coordinador';
export type Estado = 'Abierta' | 'Asignada' | 'En atencion' | 'Resuelta' | 'Cerrada';
export type Prioridad = 'Alta' | 'Media' | 'Baja';

export const CATEGORIAS = ['Impresora', 'Red', 'Correo', 'Equipo', 'Software', 'Otro'] as const;

export interface Perfil { uid: string; name: string; email: string; role: Rol; active: boolean }

export interface Solicitud {
  id: string;
  numero: number;
  folio: string;
  categoria: string;
  ubicacion: string;
  descripcion: string;
  estado: Estado;
  prioridad?: Prioridad;
  solicitanteId: string;
  solicitanteNombre: string;
  tecnicoId?: string;
  tecnicoNombre?: string;
  solucion?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Evento { id: string; tipo: string; detalle: string; autorId: string; autorNombre: string; ts?: Timestamp }

export const COLOR_ESTADO: Record<Estado, string> = {
  Abierta: '#607D8B', Asignada: '#7B1FA2', 'En atencion': '#E65100', Resuelta: '#2E7D32', Cerrada: '#424242',
};
