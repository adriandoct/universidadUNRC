"use client";

import React, { useEffect, useState } from 'react';
import { Cloud, CheckCircle2, X } from 'lucide-react';
import { db } from '@/lib/db';
import {
  pullFinalGradesFromSupabase,
  syncFinalGradesToSupabase,
} from '@/lib/calificacionesFinalesUtils';

/**
 * Sincronizador automático global Celular <-> Supabase <-> PC.
 * Al abrir cualquier página de la plataforma en cualquier dispositivo (especialmente el celular
 * donde se pasaron listas previamente en localStorage), sube automáticamente a Supabase cualquier
 * asistencia o participación local que aún no esté en la nube, sin duplicar registros.
 */
export function CloudSyncBootstrap() {
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const runAutoSync = async () => {
      if (typeof window === 'undefined' || !navigator.onLine) return;
      try {
        const rawA = localStorage.getItem('unrc_asistencias');
        const rawP = localStorage.getItem('unrc_participaciones');
        const hasLocal =
          (rawA && rawA.length > 4) || (rawP && rawP.length > 4);

        // Sincronizar también calificaciones finales con Supabase (bajar respaldo + subir locales)
        try {
          await pullFinalGradesFromSupabase();
          await syncFinalGradesToSupabase();
        } catch {
          // non-blocking
        }

        if (!hasLocal) return;

        const res = await db.sincronizarLocalStorageASupabase();
        if (cancelled) return;

        if (res.asistenciasSubidas > 0 || res.participacionesSubidas > 0) {
          setBannerMsg(
            `Sincronización automática completada: se subieron ${res.asistenciasSubidas} asistencias y ${res.participacionesSubidas} participaciones de este dispositivo a Supabase.`
          );
          window.dispatchEvent(new CustomEvent('unrc-sync-complete', { detail: res }));
          setTimeout(() => {
            if (!cancelled) setBannerMsg(null);
          }, 10000);
        }
      } catch (err) {
        console.warn('CloudSyncBootstrap notice:', err);
      }
    };

    // Pequeño retardo para no competir con la carga inicial de autenticación
    const timer = setTimeout(runAutoSync, 1500);
    window.addEventListener('online', runAutoSync);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener('online', runAutoSync);
    };
  }, []);

  if (!bannerMsg) return null;

  return (
    <div className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-700 border border-emerald-400/60 text-white text-xs font-bold shadow-2xl shadow-emerald-950/60 flex items-start space-x-2.5">
      <div className="p-1.5 rounded-xl bg-white/15 shrink-0 mt-0.5">
        <Cloud className="w-4 h-4 text-emerald-200" />
      </div>
      <div className="flex-1 leading-snug">
        <div className="flex items-center space-x-1 text-emerald-200 text-[10px] uppercase tracking-wider font-black mb-0.5">
          <CheckCircle2 className="w-3 h-3" />
          <span>Respaldo en la nube activo</span>
        </div>
        <span>{bannerMsg}</span>
      </div>
      <button
        type="button"
        onClick={() => setBannerMsg(null)}
        className="text-emerald-200 hover:text-white p-0.5 shrink-0 cursor-pointer"
        aria-label="Cerrar notificación"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
