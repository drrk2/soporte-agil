import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { mensajeError, useAuth } from '../services/auth';
import { Aviso, Boton, Campo, s } from '../ui';

export default function LoginScreen() {
  const { entrar, registrar } = useAuth();
  const [modoRegistro, setModoRegistro] = useState(false);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const valido = email.includes('@') && pass.length >= 6 && (!modoRegistro || nombre.trim().length >= 2);

  const enviar = async () => {
    setError(''); setCargando(true);
    try {
      if (modoRegistro) await registrar(nombre, email, pass); else await entrar(email, pass);
    } catch (e) { setError(mensajeError(e)); } finally { setCargando(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#F5F7FA' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 90 }} keyboardShouldPersistTaps="handled">
        <Text style={{ fontSize: 32, fontWeight: '800', color: '#1A4DB3', textAlign: 'center' }}>Soporte Ágil</Text>
        <Text style={{ textAlign: 'center', color: '#5a6270', marginBottom: 32 }}>Mesa de ayuda de TI</Text>
        {error ? <Aviso texto={error} /> : null}
        {modoRegistro ? <Campo etiqueta="Nombre completo" value={nombre} onChangeText={setNombre} autoCapitalize="words" /> : null}
        <Campo etiqueta="Correo laboral" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Campo etiqueta="Contraseña" value={pass} onChangeText={setPass} secureTextEntry ayuda="Mínimo 6 caracteres." />
        <Boton titulo={modoRegistro ? 'Crear cuenta' : 'Iniciar sesión'} onPress={enviar} deshabilitado={!valido} cargando={cargando} />
        <Boton tipo="secundario" titulo={modoRegistro ? 'Ya tengo cuenta' : 'Crear cuenta de solicitante'} onPress={() => { setModoRegistro(!modoRegistro); setError(''); }} />
        <Text style={[s.ayuda ?? {}, { textAlign: 'center', marginTop: 8 }]}>
          Las cuentas nuevas son de solicitante. El coordinador asigna los demás roles. Versión 1.0 · Piloto
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
