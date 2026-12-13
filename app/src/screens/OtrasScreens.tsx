import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { mensajeError, useAuth } from '../services/auth';
import { asignar, cambiarRol, escucharSolicitud, escucharSolicitudes, listarTecnicos, listarUsuarios } from '../services/requests';
import type { Estado, Perfil, Prioridad, Solicitud } from '../types';
import { Aviso, Boton, Chip, s } from '../ui';

export function RecibidoScreen({ route }: { route: { params: { folio: string } } }) {
  const nav = useNavigation<any>();
  return (
    <View style={[s.pantalla, { justifyContent: 'center', alignItems: 'center' }]}>
      <Text style={{ fontSize: 22, fontWeight: '700', marginBottom: 8 }}>Reporte recibido</Text>
      <Text style={{ textAlign: 'center' }}>Tu solicitud quedó registrada con el folio</Text>
      <Text style={{ fontSize: 32, fontWeight: '800', color: '#1A4DB3', marginVertical: 12 }}>{route.params.folio}</Text>
      <Text style={[s.ayuda, { textAlign: 'center', marginBottom: 24 }]}>Puedes consultar el avance en cualquier momento desde Mis solicitudes.</Text>
      <View style={{ alignSelf: 'stretch' }}>
        <Boton titulo="Volver a mis solicitudes" onPress={() => nav.reset({ index: 0, routes: [{ name: 'Tabs' }] })} />
      </View>
    </View>
  );
}

export function AsignarScreen({ route }: { route: { params: { id: string } } }) {
  const { perfil } = useAuth();
  const nav = useNavigation<any>();
  const [sol, setSol] = useState<Solicitud | null>(null);
  const [tecnicos, setTecnicos] = useState<Perfil[]>([]);
  const [casos, setCasos] = useState<Record<string, number>>({});
  const [prio, setPrio] = useState<Prioridad>('Media');
  const [tec, setTec] = useState<Perfil | null>(null);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    const u = escucharSolicitud(route.params.id, setSol, () => {});
    listarTecnicos().then(setTecnicos).catch((e) => setError(mensajeError(e)));
    return u;
  }, [route.params.id]);

  useEffect(() => {
    if (!perfil) return;
    return escucharSolicitudes(perfil, (l) => {
      const c: Record<string, number> = {};
      l.filter((x) => x.estado === 'Asignada' || x.estado === 'En atencion').forEach((x) => { if (x.tecnicoId) c[x.tecnicoId] = (c[x.tecnicoId] ?? 0) + 1; });
      setCasos(c);
    }, () => {});
  }, [perfil]);

  const guardar = async () => {
    if (!perfil || !sol || !tec) return;
    setOcupado(true); setError('');
    try {
      const anterior = sol.tecnicoNombre ? `${sol.tecnicoNombre}, ${sol.prioridad}` : undefined;
      await asignar(sol.id, perfil, prio, tec, anterior);
      nav.goBack();
    } catch (e) { setError(mensajeError(e)); } finally { setOcupado(false); }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F5F7FA' }} contentContainerStyle={{ padding: 16 }}>
      {error ? <Aviso texto={error} /> : null}
      <Text style={s.titulo}>Asignar {sol?.folio}</Text>
      <Text style={s.etiqueta}>Prioridad</Text>
      <View style={{ flexDirection: 'row' }}>{(['Alta', 'Media', 'Baja'] as Prioridad[]).map((p) => <Chip key={p} texto={p} activo={prio === p} onPress={() => setPrio(p)} />)}</View>
      <Text style={s.ayuda}>Alta: la falla impide trabajar a un área completa. Media: bloquea a una persona sin alternativa. Baja: hay alternativa u orientación.</Text>
      <Text style={s.seccion}>Técnico responsable</Text>
      {tecnicos.length === 0 ? <Text style={s.vacio}>No hay técnicos activos. Cambia el rol de un usuario en la pestaña Usuarios.</Text> : null}
      {tecnicos.map((t) => (
        <Pressable key={t.uid} accessibilityRole="radio" accessibilityState={{ selected: tec?.uid === t.uid }} onPress={() => setTec(t)}
          style={[s.tarjeta, tec?.uid === t.uid && { borderColor: '#1A4DB3', borderWidth: 2 }]}>
          <Text style={{ fontWeight: '700', fontSize: 16 }}>{t.name}</Text>
          <Text style={s.ayuda}>{casos[t.uid] ?? 0} casos activos</Text>
        </Pressable>
      ))}
      <Aviso tipo="info" texto="El cambio quedará en el historial con tu nombre, la fecha y el valor anterior." />
      <Boton titulo={tec ? `Asignar a ${tec.name}` : 'Elige un técnico'} deshabilitado={!tec} cargando={ocupado} onPress={guardar} />
      <Boton titulo="Cancelar" tipo="secundario" onPress={() => nav.goBack()} />
    </ScrollView>
  );
}

