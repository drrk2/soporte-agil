import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mensajeError, useAuth } from '../services/auth';
import { crearSolicitud, nuevaOperacion } from '../services/requests';
import { CATEGORIAS } from '../types';
import { Aviso, Boton, Campo, Chip, s } from '../ui';
import { claveBorrador } from './ListaScreen';

export default function NuevoScreen() {
  const { perfil } = useAuth();
  const nav = useNavigation<any>();
  const [opId, setOpId] = useState(nuevaOperacion());
  const [categoria, setCategoria] = useState('');
  const [ubicacion, setUbicacion] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [listo, setListo] = useState(false);

  // Recupera el borrador guardado en el telefono.
  useEffect(() => {
    if (!perfil) return;
    AsyncStorage.getItem(claveBorrador(perfil.uid)).then((v) => {
      if (v) { const b = JSON.parse(v); setOpId(b.opId); setCategoria(b.categoria); setUbicacion(b.ubicacion); setDescripcion(b.descripcion); }
      setListo(true);
    });
  }, [perfil]);

  // Guarda el borrador en cada cambio.
  useEffect(() => {
    if (!perfil || !listo) return;
    if (!categoria && !ubicacion && !descripcion) return;
    AsyncStorage.setItem(claveBorrador(perfil.uid), JSON.stringify({ opId, categoria, ubicacion, descripcion }));
  }, [perfil, listo, opId, categoria, ubicacion, descripcion]);

  const n = descripcion.trim().length;
  const valido = !!categoria && ubicacion.trim().length >= 3 && n >= 20 && n <= 500;

  const enviar = async () => {
    if (!perfil) return;
    setError(''); setCargando(true);
    try {
      const folio = await crearSolicitud(opId, perfil, { categoria, ubicacion: ubicacion.trim(), descripcion: descripcion.trim() });
      await AsyncStorage.removeItem(claveBorrador(perfil.uid));
      setCategoria(''); setUbicacion(''); setDescripcion(''); setOpId(nuevaOperacion());
      nav.navigate('Recibido', { folio });
    } catch (e) {
      setError(mensajeError(e) + ' Tu borrador sigue guardado en el teléfono (Pendiente de envío).');
    } finally { setCargando(false); }
  };

  const descartar = () => Alert.alert('Descartar borrador', '¿Seguro que quieres borrar lo capturado?', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Descartar', style: 'destructive', onPress: async () => {
      if (perfil) await AsyncStorage.removeItem(claveBorrador(perfil.uid));
      setCategoria(''); setUbicacion(''); setDescripcion(''); setOpId(nuevaOperacion());
    } },
  ]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F5F7FA' }} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <Text style={s.ayuda}>Describe la falla con tus palabras. Todos los campos son obligatorios.</Text>
      {error ? <View style={{ marginTop: 8 }}><Aviso texto={error} /></View> : null}
      <Text style={[s.etiqueta, { marginTop: 12 }]}>Categoría</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {CATEGORIAS.map((c) => <Chip key={c} texto={c} activo={categoria === c} onPress={() => setCategoria(c)} />)}
      </View>
      <Campo etiqueta="Ubicación interna" value={ubicacion} onChangeText={setUbicacion} placeholder="Administración, planta 1" maxLength={80} />
      <Campo etiqueta="Descripción de la falla" value={descripcion} onChangeText={setDescripcion} multiline maxLength={500}
        style={{ minHeight: 120, textAlignVertical: 'top' }} placeholder="La impresora del área no imprime desde esta mañana..."
        ayuda={`Entre 20 y 500 caracteres · ${n} / 500`} />
      <Aviso tipo="info" texto="Tu borrador se guarda en el teléfono si pierdes la conexión." />
      <Boton titulo="Enviar reporte" onPress={enviar} deshabilitado={!valido} cargando={cargando} />
      <Boton titulo="Descartar borrador" tipo="secundario" onPress={descartar} />
    </ScrollView>
  );
}
