import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile,
} from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import type { Perfil } from '../types';

interface Ctx {
  perfil: Perfil | null;
  cargando: boolean;
  entrar: (email: string, pass: string) => Promise<void>;
  registrar: (nombre: string, email: string, pass: string) => Promise<void>;
  salir: () => Promise<void>;
}
const AuthCtx = createContext<Ctx>(null as unknown as Ctx);
export const useAuth = () => useContext(AuthCtx);

export function mensajeError(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return 'Correo o contrasena incorrectos.';
  if (code.includes('email-already-in-use')) return 'Ese correo ya tiene una cuenta.';
  if (code.includes('weak-password')) return 'La contrasena debe tener al menos 6 caracteres.';
  if (code.includes('invalid-email')) return 'El correo no es valido.';
  if (code.includes('permission-denied')) return 'No tienes permiso para realizar esta accion.';
  if (code.includes('unavailable') || code.includes('network')) return 'Sin conexion. Revisa tu red e intentalo de nuevo.';
  return 'No se pudo completar la operacion. Intentalo de nuevo.';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let unsubPerfil: (() => void) | undefined;
    const unsub = onAuthStateChanged(auth, (user) => {
      unsubPerfil?.();
      if (!user) { setPerfil(null); setCargando(false); return; }
      // Recuperar (Read): el perfil y su rol vienen de Firestore, no del cliente.
      unsubPerfil = onSnapshot(
        doc(db, 'users', user.uid),
        (snap) => {
          const d = snap.data();
          if (d && d.active === false) { signOut(auth); return; } // cuenta deshabilitada: cierra sesion
          setPerfil(d ? ({ uid: user.uid, ...d } as Perfil) : null);
          setCargando(false);
        },
        () => { setPerfil(null); setCargando(false); },
      );
    });
    return () => { unsub(); unsubPerfil?.(); };
  }, []);

  const entrar = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), pass);
  };

  // Create: alta de cuenta; el perfil nace siempre como solicitante (lo exigen las reglas).
  const registrar = async (nombre: string, email: string, pass: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
    await updateProfile(cred.user, { displayName: nombre.trim() });
    await setDoc(doc(db, 'users', cred.user.uid), {
      name: nombre.trim(), email: email.trim().toLowerCase(), role: 'solicitante', active: true,
    });
  };

  const salir = () => signOut(auth);

  return <AuthCtx.Provider value={{ perfil, cargando, entrar, registrar, salir }}>{children}</AuthCtx.Provider>;
}