export function PanelScreen() {
  const { perfil } = useAuth();
  const nav = useNavigation<any>();
  const [lista, setLista] = useState<Solicitud[]>([]);
  useEffect(() => (perfil ? escucharSolicitudes(perfil, setLista, () => {}) : undefined), [perfil]);
  const cuenta = (e: Estado) => lista.filter((x) => x.estado === e).length;
  const sinAsignar = lista.filter((x) => x.estado === 'Abierta');
  const items: { e: Estado; t: string }[] = [
    { e: 'Abierta', t: 'Abiertas' }, { e: 'Asignada', t: 'Asignadas' }, { e: 'En atencion', t: 'En atención' }, { e: 'Resuelta', t: 'Resueltas' },
  ];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F5F7FA' }} contentContainerStyle={{ padding: 16 }}>
      <Text style={s.titulo}>{perfil?.name} · Coordinación</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {items.map((i) => (
          <Pressable key={i.e} accessibilityRole="button" style={[s.tarjeta, { width: '48%' }]} onPress={() => nav.navigate('Solicitudes', { estado: i.e })}>
            <Text style={{ fontSize: 30, fontWeight: '800', color: '#1A4DB3' }}>{cuenta(i.e)}</Text>
            <Text>{i.t}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={s.seccion}>Sin asignar</Text>
      {sinAsignar.length === 0 ? <Text style={s.vacio}>No hay solicitudes pendientes de asignar.</Text> : null}
      {sinAsignar.map((x) => (
        <Pressable key={x.id} style={s.tarjeta} onPress={() => nav.navigate('Detalle', { id: x.id })}>
          <Text style={{ fontWeight: '700', color: '#1A4DB3' }}>{x.folio}</Text>
          <Text numberOfLines={2}>{x.descripcion}</Text>
          <Text style={s.ayuda}>{x.categoria} · {x.ubicacion}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function UsuariosScreen() {
  const { perfil } = useAuth();
  const [usuarios, setUsuarios] = useState<Perfil[]>([]);
  const [error, setError] = useState('');
  const cargar = () => listarUsuarios().then(setUsuarios).catch((e) => setError(mensajeError(e)));
  useEffect(() => { cargar(); }, []);
  const cambiar = async (u: Perfil, rol: Perfil['role'], activo: boolean) => {
    setError('');
    try { await cambiarRol(u.uid, rol, activo); await cargar(); } catch (e) { setError(mensajeError(e)); }
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F5F7FA' }} contentContainerStyle={{ padding: 16 }}>
      {error ? <Aviso texto={error} /> : null}
      {usuarios.map((u) => (
        <View key={u.uid} style={s.tarjeta}>
          <Text style={{ fontWeight: '700' }}>{u.name}{u.uid === perfil?.uid ? ' (tú)' : ''}</Text>
          <Text style={s.ayuda}>{u.email} · {u.active ? 'Activa' : 'Deshabilitada'}</Text>
          {u.uid !== perfil?.uid ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
              {(['solicitante', 'tecnico', 'coordinador'] as Perfil['role'][]).map((r) => (
                <Chip key={r} texto={r === 'tecnico' ? 'técnico' : r} activo={u.role === r} onPress={() => cambiar(u, r, u.active)} />
              ))}
              <Chip texto={u.active ? 'Deshabilitar' : 'Habilitar'} activo={false} onPress={() => cambiar(u, u.role, !u.active)} />
            </View>
          ) : <Text style={s.ayuda}>Rol: {u.role}</Text>}
        </View>
      ))}
    </ScrollView>
  );
}

export function PerfilScreen() {
  const { perfil, salir } = useAuth();
  return (
    <View style={s.pantalla}>
      <Text style={s.titulo}>{perfil?.name}</Text>
      <Text>{perfil?.email}</Text>
      <Text style={{ marginBottom: 24 }}>Rol: {perfil?.role === 'tecnico' ? 'técnico' : perfil?.role}</Text>
      <Boton titulo="Cerrar sesión" tipo="secundario" onPress={salir} />
    </View>
  );
}
