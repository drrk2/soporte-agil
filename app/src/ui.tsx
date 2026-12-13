import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { COLOR_ESTADO, type Estado } from './types';

export const AZUL = '#1A4DB3';

export function Boton({ titulo, onPress, tipo = 'primario', deshabilitado, cargando }: {
  titulo: string; onPress: () => void; tipo?: 'primario' | 'secundario' | 'peligro'; deshabilitado?: boolean; cargando?: boolean;
}) {
  const off = deshabilitado || cargando;
  const fondo = tipo === 'primario' ? AZUL : tipo === 'peligro' ? '#B3261E' : '#fff';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={titulo}
      onPress={onPress}
      disabled={off}
      style={[s.boton, { backgroundColor: fondo, borderColor: tipo === 'secundario' ? AZUL : fondo, opacity: off ? 0.5 : 1 }]}
    >
      {cargando ? <ActivityIndicator color="#fff" /> : (
        <Text style={[s.botonTxt, { color: tipo === 'secundario' ? AZUL : '#fff' }]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

export function Campo(props: TextInputProps & { etiqueta: string; ayuda?: string }) {
  const { etiqueta, ayuda, style, ...rest } = props;
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.etiqueta}>{etiqueta}</Text>
      <TextInput accessibilityLabel={etiqueta} placeholderTextColor="#8a8f98" style={[s.input, style]} {...rest} />
      {ayuda ? <Text style={s.ayuda}>{ayuda}</Text> : null}
    </View>
  );
}

export function Chip({ texto, activo, onPress }: { texto: string; activo: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: activo }}
      style={[s.chip, activo && { backgroundColor: AZUL, borderColor: AZUL }]}>
      <Text style={{ color: activo ? '#fff' : '#333', fontSize: 14 }}>{texto}</Text>
    </Pressable>
  );
}

export function EtiquetaEstado({ estado }: { estado: Estado }) {
  return (
    <View style={[s.estado, { backgroundColor: COLOR_ESTADO[estado] }]}>
      <Text style={s.estadoTxt}>{estado === 'En atencion' ? 'En atención' : estado}</Text>
    </View>
  );
}

export function Pantalla({ children, scroll }: { children: React.ReactNode; scroll?: boolean }) {
  return <View style={s.pantalla}>{children}</View>;
}

export function Vacio({ texto }: { texto: string }) {
  return <Text style={s.vacio}>{texto}</Text>;
}

export function Aviso({ texto, tipo = 'error' }: { texto: string; tipo?: 'error' | 'info' }) {
  return (
    <View style={[s.aviso, { backgroundColor: tipo === 'error' ? '#FDECEA' : '#E8F0FE' }]}>
      <Text style={{ color: tipo === 'error' ? '#8C1D18' : '#0B3D91', fontSize: 14 }}>{texto}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#F5F7FA', padding: 16 },
  boton: { minHeight: 48, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginBottom: 10 },
  botonTxt: { fontSize: 16, fontWeight: '600' },
  etiqueta: { fontSize: 14, fontWeight: '600', color: '#222', marginBottom: 6 },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#B8C0CC', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, backgroundColor: '#fff', color: '#111' },
  ayuda: { fontSize: 12, color: '#5a6270', marginTop: 4 },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: '#B8C0CC', backgroundColor: '#fff', justifyContent: 'center', marginRight: 8, marginBottom: 8 },
  estado: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  estadoTxt: { color: '#fff', fontSize: 12, fontWeight: '700' },
  vacio: { textAlign: 'center', color: '#5a6270', marginTop: 40, fontSize: 15 },
  aviso: { padding: 12, borderRadius: 10, marginBottom: 12 },
  tarjeta: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#E1E5EB' },
  titulo: { fontSize: 22, fontWeight: '700', color: '#111', marginBottom: 12 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  seccion: { fontSize: 16, fontWeight: '700', marginTop: 14, marginBottom: 8, color: '#111' },
});
