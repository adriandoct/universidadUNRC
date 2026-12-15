"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  Save,
  Download,
  FileSpreadsheet,
  Copy,
  CheckCircle2,
  AlertTriangle,
  Search,
  Users,
  TrendingUp,
  ClipboardCheck,
  Sparkles,
} from 'lucide-react';
import { db, type Asistencia, type Participacion } from '@/lib/db';
import type { StudentItem } from './AttendanceSheet';
import {
  generateGroupMatrixData,
  SEMESTER_CLOSING_DATE,
} from '@/lib/googleSheetsSync';
import {
  FINAL_GRADE_WEIGHTS,
  buildCourseGradesStorageKey,
  loadCourseCapturedGrades,
  saveCourseCapturedGrades,
  syncFinalGradesToSupabase,
  pullFinalGradesFromSupabase,
  parseScoreInput,
  calculateStudentFinalGrade,
  exportCourseFinalGradesExcel,
  exportAllCoursesFinalGradesWorkbook,
  buildFinalGradesCopyableTSV,
  type CourseCapturedGradesMap,
  type StudentCapturedGrades,
  type FinalGradeRow,
} from '@/lib/calificacionesFinalesUtils';
import confetti from 'canvas-confetti';

interface FinalGradesTabProps {
  courseId: string;
  courseName: string;
  courseMateria?: string;
  courseGrupo?: string;
  carrera?: string;
  docenteNombre?: string;
  ciclo?: string;
  students: StudentItem[];
  allAsistencias: Asistencia[];
  allParticipaciones: Participacion[];
  classDates: string[];
}

