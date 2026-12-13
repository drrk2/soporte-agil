import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mensajeError, useAuth } from '../services/auth';
import { crearSolicitud, escucharSolicitudes } from '../services/requests';
import type { Estado, Solicitud } from '../types';
import { Aviso, Boton, Chip, EtiquetaEstado, Pantalla, Vacio, s } from '../ui';

export const claveBorrador = (uid: string) => `borrador:${uid}`;
const FILTROS: { texto: string; valor: Estado | null }[] = [
  { texto: 'Todas', valor: null }, { texto: 'Abierta', valor: 'Abierta' }, { texto: 'Asignada', valor: 'Asignada' },
  { texto: 'En atención', valor: 'En atencion' }, { texto: 'Resuelta', valor: 'Resuelta' }, { texto: 'Cerrada', valor: 'Cerrada' },
];

export default function ListaScreen({ route }: { route?: { params?: { estado?: Estado } } }) {
  const { perfil } = useAuth();
  const nav = useNavigation<any>();
  const [lista, setLista] = useState<Solicitud[]>([]);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<Estado | null>(route?.params?.estado ?? null);
  const [error, setError] = useState('');
  const [borrador, setBorrador] = useState<{ opId: string; categoria: string; ubicacion: string; descripcion: string } | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!perfil) return;
    return escucharSolicitudes(perfil, setLista, (e) => setError(mensajeError(e)));
  }, [perfil]);

  useEffect(() => { if (route?.params?.estado) setFiltro(route.params.estado); }, [route?.params?.estado]);

  // Borrador local (RF08): se muestra como "Pendiente de envio" hasta confirmar en el servidor.
  useFocusEffect(useCallback(() => {
    if (!perfil || perfil.role !== 'solicitante') return;
    AsyncStorage.getItem(claveBorrador(perfil.uid)).then((v) => setBorrador(v ? JSON.parse(v) : null));
  }, [perfil]));

  const reintentar = async () => {
    if (!perfil || !borrador) return;
    setEnviando(true); setError('');
    try {
      const folio = await crearSolicitud(borrador.opId, perfil, borrador);
      await AsyncStorage.removeItem(claveBorrador(perfil.uid));
      setBorrador(null);
      nav.navigate('Recibido', { folio });
    } catch (e) { setError(mensajeError(e)); } finally { setEnviando(false); }
  };

  const visibles = useMemo(() => lista.filter((x) =>
    (!filtro || x.estado === filtro) && (!busca.trim() || x.folio.toLowerCase().includes(busca.trim().toLowerCase()))), [lista, filtro, busca]);

  return (
    <Pantalla>
      {error ? <Aviso texto={error} /> : null}
      <TextInput accessibilityLabel="Buscar por folio" placeholder="Buscar por folio (SA-0001)" value={busca} onChangeText={setBusca}
        style={[s.tarjeta, { minHeight: 48, fontSize: 16, marginBottom: 8 }]} autoCapitalize="characters" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {FILTROS.map((f) => <Chip key={f.texto} texto={f.texto} activo={filtro === f.valor} onPress={() => setFiltro(f.valor)} />)}
      </View>
      {borrador ? (
        <View style={[s.tarjeta, { borderColor: '#795548' }]}>
          <View style={s.fila}>
            <Text style={{ fontWeight: '700' }}>{borrador.categoria}: borrador local</Text>
            <View style={[s.estado, { backgroundColor: '#795548' }]}><Text style={s.estadoTxt}>Pendiente de envío</Text></View>
          </View>
          <Text style={{ marginVertical: 6 }} numberOfLines={2}>{borrador.descripcion}</Text>
          <Text style={s.ayuda}>Aún no tiene folio: se asigna cuando el servidor confirma la recepción.</Text>
          <View style={{ marginTop: 8 }}>
            <Boton titulo="Reintentar envío" onPress={reintentar} cargando={enviando} />
            <Boton titulo="Editar" tipo="secundario" onPress={() => nav.navigate('Nuevo')} />
          </View>
        </View>
      ) : null}
      <FlatList
        data={visibles}
        keyExtractor={(x) => x.id}
        ListEmptyComponent={<View>
          <Vacio texto={perfil?.role === 'solicitante' ? 'Aún no tienes solicitudes. Crea tu primer reporte.' : 'No hay solicitudes para mostrar.'} />
          {perfil?.role === 'solicitante' ? <Boton titulo="Nuevo reporte" onPress={() => nav.navigate('Nuevo')} /> : null}
        </View>}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" accessibilityLabel={`Solicitud ${item.folio}`} style={s.tarjeta}
            onPress={() => nav.navigate('Detalle', { id: item.id })}>
            <View style={s.fila}><Text style={{ fontWeight: '700', color: '#1A4DB3' }}>{item.folio}</Text><EtiquetaEstado estado={item.estado} /></View>
            <Text style={{ fontSize: 16, marginVertical: 4 }} numberOfLines={2}>{item.descripcion}</Text>
            <Text style={s.ayuda}>{item.categoria} · {item.ubicacion}{item.prioridad ? ` · Prioridad ${item.prioridad}` : ''}</Text>
            {item.estado === 'Resuelta' && perfil?.role === 'solicitante'
              ? <Text style={{ color: '#2E7D32', marginTop: 4, fontWeight: '600' }}>Confirma si la solución funcionó ›</Text> : null}
          </Pressable>
        )}
      />
    </Pantalla>
  );
}
