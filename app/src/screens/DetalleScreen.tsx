import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { mensajeError, useAuth } from '../services/auth';
import {
  borrarSolicitud, confirmar, editarReporte, escucharEventos, escucharSolicitud, iniciarAtencion, reabrir, resolver,
} from '../services/requests';
import { CATEGORIAS, type Evento, type Solicitud } from '../types';
import { Aviso, Boton, Campo, Chip, EtiquetaEstado, s } from '../ui';

export default function DetalleScreen({ route }: { route: { params: { id: string } } }) {
  const { id } = route.params;
  const { perfil } = useAuth();
  const nav = useNavigation<any>();
  const [sol, setSol] = useState<Solicitud | null | undefined>(undefined);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [solucion, setSolucion] = useState('');
  const [editando, setEditando] = useState(false);
  const [eCat, setECat] = useState('');
  const [eUbi, setEUbi] = useState('');
  const [eDesc, setEDesc] = useState('');

  useEffect(() => {
    const u1 = escucharSolicitud(id, setSol, (e) => setError(mensajeError(e)));
    const u2 = escucharEventos(id, setEventos, () => {});
    return () => { u1(); u2(); };
  }, [id]);

  if (sol === undefined) return <Text style={s.vacio}>Cargando…</Text>;
  if (sol === null || !perfil) return <Text style={s.vacio}>La solicitud ya no existe.</Text>;

  const esSolicitante = perfil.uid === sol.solicitanteId;
  const esTecnico = perfil.role === 'tecnico' && perfil.uid === sol.tecnicoId;
  const esCoord = perfil.role === 'coordinador';

  const ejecutar = async (fn: () => Promise<unknown>) => {
    setError(''); setOcupado(true);
    try { await fn(); } catch (e) { setError(mensajeError(e)); } finally { setOcupado(false); }
  };

  const borrar = () => Alert.alert('Eliminar solicitud', `¿Eliminar ${sol.folio} y su historial? No se puede deshacer.`, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Eliminar', style: 'destructive', onPress: () => ejecutar(async () => { await borrarSolicitud(sol.id); nav.goBack(); }) },
  ]);

  const empezarEdicion = () => { setECat(sol.categoria); setEUbi(sol.ubicacion); setEDesc(sol.descripcion); setEditando(true); };
  const nEdit = eDesc.trim().length;
  const validoEdit = !!eCat && eUbi.trim().length >= 3 && nEdit >= 20 && nEdit <= 500;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F5F7FA' }} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      {error ? <Aviso texto={error} /> : null}
      <View style={s.fila}><Text style={{ fontSize: 22, fontWeight: '800', color: '#1A4DB3' }}>{sol.folio}</Text><EtiquetaEstado estado={sol.estado} /></View>

      {editando ? (
        <View style={{ marginTop: 12 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{CATEGORIAS.map((c) => <Chip key={c} texto={c} activo={eCat === c} onPress={() => setECat(c)} />)}</View>
          <Campo etiqueta="Ubicación interna" value={eUbi} onChangeText={setEUbi} />
          <Campo etiqueta="Descripción" value={eDesc} onChangeText={setEDesc} multiline style={{ minHeight: 100, textAlignVertical: 'top' }} ayuda={`${nEdit} / 500`} />
          <Boton titulo="Guardar cambios" deshabilitado={!validoEdit} cargando={ocupado}
            onPress={() => ejecutar(async () => { await editarReporte(sol.id, perfil, { categoria: eCat, ubicacion: eUbi.trim(), descripcion: eDesc.trim() }); setEditando(false); })} />
          <Boton titulo="Cancelar" tipo="secundario" onPress={() => setEditando(false)} />
        </View>
      ) : (
        <View style={[s.tarjeta, { marginTop: 12 }]}>
          <Text style={{ fontSize: 17, marginBottom: 8 }}>{sol.descripcion}</Text>
          <Text style={s.ayuda}>Categoría: {sol.categoria}</Text>
          <Text style={s.ayuda}>Ubicación: {sol.ubicacion}</Text>
          <Text style={s.ayuda}>Solicitante: {sol.solicitanteNombre}</Text>
          <Text style={s.ayuda}>Prioridad: {sol.prioridad ?? 'Sin clasificar'}</Text>
          <Text style={s.ayuda}>Responsable: {sol.tecnicoNombre ?? 'Sin asignar'}</Text>
        </View>
      )}

      {sol.solucion ? (
        <View style={s.tarjeta}><Text style={{ fontWeight: '700', marginBottom: 4 }}>Solución registrada</Text><Text>{sol.solucion}</Text></View>
      ) : null}

      {/* Acciones segun rol y estado (las reglas del servidor las vuelven a verificar) */}
      {esCoord && (sol.estado === 'Abierta' || sol.estado === 'Asignada') ? (
        <Boton titulo={sol.estado === 'Abierta' ? 'Asignar' : 'Reasignar'} onPress={() => nav.navigate('Asignar', { id: sol.id })} />
      ) : null}
      {esTecnico && sol.estado === 'Asignada' ? (
        <Boton titulo="Iniciar atención" cargando={ocupado} onPress={() => ejecutar(() => iniciarAtencion(sol.id, perfil))} />
      ) : null}
      {esTecnico && sol.estado === 'En atencion' ? (
        <View>
          <Text style={s.seccion}>Registrar solución</Text>
          <Campo etiqueta="Solución aplicada" value={solucion} onChangeText={setSolucion} multiline maxLength={500}
            style={{ minHeight: 100, textAlignVertical: 'top' }} ayuda={`Obligatoria, mínimo 20 caracteres · ${solucion.trim().length} / 500`} />
          <Boton titulo="Marcar como resuelta" deshabilitado={solucion.trim().length < 20} cargando={ocupado}
            onPress={() => ejecutar(() => resolver(sol.id, perfil, solucion.trim()))} />
        </View>
      ) : null}
      {esSolicitante && sol.estado === 'Resuelta' ? (
        <View>
          <Text style={s.seccion}>¿La falla quedó resuelta?</Text>
          <Boton titulo="Sí, confirmar y cerrar" cargando={ocupado} onPress={() => ejecutar(() => confirmar(sol.id, perfil))} />
          <Boton titulo="La falla continúa" tipo="secundario" onPress={() => ejecutar(() => reabrir(sol.id, perfil))} />
        </View>
      ) : null}
      {esSolicitante && sol.estado === 'Abierta' && !editando ? <Boton titulo="Editar reporte" tipo="secundario" onPress={empezarEdicion} /> : null}
      {(esCoord || (esSolicitante && sol.estado === 'Abierta')) ? <Boton titulo="Eliminar solicitud" tipo="peligro" onPress={borrar} /> : null}

      <Text style={s.seccion}>Historial</Text>
      {eventos.map((e) => (
        <View key={e.id} style={[s.tarjeta, { padding: 10 }]}>
          <Text style={{ fontWeight: '700' }}>{e.tipo === 'En atencion' ? 'En atención' : e.tipo}</Text>
          <Text>{e.detalle}</Text>
          <Text style={s.ayuda}>{e.autorNombre} · {e.ts ? e.ts.toDate().toLocaleString('es-MX') : 'guardando…'}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