export default function FinalGradesTab({
  courseId,
  courseName,
  courseMateria,
  courseGrupo,
  carrera = 'Licenciatura Oficial UNRC',
  docenteNombre = 'Dr. Adrian Silva',
  ciclo = '2026-2',
  students,
  allAsistencias,
  allParticipaciones,
  classDates = [],
}: FinalGradesTabProps) {
  const activeMateria = courseMateria || courseName;
  const activeGrupo = courseGrupo || 'Grupo UNRC';
  const storageKey = useMemo(
    () => buildCourseGradesStorageKey(activeMateria, activeGrupo, courseId),
    [activeMateria, activeGrupo, courseId]
  );

  const [capturedGrades, setCapturedGrades] = useState<CourseCapturedGradesMap>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [isExportingAll, setIsExportingAll] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const syncTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cargar y recuperar automáticamente calificaciones guardadas (desde cualquier clave previa en localStorage + nube Supabase)
  useEffect(() => {
    let active = true;
    const recoveredLocal = loadCourseCapturedGrades(storageKey, students);
    setCapturedGrades(recoveredLocal);
    // Migrar automáticamente al storageKey canónico e índice por matrícula si recuperó datos previos
    if (Object.keys(recoveredLocal).length > 0) {
      saveCourseCapturedGrades(storageKey, recoveredLocal);
    }

    // También traer y fusionar cualquier calificación guardada en Supabase
    pullFinalGradesFromSupabase().then((updated) => {
      if (!active) return;
      if (updated) {
        const merged = loadCourseCapturedGrades(storageKey, students);
        setCapturedGrades(merged);
      }
      // Si había datos locales recuperados, subirlos a la nube en segundo plano
      if (Object.keys(recoveredLocal).length > 0) {
        syncFinalGradesToSupabase().catch(() => {});
      }
    });

    return () => {
      active = false;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [storageKey, students]);

  // Calcular automáticamente % Asistencia y % Participación de cada alumno desde el historial real
  const matrix = useMemo(() => {
    const dateSet = new Set<string>(classDates.filter((d) => d <= SEMESTER_CLOSING_DATE));
    allAsistencias.forEach((a) => {
      if (a.fecha && a.fecha <= SEMESTER_CLOSING_DATE) dateSet.add(a.fecha);
    });
    allParticipaciones.forEach((p) => {
      if (p.fecha && p.fecha <= SEMESTER_CLOSING_DATE) dateSet.add(p.fecha);
    });
    return generateGroupMatrixData({
      students,
      dates: Array.from(dateSet).sort(),
      asistencias: allAsistencias,
      participaciones: allParticipaciones,
      courseId,
      materia: activeMateria,
      grupo: activeGrupo,
      closingDate: SEMESTER_CLOSING_DATE,
    });
  }, [students, classDates, allAsistencias, allParticipaciones, courseId, activeMateria, activeGrupo]);

  // Calcular filas horizontales de Calificación Final por alumno
  const gradeRows: FinalGradeRow[] = useMemo(() => {
    return matrix.rows.map((mr) => {
      const captured = capturedGrades[mr.matricula] || capturedGrades[mr.id];
      return calculateStudentFinalGrade({
        num: mr.num,
        studentId: mr.id,
        matricula: mr.matricula,
        nombre: mr.nombre,
        porcentajeAsistencia: mr.porcentajeAsistencia,
        porcentajeParticipacion: mr.porcentajeParticipacion,
        captured,
      });
    });
  }, [matrix.rows, capturedGrades]);

  const filteredRows = useMemo(() => {
    if (!searchQuery.trim()) return gradeRows;
    const q = searchQuery.toLowerCase();
    return gradeRows.filter(
      (r) =>
        r.nombre.toLowerCase().includes(q) ||
        r.matricula.toLowerCase().includes(q)
    );
  }, [gradeRows, searchQuery]);

  // KPIs del grupo
  const groupStats = useMemo(() => {
    const total = gradeRows.length;
    if (total === 0) {
      return {
        avgFinal: 0,
        avgAsist: 0,
        avgPart: 0,
        avgAct: 0,
        avgTar: 0,
        avgProb: 0,
        aprobados: 0,
        reprobados: 0,
        completos: 0,
      };
    }
    const sum = (fn: (r: FinalGradeRow) => number) =>
      gradeRows.reduce((acc, r) => acc + fn(r), 0) / total;

    return {
      avgFinal: sum((r) => r.promedioFinal),
      avgAsist: sum((r) => r.porcentajeAsistencia),
      avgPart: sum((r) => r.porcentajeParticipacion),
      avgAct: sum((r) => (r.actividadesAula === '' ? 0 : r.actividadesAula)),
      avgTar: sum((r) => (r.tareas === '' ? 0 : r.tareas)),
      avgProb: sum((r) => (r.problemaPrototipico === '' ? 0 : r.problemaPrototipico)),
      aprobados: gradeRows.filter((r) => r.aprobado).length,
      reprobados: gradeRows.filter((r) => !r.aprobado).length,
      completos: gradeRows.filter((r) => r.capturaCompleta).length,
    };
  }, [gradeRows]);

  // Actualizar una celda editable (Actividades Aula, Tareas o Problema Prototípico) con auto-guardado local + nube
  const handleFieldChange = (
    matricula: string,
    field: 'actividadesAula' | 'tareas' | 'problemaPrototipico',
    rawValue: string
  ) => {
    const parsed = parseScoreInput(rawValue);
    setCapturedGrades((prev) => {
      const current: StudentCapturedGrades = prev[matricula] || {
        actividadesAula: '',
        tareas: '',
        problemaPrototipico: '',
      };
      const updated: CourseCapturedGradesMap = {
        ...prev,
        [matricula]: {
          ...current,
          [field]: parsed,
          updatedAt: new Date().toISOString(),
        },
      };
      saveCourseCapturedGrades(storageKey, updated);
      return updated;
    });

    // Sincronizar a Supabase tras 800ms de pausa al escribir
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      syncFinalGradesToSupabase().catch(() => {});
    }, 800);
  };

  const handleSaveManual = async () => {
    setIsSyncingCloud(true);
    saveCourseCapturedGrades(storageKey, capturedGrades);
    const cloudOk = await syncFinalGradesToSupabase();
    setIsSyncingCloud(false);
    try {
      confetti({ particleCount: 55, spread: 65, origin: { y: 0.65 } });
    } catch (_) {}
    setToast(
      `✅ Calificaciones finales guardadas${cloudOk ? ' en este equipo y en la nube (Supabase)' : ' localmente'} para "${activeMateria}" (${activeGrupo}). Promedio grupal: ${groupStats.avgFinal.toFixed(2)} / 10.`
    );
    setTimeout(() => setToast(null), 6000);
  };

  const handleExportCourseExcel = () => {
    exportCourseFinalGradesExcel({
      courseMateria: activeMateria,
      courseGrupo: activeGrupo,
      carrera,
      docenteNombre,
      ciclo,
      rows: gradeRows,
    });
    setToast(
      `📊 Acta horizontal de Calificación Final descargada en Excel/Google Sheets para "${activeMateria}".`
    );
    setTimeout(() => setToast(null), 6000);
  };

  const handleCopyForGoogleSheets = async () => {
    try {
      const tsv = buildFinalGradesCopyableTSV(gradeRows);
      await navigator.clipboard.writeText(tsv);
      setToast(
        `📋 Tabla horizontal de Calificación Final copiada. Pégala directo en Google Sheets con Ctrl+V.`
      );
      setTimeout(() => setToast(null), 6000);
    } catch (err: any) {
      alert(`No se pudo copiar al portapapeles: ${err?.message || err}`);
    }
  };

  const handleExportAllCoursesGrades = async () => {
    try {
      setIsExportingAll(true);
      const [alumnosAll, asistAll, partAll] = await Promise.all([
        db.getAlumnos(),
        db.getAsistencias(),
        db.getParticipaciones(),
      ]);
      const res = exportAllCoursesFinalGradesWorkbook({
        allAlumnos: alumnosAll || [],
        allAsistencias: asistAll || [],
        allParticipaciones: partAll || [],
        docenteNombre,
        ciclo,
      });
      setToast(
        `🏆 Libro consolidado de Calificaciones Finales descargado (${res.coursesCount} materias con fórmulas listas para Google Sheets).`
      );
      setTimeout(() => setToast(null), 7000);
    } catch (err: any) {
      alert(`Error generando consolidado: ${err?.message || err}`);
    } finally {
      setIsExportingAll(false);
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* HEADER Y PONDERACIONES OFICIALES */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#240B1C] via-[#131936] to-[#0A2229] border border-amber-500/35 shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="p-3.5 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-300 shadow-inner">
              <Award className="w-7 h-7 text-amber-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white tracking-wide">
                  Calificación Final por Alumno — {activeMateria}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[10px] font-black uppercase">
                  Escala 0 – 10
                </span>
              </div>
              <p className="text-xs text-gray-300 pt-0.5">
                Grupo <span className="font-mono font-bold text-white">{activeGrupo}</span> • {carrera} • {docenteNombre} • Ciclo {ciclo}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-stretch lg:self-auto">
            <button
              type="button"
              onClick={handleSaveManual}
              disabled={isSyncingCloud}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-black text-xs shadow-lg shadow-emerald-500/25 transition-all flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4 text-black" />
              <span>{isSyncingCloud ? 'Guardando en la nube...' : 'Guardar Calificaciones'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportCourseExcel}
              className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-black font-black text-xs shadow-lg shadow-amber-500/25 transition-all flex items-center space-x-1.5 cursor-pointer"
              title="Descargar acta horizontal de Calificación Final de esta materia con fórmulas para Excel y Google Sheets"
            >
              <Download className="w-4 h-4 text-black" />
              <span>Excel / Sheets Materia</span>
            </button>

            <button
              type="button"
              onClick={handleCopyForGoogleSheets}
              className="px-3 py-2.5 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/40 text-blue-200 font-bold text-xs transition-all flex items-center space-x-1.5 cursor-pointer"
              title="Copiar tabla horizontal para pegar con Ctrl+V en Google Sheets"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copiar p/Sheets</span>
            </button>

            <button
              type="button"
              onClick={handleExportAllCoursesGrades}
              disabled={isExportingAll}
              className="px-3.5 py-2.5 rounded-xl bg-purple-600/35 hover:bg-purple-600/55 border border-purple-400/40 text-purple-100 font-bold text-xs transition-all flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
              title="Descargar libro .xlsx con la pestaña de Calificación Final de TODAS las 5 materias"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-purple-200" />
              <span>{isExportingAll ? 'Generando...' : 'Todas las Materias (.xlsx)'}</span>
            </button>
          </div>
        </div>

        {/* Barra de Criterios de Evaluación (100%) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-3 border-t border-white/10 text-[11px]">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
            <div>
              <span className="text-emerald-300 font-black block">Asistencias</span>
              <span className="text-[10px] text-gray-400">Automático</span>
            </div>
            <span className="text-sm font-black text-emerald-300 font-mono">15%</span>
          </div>

          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
            <div>
              <span className="text-amber-300 font-black block">Participación</span>
              <span className="text-[10px] text-gray-400">Automático</span>
            </div>
            <span className="text-sm font-black text-amber-300 font-mono">15%</span>
          </div>

          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between">
            <div>
              <span className="text-cyan-300 font-black block">Actividades Aula</span>
              <span className="text-[10px] text-gray-400">Capturable (0-10)</span>
            </div>
            <span className="text-sm font-black text-cyan-300 font-mono">20%</span>
          </div>

          <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-between">
            <div>
              <span className="text-blue-300 font-black block">Tareas</span>
              <span className="text-[10px] text-gray-400">Capturable (0-10)</span>
            </div>
            <span className="text-sm font-black text-blue-300 font-mono">20%</span>
          </div>

          <div className="p-2.5 rounded-xl bg-purple-500/15 border border-purple-500/40 flex items-center justify-between col-span-2 sm:col-span-1">
            <div>
              <span className="text-purple-200 font-black block">Prob. Prototípico</span>
              <span className="text-[10px] text-gray-400">Capturable (0-10)</span>
            </div>
            <span className="text-sm font-black text-purple-200 font-mono">30%</span>
          </div>
        </div>

        {/* KPIs del Grupo */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-2xl bg-black/40 border border-white/10 flex items-center space-x-3">
            <Users className="w-5 h-5 text-blue-400 shrink-0" />
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-bold block">Alumnos</span>
              <span className="text-base font-black text-white">{gradeRows.length}</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-black/40 border border-amber-500/25 flex items-center space-x-3">
            <TrendingUp className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <span className="text-[10px] text-amber-300/80 uppercase font-bold block">Promedio Final Grupo</span>
              <span className="text-base font-black text-amber-300 font-mono">{groupStats.avgFinal.toFixed(2)} / 10</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-black/40 border border-emerald-500/25 flex items-center space-x-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <span className="text-[10px] text-emerald-300/80 uppercase font-bold block">Aprobados / Riesgo</span>
              <span className="text-base font-black text-white">
                <span className="text-emerald-400">{groupStats.aprobados}</span>
                <span className="text-gray-500 mx-1">/</span>
                <span className="text-rose-400">{groupStats.reprobados}</span>
              </span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-black/40 border border-cyan-500/25 flex items-center space-x-3">
            <ClipboardCheck className="w-5 h-5 text-cyan-400 shrink-0" />
            <div>
              <span className="text-[10px] text-cyan-300/80 uppercase font-bold block">Captura Completa</span>
              <span className="text-base font-black text-cyan-300">{groupStats.completos} / {gradeRows.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-600/25 to-teal-600/25 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{toast}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="text-gray-400 hover:text-white ml-3">
            ✕
          </button>
        </div>
      )}

      {/* Buscador y nota de captura */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <p className="text-xs text-gray-300">
          Captura calificaciones en escala <strong className="text-white">0 a 10</strong> (se guardan automáticamente al escribir). Las columnas de <strong className="text-emerald-300">Asistencias (15%)</strong> y <strong className="text-amber-300">Participación (15%)</strong> se calculan automáticamente.
        </p>

        <div className="relative sm:w-72 shrink-0">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar alumno o matrícula..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* TABLA HORIZONTAL DE CALIFICACIÓN FINAL POR ALUMNO */}
      <div className="overflow-x-auto rounded-3xl border border-amber-500/30 shadow-2xl bg-[#090E1A]">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-[#0C1B33] text-gray-300 uppercase text-[10px] font-black border-b border-amber-500/30">
            <tr>
              <th className="p-3 text-center w-10 border-r border-white/10">#</th>
              <th className="p-3 min-w-[120px] border-r border-white/10 whitespace-nowrap">Matrícula</th>
              <th className="p-3 min-w-[215px] border-r border-white/10 whitespace-nowrap">Nombre del Alumno</th>
              <th className="p-2.5 text-center min-w-[115px] bg-emerald-950/40 text-emerald-300 border-r border-white/10">
                <div>Asistencias</div>
                <div className="text-[9px] text-emerald-400/80 font-mono">15% (Auto)</div>
              </th>
              <th className="p-2.5 text-center min-w-[115px] bg-amber-950/40 text-amber-300 border-r border-white/10">
                <div>Participación</div>
                <div className="text-[9px] text-amber-400/80 font-mono">15% (Auto)</div>
              </th>
              <th className="p-2.5 text-center min-w-[140px] bg-cyan-950/40 text-cyan-200 border-r border-white/10">
                <div>Actividades Aula</div>
                <div className="text-[9px] text-cyan-300/80 font-mono">20% (0 – 10)</div>
              </th>
              <th className="p-2.5 text-center min-w-[130px] bg-blue-950/40 text-blue-200 border-r border-white/10">
                <div>Tareas</div>
                <div className="text-[9px] text-blue-300/80 font-mono">20% (0 – 10)</div>
              </th>
              <th className="p-2.5 text-center min-w-[150px] bg-purple-950/45 text-purple-200 border-r border-white/10">
                <div>Problema Prototípico</div>
                <div className="text-[9px] text-purple-300/80 font-mono">30% (0 – 10)</div>
              </th>
              <th className="p-2.5 text-center min-w-[120px] bg-amber-500/20 text-amber-200 border-r border-white/10">
                <div>Promedio Final</div>
                <div className="text-[9px] text-amber-300 font-mono">100% (0 – 10)</div>
              </th>
              <th className="p-2.5 text-center min-w-[100px] bg-black/40 text-gray-200">
                Estatus
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={10} className="p-8 text-center text-gray-500 italic">
                  No se encontraron alumnos para esta materia.
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr key={row.studentId} className="hover:bg-white/[0.03] transition-colors">
                  <td className="p-2.5 text-center font-mono text-gray-400 border-r border-white/10">
                    {row.num}
                  </td>
                  <td className="p-2.5 font-mono font-bold text-amber-300 border-r border-white/10 whitespace-nowrap">
                    {row.matricula}
                  </td>
                  <td className="p-2.5 font-bold text-white border-r border-white/10 whitespace-nowrap">
                    {row.nombre}
                  </td>

                  {/* Asistencias 15% (Automático) */}
                  <td className="p-2 text-center bg-emerald-950/15 border-r border-white/10 font-mono">
                    <div className="text-emerald-300 font-black text-xs">{row.porcentajeAsistencia.toFixed(1)}%</div>
                    <div className="text-[10px] text-emerald-400/75">
                      +{row.aporteAsistencia.toFixed(2)} pts
                    </div>
                  </td>

                  {/* Participación 15% (Automático) */}
                  <td className="p-2 text-center bg-amber-950/15 border-r border-white/10 font-mono">
                    <div className="text-amber-300 font-black text-xs">{row.porcentajeParticipacion.toFixed(1)}%</div>
                    <div className="text-[10px] text-amber-400/75">
                      +{row.aporteParticipacion.toFixed(2)} pts
                    </div>
                  </td>

                  {/* Actividades realizadas dentro del aula 20% (Editable 0-10) */}
                  <td className="p-2 text-center bg-cyan-950/10 border-r border-white/10">
                    <div className="flex flex-col items-center space-y-1">
                      <input
                        type="number"
                        min={0}
                        max={10}
                        step={0.1}
                        value={row.actividadesAula}
                        onChange={(e) => handleFieldChange(row.matricula, 'actividadesAula', e.target.value)}
                        placeholder="0.0"
                        className="w-20 px-2 py-1 text-center rounded-lg bg-black/70 border border-cyan-500/40 text-white font-mono font-bold text-xs focus:outline-none focus:border-cyan-300 focus:ring-1 focus:ring-cyan-400"
                      />
                      <span className="text-[10px] font-mono text-cyan-300/80">
                        +{row.aporteActividades.toFixed(2)} pts
                      </span>
                    </div>
                  </td>

                  {/* Tareas 20% (Editable 0-10) */}
                  <td className="p-2 text-center bg-blue-950/10 border-r border-white/10">
                    <div className="flex flex-col items-center space-y-1">
                      <input
                        type="number"
                        min={0}
                        max={10}
                        step={0.1}
                        value={row.tareas}
                        onChange={(e) => handleFieldChange(row.matricula, 'tareas', e.target.value)}
                        placeholder="0.0"
                        className="w-20 px-2 py-1 text-center rounded-lg bg-black/70 border border-blue-500/40 text-white font-mono font-bold text-xs focus:outline-none focus:border-blue-300 focus:ring-1 focus:ring-blue-400"
                      />
                      <span className="text-[10px] font-mono text-blue-300/80">
                        +{row.aporteTareas.toFixed(2)} pts
                      </span>
                    </div>
                  </td>

                  {/* Problema Prototípico 30% (Editable 0-10) */}
                  <td className="p-2 text-center bg-purple-950/15 border-r border-white/10">
                    <div className="flex flex-col items-center space-y-1">
                      <input
                        type="number"
                        min={0}
                        max={10}
                        step={0.1}
                        value={row.problemaPrototipico}
                        onChange={(e) => handleFieldChange(row.matricula, 'problemaPrototipico', e.target.value)}
                        placeholder="0.0"
                        className="w-20 px-2 py-1 text-center rounded-lg bg-black/70 border border-purple-500/45 text-white font-mono font-bold text-xs focus:outline-none focus:border-purple-300 focus:ring-1 focus:ring-purple-400"
                      />
                      <span className="text-[10px] font-mono text-purple-300/80">
                        +{row.aporteProblema.toFixed(2)} pts
                      </span>
                    </div>
                  </td>

                  {/* Promedio Final Horizontal (0 - 10) */}
                  <td className="p-2.5 text-center bg-amber-500/10 border-r border-white/10 font-mono">
                    <div
                      className={`text-base font-black ${
                        row.promedioFinal >= 8
                          ? 'text-emerald-300'
                          : row.promedioFinal >= 6
                          ? 'text-amber-300'
                          : 'text-rose-400'
                      }`}
                    >
                      {row.promedioFinal.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-gray-400">
                      {(row.promedioFinal * 10).toFixed(1)}%
                    </div>
                  </td>

                  {/* Estatus */}
                  <td className="p-2.5 text-center">
                    {row.aprobado ? (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-black">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>APROBADO</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-black">
                        <AlertTriangle className="w-3 h-3" />
                        <span>EN RIESGO</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>

          {/* Fila Horizontal de Promedios del Grupo */}
          <tfoot className="bg-[#0C1B33] text-xs font-black border-t border-amber-500/30 font-mono">
            <tr>
              <td colSpan={3} className="p-3 text-right uppercase font-sans text-gray-300 border-r border-white/10">
                Promedio General del Grupo ({gradeRows.length} alumnos):
              </td>
              <td className="p-2.5 text-center text-emerald-300 bg-emerald-950/40 border-r border-white/10">
                {groupStats.avgAsist.toFixed(1)}%
              </td>
              <td className="p-2.5 text-center text-amber-300 bg-amber-950/40 border-r border-white/10">
                {groupStats.avgPart.toFixed(1)}%
              </td>
              <td className="p-2.5 text-center text-cyan-200 bg-cyan-950/40 border-r border-white/10">
                {groupStats.avgAct.toFixed(2)} / 10
              </td>
              <td className="p-2.5 text-center text-blue-200 bg-blue-950/40 border-r border-white/10">
                {groupStats.avgTar.toFixed(2)} / 10
              </td>
              <td className="p-2.5 text-center text-purple-200 bg-purple-950/45 border-r border-white/10">
                {groupStats.avgProb.toFixed(2)} / 10
              </td>
              <td className="p-2.5 text-center text-amber-200 bg-amber-500/20 border-r border-white/10 text-sm">
                {groupStats.avgFinal.toFixed(2)} / 10
              </td>
              <td className="p-2.5 text-center text-emerald-300 text-[11px] font-sans">
                {groupStats.aprobados}/{gradeRows.length} Aprob.
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
