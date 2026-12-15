"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Star,
  Award,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  Users,
  BookOpen,
  Building,
  RefreshCw,
  Sparkles,
  Layers,
  FileSpreadsheet,
  AlertTriangle,
  ExternalLink,
  GraduationCap,
  CalendarDays,
  ShieldAlert,
  SlidersHorizontal,
  BadgeCheck
} from 'lucide-react';
import { db, Alumno, Asistencia, Participacion, Materia, Grupo, Docente } from '@/lib/db';
import {
  seedLacMatematicasDataSync,
  seedHospedajeDataSync,
  seedLcdnStudentsSync,
  exportAllCoursesGoogleSheetsWorkbook,
  generateGroupMatrixData,
  formatDateColumnLabel,
  namesMatchStudent,
  findGoogleSheetConfig,
  SEMESTER_CLOSING_DATE
} from '@/lib/googleSheetsSync';
import { getTijuanaDateString, formatTijuanaDisplayDate } from '@/lib/tijuanaTime';
import {
  ReporteItemAlumno,
  ReporteMateriaResumen,
  exportReporteToExcel,
  exportReporteToPDF,
  exportReporteToCSV
} from '@/lib/reporteAsistenciaUtils';

interface AttendanceParticipationReportProps {
  initialMateria?: string;
  initialGrupo?: string;
  initialDate?: string;
  currentDocente?: Docente | null;
  allCoursesList?: Array<{ id: string; materia: string; grupo: string; carrera?: string }>;
  embedded?: boolean; // Si está dentro de AttendanceSheet u otra vista
}

export default function AttendanceParticipationReport({
  initialMateria = '',
  initialGrupo = '',
  initialDate,
  currentDocente,
  allCoursesList = [],
  embedded = false,
}: AttendanceParticipationReportProps) {
  // Datos crudos de la base de datos
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [asistencias, setAsistencias] = useState<Asistencia[]>([]);
  const [participaciones, setParticipaciones] = useState<Participacion[]>([]);
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [docentes, setDocentes] = useState<Docente[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filtros interactivos
  const todayStr = useMemo(() => getTijuanaDateString(), []);
  const [selectedMateria, setSelectedMateria] = useState<string>(initialMateria);
  const [selectedGrupo, setSelectedGrupo] = useState<string>(initialGrupo);
  const [dateFilterMode, setDateFilterMode] = useState<'single' | 'range' | 'all'>('single');
  const [selectedDate, setSelectedDate] = useState<string>(initialDate || todayStr);
  const [rangeStartDate, setRangeStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return getTijuanaDateString(d);
  });
  const [rangeEndDate, setRangeEndDate] = useState<string>(todayStr);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'A' | 'R' | 'F' | 'J' | 'con_participacion' | 'sin_participacion'>('all');
  const [tableViewMode, setTableViewMode] = useState<'matrix' | 'daily'>('matrix');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);

  // Diagnóstico en tiempo real: qué fechas existen en este navegador (localStorage) + Supabase
  const browserAudit = useMemo(() => {
    const normD = (f?: string) => (f ? String(f).trim().slice(0, 10) : '');
    const allDates = new Set<string>();
    const postOct17Dates = new Set<string>();
    asistencias.forEach((a) => {
      const d = normD(a.fecha);
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d <= SEMESTER_CLOSING_DATE) {
        allDates.add(d);
        if (d > '2026-10-17') postOct17Dates.add(d);
      }
    });
    participaciones.forEach((p) => {
      const d = normD(p.fecha);
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d <= SEMESTER_CLOSING_DATE) {
        allDates.add(d);
        if (d > '2026-10-17') postOct17Dates.add(d);
      }
    });
    const sortedAll = Array.from(allDates).sort();
    const sortedPost = Array.from(postOct17Dates).sort();
    return {
      totalAsist: asistencias.length,
      totalPart: participaciones.length,
      firstDate: sortedAll[0] || null,
      lastDate: sortedAll[sortedAll.length - 1] || null,
      totalDates: sortedAll.length,
      postOct17Count: sortedPost.length,
      postOct17Dates: sortedPost,
    };
  }, [asistencias, participaciones]);

  const handleBackupBrowserToSupabase = async () => {
    try {
      setIsSyncingCloud(true);
      const res = await db.sincronizarLocalStorageASupabase();
      await loadData(false);
      if (res.errores.length > 0) {
        setToastMessage(
          `⚠️ Subidas ${res.asistenciasSubidas} asistencias y ${res.participacionesSubidas} participaciones. Aviso: ${res.errores[0]}`
        );
      } else {
        setToastMessage(
          `☁️ Sincronizado a Supabase: ${res.asistenciasSubidas} asistencias nuevas y ${res.participacionesSubidas} participaciones nuevas respaldadas en la nube.`
        );
      }
      setTimeout(() => setToastMessage(null), 8000);
    } catch (err: any) {
      alert(`Error al respaldar a Supabase: ${err?.message || err}`);
    } finally {
      setIsSyncingCloud(false);
    }
  };

  // Exportar un respaldo JSON portátil con TODO lo que existe en el localStorage de este navegador
  const handleExportLocalBackupJson = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        origin: typeof window !== 'undefined' ? window.location.origin : '',
        asistencias: JSON.parse(localStorage.getItem('unrc_asistencias') || '[]'),
        participaciones: JSON.parse(localStorage.getItem('unrc_participaciones') || '[]'),
        alumnos: JSON.parse(localStorage.getItem('unrc_alumnos') || '[]'),
        calificacionesFinales: JSON.parse(localStorage.getItem('unrc_calificaciones_finales_v1') || '{}'),
        calificacionesPorMatricula: JSON.parse(localStorage.getItem('unrc_calificaciones_por_matricula_v1') || '{}'),
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Respaldo_Asistencias_UNRC_${getTijuanaDateString()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setToastMessage(
        `💾 Respaldo JSON descargado (${payload.asistencias.length} asistencias, ${payload.participaciones.length} participaciones). Puedes importarlo en cualquier otro navegador.`
      );
      setTimeout(() => setToastMessage(null), 6000);
    } catch (err: any) {
      alert(`Error exportando JSON: ${err?.message || err}`);
    }
  };

  // Importar un respaldo JSON desde otro navegador/celular/equipo y fusionarlo aquí + subir a Supabase
  const handleImportLocalBackupJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsSyncingCloud(true);
      const text = await file.text();
      const parsed = JSON.parse(text);
      const incomingAsist: Asistencia[] = Array.isArray(parsed.asistencias) ? parsed.asistencias : [];
      const incomingPart: Participacion[] = Array.isArray(parsed.participaciones) ? parsed.participaciones : [];

      const curAsist: Asistencia[] = JSON.parse(localStorage.getItem('unrc_asistencias') || '[]');
      const curPart: Participacion[] = JSON.parse(localStorage.getItem('unrc_participaciones') || '[]');

      let addedAsist = 0;
      incomingAsist.forEach((ia) => {
        const dup = curAsist.some(
          (ca) => ca.id === ia.id || (ca.alumno_id === ia.alumno_id && ca.fecha === ia.fecha && ca.estado === ia.estado)
        );
        if (!dup) {
          curAsist.push(ia);
          addedAsist++;
        }
      });

      let addedPart = 0;
      incomingPart.forEach((ip) => {
        const dup = curPart.some(
          (cp) => cp.id === ip.id || (cp.alumno_id === ip.alumno_id && cp.fecha === ip.fecha && cp.tipo === ip.tipo && cp.observaciones === ip.observaciones)
        );
        if (!dup) {
          curPart.push(ip);
          addedPart++;
        }
      });

      localStorage.setItem('unrc_asistencias', JSON.stringify(curAsist));
      localStorage.setItem('unrc_participaciones', JSON.stringify(curPart));

      if (parsed.calificacionesFinales && typeof parsed.calificacionesFinales === 'object') {
        const curCalif = JSON.parse(localStorage.getItem('unrc_calificaciones_finales_v1') || '{}');
        const mergedCalif = { ...curCalif, ...parsed.calificacionesFinales };
        localStorage.setItem('unrc_calificaciones_finales_v1', JSON.stringify(mergedCalif));
      }
      if (parsed.calificacionesPorMatricula && typeof parsed.calificacionesPorMatricula === 'object') {
        const curMat = JSON.parse(localStorage.getItem('unrc_calificaciones_por_matricula_v1') || '{}');
        const mergedMat = { ...curMat, ...parsed.calificacionesPorMatricula };
        localStorage.setItem('unrc_calificaciones_por_matricula_v1', JSON.stringify(mergedMat));
      }

      const syncRes = await db.sincronizarLocalStorageASupabase();
      await loadData(false);

      setToastMessage(
        `✅ Importados ${addedAsist} asistencias y ${addedPart} participaciones (subidas a Supabase: ${syncRes.asistenciasSubidas}A / ${syncRes.participacionesSubidas}P).`
      );
      setTimeout(() => setToastMessage(null), 8000);
    } catch (err: any) {
      alert(`Error importando respaldo JSON: ${err?.message || err}`);
    } finally {
      setIsSyncingCloud(false);
      e.target.value = '';
    }
  };

  // Carga de datos inicial con auto-recuperación de registros históricos
  const loadData = async (forceSync = false) => {
    try {
      setIsRefreshing(true);
      if (forceSync) {
        try {
          seedLacMatematicasDataSync(true);
          seedHospedajeDataSync(true);
          seedLcdnStudentsSync();
        } catch (e) {
          console.warn('Error during manual force sync:', e);
        }
      }

      let [alumnosData, asistData, partData, matData, grpData, docData] = await Promise.all([
        db.getAlumnos(),
        db.getAsistencias(),
        db.getParticipaciones(),
        db.getMaterias(),
        db.getGrupos(),
        db.getDocentes()
      ]);

      // Si no hay asistencias o hay muy pocas, auto-sembrar los datasets oficiales de UNRC
      if (!asistData || asistData.length < 5) {
        try {
          seedLacMatematicasDataSync(true);
          seedHospedajeDataSync(true);
          seedLcdnStudentsSync();
          [alumnosData, asistData, partData] = await Promise.all([
            db.getAlumnos(),
            db.getAsistencias(),
            db.getParticipaciones()
          ]);
        } catch (e) {
          console.warn('Auto-seed check notice in loadData:', e);
        }
      }

      setAlumnos(alumnosData || []);
      setAsistencias(asistData || []);
      setParticipaciones(partData || []);
      setMaterias(matData || []);
      setGrupos(grpData || []);
      setDocentes(docData || []);
    } catch (err) {
      console.error('Error loading report data:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    const onCloudSync = () => loadData(false);
    window.addEventListener('unrc-sync-complete', onCloudSync);
    return () => window.removeEventListener('unrc-sync-complete', onCloudSync);
  }, []);

  // Normalizador de texto para emparejar materias
  const norm = (s?: string) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

  // Helper inteligente para verificar si una asistencia o participación corresponde a la materia/grupo seleccionados
  const matchesTargetMateria = (item: { materia?: string; grupo_id?: string; curso_id?: string }) => {
    if (!selectedMateria) return true;
    const targetNorm = norm(selectedMateria);

    // 1. Coincidencia por nombre de materia
    if (item.materia) {
      const itemMatNorm = norm(item.materia);
      if (itemMatNorm === targetNorm || itemMatNorm.includes(targetNorm) || targetNorm.includes(itemMatNorm)) {
        return true;
      }
    }

    // 2. Coincidencia por ID de curso (ej: 'course-phlac-203-tij-matematicas')
    if (item.curso_id) {
      const cursoNorm = norm(item.curso_id);
      if (cursoNorm.includes(targetNorm) || targetNorm.includes(cursoNorm)) {
        return true;
      }
    }

    // 3. Asociación institucional UNRC por clave de grupo histórica
    const grp = (item.grupo_id || '').toUpperCase();
    if (targetNorm.includes('matemat') && (grp.includes('203') || grp.includes('LAC'))) {
      return true;
    }
    if ((targetNorm.includes('hospedaj') || targetNorm.includes('turism')) && (grp.includes('201') || grp.includes('LG'))) {
      return true;
    }
    if ((targetNorm.includes('estruct') || targetNorm.includes('dato') || targetNorm.includes('program')) && (grp.includes('301') || grp.includes('LCDN'))) {
      return true;
    }

    // 4. Si hay grupo seleccionado y coincide con grupo_id
    if (selectedGrupo && item.grupo_id && (item.grupo_id === selectedGrupo || norm(item.grupo_id) === norm(selectedGrupo))) {
      return true;
    }

    return false;
  };

  // Catálogo unificado de materias disponibles
  const availableMaterias = useMemo(() => {
    const matSet = new Set<string>();

    if (initialMateria) matSet.add(initialMateria);

    allCoursesList.forEach((c) => {
      if (c.materia) matSet.add(c.materia);
    });

    materias.forEach((m) => {
      if (m.nombre) matSet.add(m.nombre);
    });

    asistencias.forEach((a) => {
      if (a.materia) matSet.add(a.materia);
    });

    participaciones.forEach((p) => {
      if (p.materia) matSet.add(p.materia);
    });

    return Array.from(matSet).filter(Boolean).sort();
  }, [initialMateria, allCoursesList, materias, asistencias, participaciones]);

  // Si no hay materia seleccionada, seleccionar la primera disponible
  useEffect(() => {
    if (!selectedMateria && availableMaterias.length > 0) {
      setSelectedMateria(initialMateria || availableMaterias[0]);
    }
  }, [availableMaterias, selectedMateria, initialMateria]);

  // Fechas que tienen registros reales para la materia seleccionada
  const recordedDatesForMateria = useMemo(() => {
    if (!selectedMateria) return [];
    const dateSet = new Set<string>();

    asistencias.forEach((a) => {
      if (a.fecha && matchesTargetMateria(a)) {
        dateSet.add(a.fecha);
      }
    });

    participaciones.forEach((p) => {
      if (p.fecha && matchesTargetMateria(p)) {
        dateSet.add(p.fecha);
      }
    });

    return Array.from(dateSet).sort().reverse();
  }, [asistencias, participaciones, selectedMateria]);

  // Si la fecha actual seleccionada no tiene registros pero sí hay fechas históricas registradas,
  // seleccionar automáticamente la fecha con registros más reciente para que no aparezca vacío
  useEffect(() => {
    if (recordedDatesForMateria.length > 0) {
      const hasRecordsOnSelected =
        asistencias.some((a) => a.fecha === selectedDate && matchesTargetMateria(a)) ||
        participaciones.some((p) => p.fecha === selectedDate && matchesTargetMateria(p));

      if (!hasRecordsOnSelected) {
        setSelectedDate(recordedDatesForMateria[0]);
      }
    }
  }, [recordedDatesForMateria, selectedMateria]);

  // Grupos disponibles para la materia seleccionada
  const availableGrupos = useMemo(() => {
    const grpSet = new Set<string>();
    const normMat = norm(selectedMateria);

    // Grupos asignados a esta materia en catálogo
    const matchedMateriaObj = materias.find((m) => norm(m.nombre) === normMat);
    if (matchedMateriaObj) {
      grupos
        .filter((g) => g.materia_id === matchedMateriaObj.id || norm(g.clave_grupo).includes(norm(matchedMateriaObj.clave)))
        .forEach((g) => grpSet.add(g.clave_grupo));
    }

    allCoursesList
      .filter((c) => norm(c.materia) === normMat)
      .forEach((c) => grpSet.add(c.grupo));

    // Alumnos que tienen asistencias registradas en esta materia
    asistencias
      .filter((a) => a.materia && norm(a.materia) === normMat && a.alumno?.grupo)
      .forEach((a) => grpSet.add(a.alumno!.grupo));

    return Array.from(grpSet).filter(Boolean).sort();
  }, [selectedMateria, materias, grupos, allCoursesList, asistencias]);

  // Encontrar docente titular asignado para esta materia
  const detectedDocente = useMemo(() => {
    if (currentDocente) return currentDocente;
    const normMat = norm(selectedMateria);

    // Buscar en la lista de docentes alguno que tenga esta materia asignada
    const found = docentes.find((d) => {
      if (d.materias && d.materias.some((m) => norm(m) === normMat || normMat.includes(norm(m)))) return true;
      if (d.horarios && d.horarios.some((h) => norm(h.materia) === normMat || normMat.includes(norm(h.materia)))) return true;
      return false;
    });

    return found || null;
  }, [currentDocente, selectedMateria, docentes]);

  // Determinar si una fecha entra en el filtro activo
  const isDateInFilter = (dateStr: string) => {
    if (!dateStr) return false;
    if (dateFilterMode === 'all') return true;
    if (dateFilterMode === 'single') return dateStr === selectedDate;
    if (dateFilterMode === 'range') {
      return dateStr >= rangeStartDate && dateStr <= rangeEndDate;
    }
    return false;
  };

  // Construcción del universo de alumnos inscritos en esta materia
  const reporteResumen = useMemo<ReporteMateriaResumen>(() => {
    const normMat = norm(selectedMateria);

    // 1. Identificar alumnos relevantes:
    // a) Alumnos que tienen registro en esta materia
    // b) Alumnos cuyo grupo coincide con los grupos asignados a esta materia
    const targetAlumnosMap = new Map<string, Alumno>();

    alumnos.forEach((al) => {
      let belongs = false;

      // Coincidencia por grupo explícito seleccionado
      if (selectedGrupo && al.grupo === selectedGrupo) {
        belongs = true;
      } else if (!selectedGrupo) {
        // Pertenece si su grupo está en los grupos asignados a esta materia
        if (availableGrupos.includes(al.grupo)) {
          belongs = true;
        }
      }

      // O si ya tiene algún registro de asistencia/participación en esta materia
      const hasAtt = asistencias.some(
        (a) => (a.alumno_id === al.id || a.alumno_id === al.matricula) && matchesTargetMateria(a)
      );
      const hasPart = participaciones.some(
        (p) => (p.alumno_id === al.id || p.alumno_id === al.matricula) && matchesTargetMateria(p)
      );

      if (belongs || hasAtt || hasPart) {
        targetAlumnosMap.set(al.id, al);
      }
    });

    const studentList = Array.from(targetAlumnosMap.values()).sort((a, b) =>
      `${a.apellido_paterno} ${a.nombre}`.localeCompare(`${b.apellido_paterno} ${b.nombre}`)
    );

    // 2. Extraer registros históricos de toda la materia
    const allAttForMateria = asistencias.filter((a) => matchesTargetMateria(a));
    const allPartForMateria = participaciones.filter((p) => matchesTargetMateria(p));

    // 3. Extraer registros en la fecha o rango seleccionado
    const dateAttForMateria = allAttForMateria.filter((a) => isDateInFilter(a.fecha));
    const datePartForMateria = allPartForMateria.filter((p) => isDateInFilter(p.fecha));

    let presCount = 0;
    let retCount = 0;
    let falCount = 0;
    let justCount = 0;
    let sinRegCount = 0;
    let totalPartFecha = 0;
    let totalPtsFecha = 0;
    let countAP = 0;
    let countRegular = 0;
    let countRP = 0;

    const items: ReporteItemAlumno[] = studentList.map((st) => {
      // Registros en la fecha activa para este alumno
      const studentAttDate = dateAttForMateria.find(
        (a) => a.alumno_id === st.id || a.alumno_id === st.matricula || a.alumno?.matricula === st.matricula
      );

      const studentPartsDate = datePartForMateria.filter(
        (p) => p.alumno_id === st.id || p.alumno_id === st.matricula || p.alumno?.matricula === st.matricula
      );

      // Estado de asistencia en fecha
      let estadoAsist: 'A' | 'R' | 'F' | 'J' | 'SIN_REGISTRO' = 'SIN_REGISTRO';
      let asistLabel = 'Sin registro';

      if (studentAttDate && studentAttDate.estado) {
        estadoAsist = studentAttDate.estado;
        if (estadoAsist === 'A') {
          asistLabel = 'Presente';
          presCount++;
        } else if (estadoAsist === 'R') {
          asistLabel = 'Retardo';
          retCount++;
        } else if (estadoAsist === 'F') {
          asistLabel = 'Falta / Inasistencia';
          falCount++;
        } else if (estadoAsist === 'J') {
          asistLabel = 'Justificado';
          justCount++;
        }
      } else {
        sinRegCount++;
      }

      // Participaciones en fecha
      let partLabel = 'Ninguna';
      let tipoPart: 'AP' | 'REGULAR' | 'RP' | 'NINGUNA' = 'NINGUNA';
      let ptsDate = 0;

      const partDetails = studentPartsDate.map((p) => ({
        tipo: p.tipo,
        puntos: p.puntos,
        observaciones: p.observaciones
      }));

      if (studentPartsDate.length > 0) {
        totalPartFecha += studentPartsDate.length;
        ptsDate = studentPartsDate.reduce((acc, p) => acc + (p.puntos || 0), 0);
        totalPtsFecha += ptsDate;

        // Tomar la más alta o la última como principal
        const hasAP = studentPartsDate.some((p) => p.tipo === 'AP');
        const hasRP = studentPartsDate.some((p) => p.tipo === 'RP');

        if (hasAP) {
          tipoPart = 'AP';
          partLabel = `Excelente (+${ptsDate} pts)`;
          countAP++;
        } else if (hasRP) {
          tipoPart = 'RP';
          partLabel = `Por mejorar (+${ptsDate} pts)`;
          countRP++;
        } else {
          tipoPart = 'REGULAR';
          partLabel = `Buena (+${ptsDate} pts)`;
          countRegular++;
        }
      }

      // Métricas históricas completas del alumno en esta materia
      const histAtt = allAttForMateria.filter(
        (a) => a.alumno_id === st.id || a.alumno_id === st.matricula || a.alumno?.matricula === st.matricula
      );
      const histParts = allPartForMateria.filter(
        (p) => p.alumno_id === st.id || p.alumno_id === st.matricula || p.alumno?.matricula === st.matricula
      );

      const histA = histAtt.filter((a) => a.estado === 'A').length;
      const histR = histAtt.filter((a) => a.estado === 'R').length;
      const histF = histAtt.filter((a) => a.estado === 'F').length;
      const histJ = histAtt.filter((a) => a.estado === 'J').length;
      const totalHistSesiones = histAtt.length;
      const pctHist = totalHistSesiones > 0 ? ((histA + histR) / totalHistSesiones) * 100 : 100;
      const totalHistPts = histParts.reduce((acc, p) => acc + (p.puntos || 0), 0);

      const obsCombined = [
        studentAttDate?.observaciones,
        studentPartsDate.map((p) => p.observaciones).filter(Boolean).join('; ')
      ].filter(Boolean).join(' | ');

      return {
        alumnoId: st.id,
        matricula: st.matricula,
        nombreCompleto: `${st.nombre} ${st.apellido_paterno} ${st.apellido_materno || ''}`.trim(),
        grupo: st.grupo,
        carrera: st.carrera || 'Licenciatura Oficial UNRC',
        fotoUrl: st.foto_url,
        estadoAsistencia: estadoAsist,
        asistenciaLabel: asistLabel,
        horaRegistro: studentAttDate?.hora,
        tipoParticipacion: tipoPart,
        participacionLabel: partLabel,
        puntosFecha: ptsDate,
        participacionesDetalleFecha: partDetails,
        asistenciasMateriaTotal: histA,
        faltasMateriaTotal: histF,
        retardosMateriaTotal: histR,
        justificadosMateriaTotal: histJ,
        porcentajeAsistenciaMateria: pctHist,
        participacionesMateriaTotal: histParts.length,
        puntosMateriaTotal: totalHistPts,
        observaciones: obsCombined || undefined
      };
    });

    const evaluatedStudents = presCount + retCount + falCount + justCount;
    const pctGlobal = evaluatedStudents > 0 ? ((presCount + retCount) / evaluatedStudents) * 100 : 0;

    const displayFechaText =
      dateFilterMode === 'single'
        ? selectedDate
        : dateFilterMode === 'range'
        ? `${rangeStartDate} al ${rangeEndDate}`
        : 'Todas las fechas registradas';

    return {
      materia: selectedMateria || 'Asignatura UNRC',
      grupo: selectedGrupo || (availableGrupos.length === 1 ? availableGrupos[0] : 'Todos'),
      carrera: detectedDocente?.departamento || 'Licenciatura Oficial UNRC',
      docenteNombre: detectedDocente ? `${detectedDocente.nombre} ${detectedDocente.apellido_paterno}` : 'Dr. Adrian Silva',
      docenteNumEmpleado: detectedDocente?.num_empleado || 'DOC-UNRC',
      sedeNombre: detectedDocente?.sede_nombre || 'Campus Tijuana',
      ciclo: '2026-2',
      fecha: displayFechaText,
      esRango: dateFilterMode === 'range',
      fechaInicio: rangeStartDate,
      fechaFin: rangeEndDate,
      totalAlumnos: studentList.length,
      presentes: presCount,
      retardos: retCount,
      faltas: falCount,
      justificados: justCount,
      sinRegistro: sinRegCount,
      porcentajeAsistencia: pctGlobal,
      totalParticipacionesFecha: totalPartFecha,
      totalPuntosFecha: totalPtsFecha,
      participacionesAP: countAP,
      participacionesRegular: countRegular,
      participacionesRP: countRP,
      items
    };
  }, [
    selectedMateria,
    selectedGrupo,
    dateFilterMode,
    selectedDate,
    rangeStartDate,
    rangeEndDate,
    alumnos,
    asistencias,
    participaciones,
    availableGrupos,
    detectedDocente
  ]);

  // Alumnos filtrados por búsqueda y estado
  const filteredItems = useMemo(() => {
    return reporteResumen.items.filter((item) => {
      // Filtro de búsqueda
      if (searchQuery.trim()) {
        const q = norm(searchQuery);
        const matchName = norm(item.nombreCompleto).includes(q);
        const matchMat = norm(item.matricula).includes(q);
        const matchGrupo = norm(item.grupo).includes(q);
        const matchObs = item.observaciones && norm(item.observaciones).includes(q);
        if (!matchName && !matchMat && !matchGrupo && !matchObs) return false;
      }

      // Filtro por estado de asistencia o participación
      if (statusFilter === 'all') return true;
      if (statusFilter === 'A') return item.estadoAsistencia === 'A';
      if (statusFilter === 'R') return item.estadoAsistencia === 'R';
      if (statusFilter === 'F') return item.estadoAsistencia === 'F';
      if (statusFilter === 'J') return item.estadoAsistencia === 'J';
      if (statusFilter === 'con_participacion') return item.puntosFecha > 0;
      if (statusFilter === 'sin_participacion') return item.puntosFecha === 0;

      return true;
    });
  }, [reporteResumen.items, searchQuery, statusFilter]);

  // Cuadro de Honor: Alumnos con mayor puntuación de participación en esta fecha
  const topParticipantes = useMemo(() => {
    return reporteResumen.items
      .filter((it) => it.puntosFecha > 0)
      .sort((a, b) => b.puntosFecha - a.puntosFecha)
      .slice(0, 3);
  }, [reporteResumen.items]);

  // Alumnos ausentes (Faltas) que requieren atención
  const absentStudents = useMemo(() => {
    return reporteResumen.items.filter((it) => it.estadoAsistencia === 'F');
  }, [reporteResumen.items]);

  // Matriz horizontal completa por días de clase impartidos (A, AP, APP, R, RP, J, F + % Asistencia + % Participación)
  const courseMatrix = useMemo(() => {
    const normD = (f?: string) => (f ? String(f).trim().slice(0, 10) : '');

    // Deduplicar alumnos priorizando matrículas reales de Supabase sobre sintéticas (LAC-2026-xxx / TUR-2026-xxx)
    const rawStudents = reporteResumen.items.map((it) => ({
      id: it.alumnoId,
      name: it.nombreCompleto,
      student_code: it.matricula,
    }));
    const realFirst = [
      ...rawStudents.filter((s) => !/^(LAC|TUR|LCDN)-2026-\d+$/i.test(s.student_code)),
      ...rawStudents.filter((s) => /^(LAC|TUR|LCDN)-2026-\d+$/i.test(s.student_code)),
    ];
    const dedupStudents: Array<{ id: string; name: string; student_code: string }> = [];
    realFirst.forEach((st) => {
      const exists = dedupStudents.some(
        (ex) => ex.student_code === st.student_code || namesMatchStudent(ex.name, st.name)
      );
      if (!exists) dedupStudents.push(st);
    });
    dedupStudents.sort((a, b) => a.name.localeCompare(b.name, 'es'));

    // Incluir TODOS los registros que coinciden con la materia O con algún alumno de este grupo (para nunca perder pases Oct-Dic)
    const matchesStudentInGroup = (rec: { alumno_id?: string; alumno?: Alumno }) =>
      dedupStudents.some(
        (st) =>
          rec.alumno_id === st.id ||
          rec.alumno_id === st.student_code ||
          rec.alumno?.id === st.id ||
          rec.alumno?.matricula === st.student_code ||
          (rec.alumno &&
            namesMatchStudent(
              st.name,
              `${rec.alumno.nombre} ${rec.alumno.apellido_paterno} ${rec.alumno.apellido_materno || ''}`
            ))
      );

    const allAttForMateria = asistencias
      .map((a) => ({ ...a, fecha: normD(a.fecha) }))
      .filter((a) => a.fecha && a.fecha <= SEMESTER_CLOSING_DATE && (matchesTargetMateria(a) || matchesStudentInGroup(a)));
    const allPartForMateria = participaciones
      .map((p) => ({ ...p, fecha: normD(p.fecha) }))
      .filter((p) => p.fecha && p.fecha <= SEMESTER_CLOSING_DATE && (matchesTargetMateria(p) || matchesStudentInGroup(p)));

    // Fechas con clase impartida registradas hasta el 18 de diciembre
    const recordedSet = new Set<string>();
    allAttForMateria.forEach((a) => {
      if (a.fecha && a.fecha <= SEMESTER_CLOSING_DATE) recordedSet.add(a.fecha);
    });
    allPartForMateria.forEach((p) => {
      if (p.fecha && p.fecha <= SEMESTER_CLOSING_DATE) recordedSet.add(p.fecha);
    });

    let datesList = Array.from(recordedSet).sort();
    if (datesList.length === 0) {
      const cfg = findGoogleSheetConfig(selectedMateria, selectedGrupo);
      datesList = (cfg?.classDates || []).filter((d) => d <= SEMESTER_CLOSING_DATE);
    }

    return generateGroupMatrixData({
      students: dedupStudents,
      dates: datesList,
      asistencias: allAttForMateria,
      participaciones: allPartForMateria,
      materia: selectedMateria,
      grupo: selectedGrupo,
      closingDate: SEMESTER_CLOSING_DATE,
    });
  }, [reporteResumen.items, asistencias, participaciones, selectedMateria, selectedGrupo]);

  const impartedMatrixDates = useMemo(() => {
    const withRollCall = courseMatrix.dates.filter((d) => courseMatrix.dateStats[d]?.hasRollCall);
    return withRollCall.length > 0 ? withRollCall : courseMatrix.dates;
  }, [courseMatrix]);

  const filteredMatrixRows = useMemo(() => {
    if (!searchQuery.trim()) return courseMatrix.rows;
    const q = norm(searchQuery);
    return courseMatrix.rows.filter(
      (r) => norm(r.nombre).includes(q) || norm(r.matricula).includes(q)
    );
  }, [courseMatrix.rows, searchQuery]);

  // Manejadores de exportación
  const handleExportAllGoogleSheets = () => {
    try {
      const res = exportAllCoursesGoogleSheetsWorkbook({
        allAlumnos: alumnos,
        allAsistencias: asistencias,
        allParticipaciones: participaciones,
        closingDate: SEMESTER_CLOSING_DATE,
        docenteNombre: reporteResumen.docenteNombre,
        ciclo: reporteResumen.ciclo,
      });
      setToastMessage(
        `📊 Reporte Google Sheets consolidado (${res.coursesExported} materias, ${res.totalStudents} alumnos al 18 dic) descargado con éxito`
      );
      setTimeout(() => setToastMessage(null), 6000);
    } catch (err) {
      console.error(err);
      alert('Error al generar el reporte consolidado para Google Sheets');
    }
  };

  const handleExportExcel = () => {
    try {
      exportReporteToExcel(reporteResumen, courseMatrix);
      setToastMessage(
        `✅ Excel descargado con ${impartedMatrixDates.length} días de clase (A / AP) y porcentajes horizontales de Asistencia y Participación`
      );
      setTimeout(() => setToastMessage(null), 5000);
    } catch (err) {
      console.error(err);
      alert('Error al exportar a Excel');
    }
  };

  const handleExportPDF = () => {
    try {
      exportReporteToPDF(reporteResumen);
      setToastMessage('📄 Reporte descargado exitosamente en formato PDF Institucional UNRC');
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      console.error(err);
      alert('Error al generar el PDF');
    }
  };

  const handleExportCSV = () => {
    try {
      exportReporteToCSV(reporteResumen, courseMatrix);
      setToastMessage('📥 Reporte exportado a CSV con días de clase (A / AP) y porcentajes');
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleForceSync = async () => {
    try {
      setIsRefreshing(true);
      await loadData(true);
      setToastMessage('✅ Historial de asistencias y participaciones sincronizado y restaurado con éxito');
      setTimeout(() => setToastMessage(null), 5000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className={`space-y-6 ${embedded ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'}`}>
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-24 right-6 z-50 p-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold text-xs shadow-2xl shadow-emerald-950/40 border border-emerald-400 flex items-center space-x-2 animate-bounce">
          <BadgeCheck className="w-5 h-5 text-emerald-200" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* HEADER PRINCIPAL: Título, Asignatura y Botones de Acción */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0C1B33] via-[#092238] to-[#1F0C24] border border-white/10 shadow-2xl relative overflow-hidden print:border-none print:shadow-none print:p-0">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#5B142F] to-[#7D1D41] border border-[#E8A938]/40 text-[#F5C253] text-[10px] font-black tracking-wider uppercase flex items-center space-x-1 shadow-md">
                <ShieldAlert className="w-3.5 h-3.5 text-[#F5C253]" />
                <span>UNRC • CONTROL ACADÉMICO</span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold">
                Ciclo {reporteResumen.ciclo}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center space-x-2">
              <span>📊 Reporte Oficial de Asistencia y Participación</span>
            </h1>

            <p className="text-xs sm:text-sm text-gray-300 max-w-2xl">
              Control analítico por fecha y materia. Monitorea el porcentaje de asistencia diaria, evalúa participaciones académicas y descarga reportes en Excel y PDF con formato institucional de la Universidad.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 self-stretch lg:self-auto shrink-0 print:hidden">
            <button
              type="button"
              onClick={handleForceSync}
              disabled={isRefreshing}
              className="px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white text-xs font-black transition-all flex items-center space-x-1.5 shadow-lg shadow-amber-900/30 cursor-pointer disabled:opacity-50"
              title="Restaurar y sincronizar historial completo desde registros oficiales"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Sincronizar Historial</span>
            </button>

            <button
              type="button"
              onClick={() => loadData(false)}
              disabled={isRefreshing}
              className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-all cursor-pointer disabled:opacity-50"
              title="Refrescar datos en vivo"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2.5 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/15 text-gray-200 hover:text-white text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer shadow-md"
              title="Imprimir reporte oficial"
            >
              <Printer className="w-4 h-4 text-cyan-400" />
              <span>Imprimir</span>
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/15 text-gray-300 hover:text-white text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer shadow-md"
              title="Descargar en formato CSV"
            >
              <FileText className="w-4 h-4 text-gray-400" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={handleExportAllGoogleSheets}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-black text-xs font-black transition-all flex items-center space-x-2 shadow-lg shadow-amber-500/30 cursor-pointer"
              title="Descargar libro .xlsx con TODAS las materias impartidas hasta el 18 de diciembre listo para Google Sheets (letras UNRC + % Asistencia + % Participación)"
            >
              <FileSpreadsheet className="w-4 h-4 text-black" />
              <span>Google Sheets (Todas las Materias al 18 Dic)</span>
            </button>

            <button
              type="button"
              onClick={handleExportExcel}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black transition-all flex items-center space-x-2 shadow-lg shadow-emerald-600/30 cursor-pointer"
              title="Descargar en formato Excel (.xlsx)"
            >
              <FileSpreadsheet className="w-4 h-4 text-white" />
              <span>Descargar Excel</span>
            </button>

            <button
              type="button"
              onClick={handleExportPDF}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#5B142F] to-[#7D1D41] hover:from-[#6D1838] hover:to-[#8E224B] border border-[#E8A938] text-amber-200 hover:text-white text-xs font-black transition-all flex items-center space-x-2 shadow-xl shadow-[#5B142F]/40 cursor-pointer"
              title="Descargar PDF Oficial UNRC con firmas"
            >
              <Download className="w-4 h-4 text-amber-300" />
              <span>PDF Oficial</span>
            </button>
          </div>
        </div>
      </div>

      {/* BARRA DE FILTROS: MATERIA, GRUPO, MODO DE FECHA Y SELECTOR DE FECHAS */}
      <div className="p-5 rounded-3xl bg-[#090E1A]/90 border border-white/10 shadow-xl space-y-4 print:hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          
          {/* Selector de Materia */}
          <div className="md:col-span-4 space-y-1">
            <label className="text-[10px] font-black uppercase text-amber-400 tracking-wider flex items-center space-x-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>Asignatura / Materia:</span>
            </label>
            <select
              value={selectedMateria}
              onChange={(e) => setSelectedMateria(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/60 border border-amber-500/30 text-white font-bold text-xs focus:outline-none focus:border-amber-400 transition-colors shadow-inner"
            >
              {availableMaterias.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Selector de Grupo */}
          <div className="md:col-span-3 space-y-1">
            <label className="text-[10px] font-black uppercase text-cyan-400 tracking-wider flex items-center space-x-1.5">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              <span>Grupo / Sección:</span>
            </label>
            <select
              value={selectedGrupo}
              onChange={(e) => setSelectedGrupo(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/60 border border-cyan-500/30 text-white font-bold text-xs focus:outline-none focus:border-cyan-400 transition-colors shadow-inner"
            >
              <option value="">Todos los grupos asignados</option>
              {availableGrupos.map((g) => (
                <option key={g} value={g}>
                  Grupo {g}
                </option>
              ))}
            </select>
          </div>

          {/* Modo de Fecha: Día Único vs Rango de Fechas vs Todas */}
          <div className="md:col-span-5 space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black uppercase text-emerald-400 tracking-wider flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>Modalidad de Consulta:</span>
              </label>

              {/* Botón de fecha actual rápida */}
              <button
                type="button"
                onClick={() => {
                  setDateFilterMode('single');
                  setSelectedDate(todayStr);
                }}
                className="text-[10px] text-amber-300 hover:underline font-bold"
              >
                📅 Ir a Hoy ({todayStr})
              </button>
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={() => setDateFilterMode('single')}
                className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  dateFilterMode === 'single'
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-md font-black'
                    : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                Sesión por Día
              </button>
              <button
                type="button"
                onClick={() => setDateFilterMode('range')}
                className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  dateFilterMode === 'range'
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md font-black'
                    : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                Rango de Fechas
              </button>
              <button
                type="button"
                onClick={() => setDateFilterMode('all')}
                className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  dateFilterMode === 'all'
                    ? 'bg-purple-600 text-white border-purple-500 shadow-md font-black'
                    : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                Todo el Periodo
              </button>
            </div>
          </div>
        </div>

        {/* Inputs de Fecha Dinámicos según el modo */}
        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
          
          {dateFilterMode === 'single' ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-gray-400 font-bold text-xs flex items-center space-x-1.5">
                <CalendarDays className="w-4 h-4 text-emerald-400" />
                <span>Fecha a Evaluar:</span>
              </span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-black/60 border border-emerald-500/30 text-white font-mono font-bold text-xs focus:outline-none focus:border-emerald-400"
              />
              <span className="text-[11px] text-gray-400 font-medium">
                ({formatTijuanaDisplayDate(new Date(selectedDate + 'T12:00:00'))})
              </span>
            </div>
          ) : dateFilterMode === 'range' ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-gray-400 font-bold text-xs">Desde:</span>
              <input
                type="date"
                value={rangeStartDate}
                onChange={(e) => setRangeStartDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-black/60 border border-blue-500/30 text-white font-mono font-bold text-xs focus:outline-none focus:border-blue-400"
              />
              <span className="text-gray-400 font-bold text-xs">Hasta:</span>
              <input
                type="date"
                value={rangeEndDate}
                onChange={(e) => setRangeEndDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-black/60 border border-blue-500/30 text-white font-mono font-bold text-xs focus:outline-none focus:border-blue-400"
              />
            </div>
          ) : (
            <div className="text-purple-300 font-bold text-xs flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-purple-400" />
              <span>Analizando el histórico completo de todas las sesiones registradas en el ciclo</span>
            </div>
          )}

          {/* Pastillas de Fechas con Registros de esta Materia */}
          {recordedDatesForMateria.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 max-w-full overflow-x-auto py-1">
              <span className="text-[10px] text-gray-400 uppercase font-bold shrink-0">
                Fechas con clase ({recordedDatesForMateria.length}):
              </span>
              {recordedDatesForMateria.slice(0, 8).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDateFilterMode('single');
                    setSelectedDate(d);
                  }}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                    dateFilterMode === 'single' && selectedDate === d
                      ? 'bg-emerald-500 text-black font-black shadow-sm'
                      : 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10'
                  }`}
                  title={`Seleccionar fecha ${d}`}
                >
                  {d}
                </button>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* METRICAS CLAVE / KPIS EJECUTIVOS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* KPI 1: Total Alumnos */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Total Alumnos</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-white">{reporteResumen.totalAlumnos}</div>
          <div className="text-[10px] text-gray-400">
            {reporteResumen.grupo !== 'Todos' ? `Grupo ${reporteResumen.grupo}` : 'En esta materia'}
          </div>
        </div>

        {/* KPI 2: Tasa de Asistencia */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 to-black/40 border border-emerald-500/30 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-emerald-400 text-xs font-bold">
            <span>Tasa Asistencia</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-300">
            {reporteResumen.porcentajeAsistencia.toFixed(1)}%
          </div>
          <div className="w-full bg-black/60 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-400 h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, reporteResumen.porcentajeAsistencia)}%` }}
            />
          </div>
        </div>

        {/* KPI 3: Presentes vs Faltas */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Asistencia</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg font-black text-white flex items-center space-x-1.5">
            <span className="text-emerald-400">{reporteResumen.presentes}A</span>
            <span className="text-gray-500">•</span>
            <span className="text-amber-400">{reporteResumen.retardos}R</span>
            <span className="text-gray-500">•</span>
            <span className="text-rose-400">{reporteResumen.faltas}F</span>
          </div>
          <div className="text-[10px] text-gray-400">
            {reporteResumen.justificados > 0 ? `${reporteResumen.justificados} Justificados` : '0 justificados'}
          </div>
        </div>

        {/* KPI 4: Participaciones */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/40 to-black/40 border border-amber-500/30 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-amber-400 text-xs font-bold">
            <span>Participaciones</span>
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-300">
            {reporteResumen.totalParticipacionesFecha}
          </div>
          <div className="text-[10px] text-amber-200/80 font-bold">
            +{reporteResumen.totalPuntosFecha} pts otorgados
          </div>
        </div>

        {/* KPI 5: Calidad de Participación (AP vs Regular vs RP) */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Desglose Pts</span>
            <Award className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xs font-bold text-gray-300 space-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-amber-300">🌟 AP (+10):</span>
              <span className="font-mono text-white">{reporteResumen.participacionesAP}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-cyan-300">🔹 Reg (+7.5):</span>
              <span className="font-mono text-white">{reporteResumen.participacionesRegular}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-orange-300">🔸 RP (+5):</span>
              <span className="font-mono text-white">{reporteResumen.participacionesRP}</span>
            </div>
          </div>
        </div>

        {/* KPI 6: Docente Asignado */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Docente Titular</span>
            <GraduationCap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xs font-extrabold text-white truncate" title={reporteResumen.docenteNombre}>
            {reporteResumen.docenteNombre}
          </div>
          <div className="text-[10px] text-gray-400 truncate">
            {reporteResumen.sedeNombre}
          </div>
        </div>

      </div>

      {/* SECCIÓN DE DESTACADOS: CUADRO DE HONOR Y ALUMNOS AUSENTES */}
      {(topParticipantes.length > 0 || absentStudents.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Cuadro de Honor: Alumnos con mayor participación */}
          {topParticipantes.length > 0 && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/30 to-black/40 border border-amber-500/20 space-y-3">
              <div className="flex items-center space-x-2 text-amber-300 text-xs font-black uppercase tracking-wider">
                <Award className="w-4 h-4 text-amber-400" />
                <span>🏆 Cuadro de Honor de la Sesión ({reporteResumen.fecha})</span>
              </div>

              <div className="space-y-2">
                {topParticipantes.map((top, idx) => (
                  <div
                    key={top.alumnoId}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-amber-500/10 text-xs"
                  >
                    <div className="flex items-center space-x-2.5">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-xs ${
                        idx === 0 ? 'bg-amber-400 text-black' : idx === 1 ? 'bg-slate-300 text-black' : 'bg-amber-700 text-white'
                      }`}>
                        {idx + 1}
                      </span>
                      <div>
                        <div className="font-bold text-white">{top.nombreCompleto}</div>
                        <div className="text-[10px] text-gray-400 font-mono">{top.matricula} • Grupo {top.grupo}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 font-black text-xs">
                        +{top.puntosFecha} pts
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Alumnos en Riesgo por Falta */}
          {absentStudents.length > 0 && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/30 to-black/40 border border-rose-500/20 space-y-3">
              <div className="flex items-center space-x-2 text-rose-300 text-xs font-black uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span>⚠️ Alumnos con Falta Registrada ({absentStudents.length})</span>
              </div>

              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {absentStudents.map((abs) => (
                  <div
                    key={abs.alumnoId}
                    className="flex items-center justify-between p-2 rounded-xl bg-black/40 border border-rose-500/10 text-xs"
                  >
                    <div>
                      <div className="font-bold text-white">{abs.nombreCompleto}</div>
                      <div className="text-[10px] text-gray-400 font-mono">{abs.matricula} • Grupo {abs.grupo}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-300 font-bold text-[10px]">
                      Inasistencia
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* CONTROLES DE LA TABLA: BÚSQUEDA Y FILTROS POR ESTADO */}
      <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-3 text-xs print:hidden">
        
        {/* Input de Búsqueda */}
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, matrícula o nota..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-amber-400"
          />
        </div>

        {/* Filtros rápidos por estado */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          <span className="text-[11px] text-gray-400 font-bold shrink-0">Filtrar:</span>
          
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                : 'bg-black/30 text-gray-400 border-white/10 hover:text-white'
            }`}
          >
            Todos ({reporteResumen.items.length})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('A')}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              statusFilter === 'A'
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                : 'bg-black/30 text-emerald-400/80 border-emerald-500/20 hover:text-emerald-300'
            }`}
          >
            Presentes ({reporteResumen.presentes})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('F')}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              statusFilter === 'F'
                ? 'bg-rose-600 text-white border-rose-500 shadow-sm'
                : 'bg-black/30 text-rose-400/80 border-rose-500/20 hover:text-rose-300'
            }`}
          >
            Faltas ({reporteResumen.faltas})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('con_participacion')}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              statusFilter === 'con_participacion'
                ? 'bg-amber-600 text-white border-amber-500 shadow-sm'
                : 'bg-black/30 text-amber-400/80 border-amber-500/20 hover:text-amber-300'
            }`}
          >
            Con Participación ({reporteResumen.totalParticipacionesFecha})
          </button>
        </div>

      </div>

      {/* BANNER DE AUDITORÍA DE REGISTROS (NAVEGADOR + SUPABASE) */}
      <div className={`p-4 rounded-2xl border text-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 print:hidden ${
        browserAudit.postOct17Count > 0
          ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
          : 'bg-amber-950/30 border-amber-500/40 text-amber-200'
      }`}>
        <div className="space-y-1">
          <div className="font-black flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Auditoría de pases detectados en este navegador + Supabase: {browserAudit.totalAsist} asistencias y {browserAudit.totalPart} participaciones ({browserAudit.firstDate || '—'} al {browserAudit.lastDate || '—'})
            </span>
          </div>
          {browserAudit.postOct17Count > 0 ? (
            <p className="text-[11px] text-emerald-200/90">
              Se detectaron <strong>{browserAudit.postOct17Count} fechas posteriores al 17 oct</strong> ({browserAudit.postOct17Dates.join(', ')}). Ya se incluyen automáticamente en la tabla y en el Excel. Puedes respaldarlas a la nube ahora mismo.
            </p>
          ) : (
            <p className="text-[11px] text-amber-200/90">
              En este navegador y en Supabase solo hay registros hasta el <strong>{browserAudit.lastDate || '17 oct'}</strong> (no aparecen pases posteriores al 17 oct aquí). Si pasaste lista de <strong>octubre a diciembre</strong> en otro navegador (Chrome/Edge), en otro equipo/celular o en <code className="font-mono bg-black/40 px-1 rounded">localhost:3000</code>, abre esta página desde ese mismo navegador para recuperarlos y subirlos a Supabase.
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleBackupBrowserToSupabase}
            disabled={isSyncingCloud || (browserAudit.totalAsist === 0 && browserAudit.totalPart === 0)}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-all cursor-pointer disabled:opacity-50"
            title="Subir a Supabase todos los registros de asistencia y participación guardados en este navegador"
          >
            {isSyncingCloud ? 'Subiendo...' : '☁️ Subir este Navegador a Supabase'}
          </button>

          <button
            type="button"
            onClick={handleExportLocalBackupJson}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs transition-all cursor-pointer"
            title="Descargar respaldo JSON con todas las asistencias guardadas en este navegador"
          >
            💾 Exportar JSON
          </button>

          <label
            className="px-3 py-2 rounded-xl bg-blue-600/40 hover:bg-blue-600/60 border border-blue-400/40 text-blue-100 font-bold text-xs transition-all cursor-pointer"
            title="Importar un archivo JSON exportado desde otro navegador, celular o localhost"
          >
            📂 Importar JSON
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportLocalBackupJson}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* SELECTOR DE VISTA DE TABLA: SÁBANA POR DÍAS DE CLASE (A / AP + %) VS DETALLE DIARIO */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 print:hidden">
        <div className="inline-flex p-1 rounded-2xl bg-black/60 border border-white/10 text-xs font-bold">
          <button
            type="button"
            onClick={() => setTableViewMode('matrix')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center space-x-2 cursor-pointer ${
              tableViewMode === 'matrix'
                ? 'bg-emerald-500 text-black font-black shadow-lg shadow-emerald-500/30'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>📅 Días de Clase (A / AP + Porcentajes)</span>
          </button>
          <button
            type="button"
            onClick={() => setTableViewMode('daily')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center space-x-2 cursor-pointer ${
              tableViewMode === 'daily'
                ? 'bg-cyan-600 text-white font-bold shadow-lg shadow-cyan-600/30'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>📋 Detalle de Sesión Única</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">A = Asistencia</span>
          <span className="px-2 py-0.5 rounded bg-amber-500/25 text-amber-300 border border-amber-500/40">AP = Asistencia + Part.</span>
          <span className="px-2 py-0.5 rounded bg-yellow-400 text-black font-black">APP = 2 Part.</span>
          <span className="px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">R / RP = Retardo</span>
          <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">J = Justificado</span>
          <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">F = Falta</span>
        </div>
      </div>

      {/* TABLA 1: SÁBANA HORIZONTAL POR DÍAS DE CLASE CON LETRAS A / AP Y PORCENTAJES AL FINAL */}
      {tableViewMode === 'matrix' && (
        <div className="bg-[#090E1A] border border-emerald-500/30 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#0C1B33] text-gray-300 uppercase text-[10px] font-black border-b border-emerald-500/30">
                <tr>
                  <th className="p-3 text-center w-10 border-r border-white/10 bg-[#0C1B33]">#</th>
                  <th className="p-3 min-w-[125px] border-r border-white/10 bg-[#0C1B33] whitespace-nowrap">Matrícula</th>
                  <th className="p-3 min-w-[220px] border-r border-white/10 bg-[#0C1B33] whitespace-nowrap">Alumno</th>
                  {impartedMatrixDates.map((d) => (
                    <th key={d} className="p-2 text-center min-w-[62px] border-r border-white/10 whitespace-nowrap text-cyan-200">
                      {formatDateColumnLabel(d)}
                    </th>
                  ))}
                  <th className="p-2.5 text-center bg-emerald-950/50 text-emerald-300 border-r border-white/10">A</th>
                  <th className="p-2.5 text-center bg-amber-950/40 text-amber-300 border-r border-white/10">R</th>
                  <th className="p-2.5 text-center bg-blue-950/40 text-blue-300 border-r border-white/10">J</th>
                  <th className="p-2.5 text-center bg-rose-950/40 text-rose-300 border-r border-white/10">F</th>
                  <th className="p-2.5 text-center bg-amber-950/50 text-amber-200 border-r border-white/10 whitespace-nowrap">Part. (AP)</th>
                  <th className="p-2.5 text-center bg-emerald-500/20 text-emerald-300 border-r border-white/10 whitespace-nowrap">% Asistencia</th>
                  <th className="p-2.5 text-center bg-amber-500/20 text-amber-300 whitespace-nowrap">% Participación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono text-xs">
                {filteredMatrixRows.length === 0 ? (
                  <tr>
                    <td colSpan={impartedMatrixDates.length + 10} className="py-10 text-center text-gray-400 italic">
                      No se encontraron estudiantes para esta materia.
                    </td>
                  </tr>
                ) : (
                  filteredMatrixRows.map((st) => (
                    <tr key={st.id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="p-2.5 text-center text-gray-400 border-r border-white/10 bg-[#090E1A]">{st.num}</td>
                      <td className="p-2.5 text-amber-300 font-bold border-r border-white/10 bg-[#090E1A] whitespace-nowrap">{st.matricula}</td>
                      <td className="p-2.5 font-sans font-bold text-white border-r border-white/10 bg-[#090E1A] whitespace-nowrap">{st.nombre}</td>
                      {impartedMatrixDates.map((d) => {
                        const cell = st.dates[d];
                        const code = (cell?.rawCode || '').toUpperCase();
                        const badgeClass =
                          code === 'APP'
                            ? 'bg-yellow-400 text-black font-black border-yellow-300'
                            : code === 'AP'
                            ? 'bg-amber-500/25 text-amber-300 font-extrabold border-amber-500/50'
                            : code === 'A'
                            ? 'bg-emerald-500/20 text-emerald-300 font-bold border-emerald-500/40'
                            : code === 'RP' || code === 'RPP'
                            ? 'bg-amber-600/30 text-amber-200 font-bold border-amber-500/50'
                            : code === 'R'
                            ? 'bg-yellow-500/20 text-yellow-300 font-bold border-yellow-500/40'
                            : code === 'J'
                            ? 'bg-blue-500/20 text-blue-300 font-bold border-blue-500/40'
                            : code === 'F'
                            ? 'bg-rose-500/20 text-rose-300 font-bold border-rose-500/40'
                            : 'text-gray-600 border-transparent';
                        return (
                          <td key={d} className="p-1.5 text-center border-r border-white/10">
                            {code ? (
                              <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] border ${badgeClass}`}>
                                {code}
                              </span>
                            ) : (
                              <span className="text-gray-600">—</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="p-2.5 text-center text-emerald-300 font-bold bg-emerald-950/20 border-r border-white/10">{st.totalAsistencias}</td>
                      <td className="p-2.5 text-center text-amber-300 bg-amber-950/15 border-r border-white/10">{st.totalRetardos}</td>
                      <td className="p-2.5 text-center text-blue-300 bg-blue-950/15 border-r border-white/10">{st.totalJustificados}</td>
                      <td className="p-2.5 text-center text-rose-300 bg-rose-950/15 border-r border-white/10">{st.totalFaltas}</td>
                      <td className="p-2.5 text-center text-amber-200 font-bold bg-amber-950/20 border-r border-white/10">{st.totalParticipaciones}</td>
                      <td className="p-2.5 text-center font-black bg-emerald-500/10 border-r border-white/10 text-emerald-300">
                        {st.porcentajeAsistencia.toFixed(1)}%
                      </td>
                      <td className="p-2.5 text-center font-black bg-amber-500/10 text-amber-300">
                        {st.porcentajeParticipacion.toFixed(1)}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="bg-[#0C1B33] text-xs font-black border-t border-emerald-500/30">
                <tr>
                  <td colSpan={3} className="p-3 text-right uppercase text-gray-300 border-r border-white/10 bg-[#0C1B33]">
                    Promedio / Totales ({impartedMatrixDates.length} días):
                  </td>
                  {impartedMatrixDates.map((d) => {
                    const ds = courseMatrix.dateStats[d];
                    return (
                      <td key={d} className="p-1.5 text-center text-[10px] border-r border-white/10">
                        {ds?.hasRollCall ? (
                          <>
                            <div className="text-emerald-400">{ds.presentes}A</div>
                            {ds.participaciones > 0 && <div className="text-amber-400 text-[9px]">★{ds.participaciones}</div>}
                          </>
                        ) : (
                          <span className="text-gray-600">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="p-2.5 text-center text-emerald-300 bg-emerald-950/40 border-r border-white/10">{courseMatrix.rows.reduce((s, r) => s + r.totalAsistencias, 0)}</td>
                  <td className="p-2.5 text-center text-amber-300 bg-amber-950/30 border-r border-white/10">{courseMatrix.rows.reduce((s, r) => s + r.totalRetardos, 0)}</td>
                  <td className="p-2.5 text-center text-blue-300 bg-blue-950/30 border-r border-white/10">{courseMatrix.rows.reduce((s, r) => s + r.totalJustificados, 0)}</td>
                  <td className="p-2.5 text-center text-rose-300 bg-rose-950/30 border-r border-white/10">{courseMatrix.rows.reduce((s, r) => s + r.totalFaltas, 0)}</td>
                  <td className="p-2.5 text-center text-amber-200 bg-amber-950/40 border-r border-white/10">{courseMatrix.rows.reduce((s, r) => s + r.totalParticipaciones, 0)}</td>
                  <td className="p-2.5 text-center text-emerald-300 bg-emerald-500/20 border-r border-white/10">{courseMatrix.promedioAsistenciaGlobal.toFixed(1)}%</td>
                  <td className="p-2.5 text-center text-amber-300 bg-amber-500/20">{courseMatrix.promedioParticipacionGlobal.toFixed(1)}%</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* TABLA 2: DETALLADA DE SESIÓN ÚNICA */}
      {tableViewMode === 'daily' && (
      <div className="bg-[#090E1A] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gradient-to-r from-[#0C1B33] to-[#121E38] text-gray-300 font-extrabold uppercase text-[10px] tracking-wider border-b border-white/10">
                <th className="px-4 py-3.5 text-center w-12">#</th>
                <th className="px-4 py-3.5">Matrícula</th>
                <th className="px-4 py-3.5">Estudiante</th>
                <th className="px-4 py-3.5 text-center">Grupo</th>
                <th className="px-4 py-3.5 text-center">Asistencia ({reporteResumen.fecha})</th>
                <th className="px-4 py-3.5 text-center">Participación en Clase</th>
                <th className="px-4 py-3.5 text-center">Pts Sesión</th>
                <th className="px-4 py-3.5 text-center">Histórico Materia</th>
                <th className="px-4 py-3.5">Observaciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-400 space-y-2">
                    <Users className="w-8 h-8 text-gray-500 mx-auto" />
                    <p className="font-bold">No se encontraron estudiantes para los filtros seleccionados.</p>
                    <p className="text-[11px] text-gray-500">Prueba cambiando la fecha o seleccionando otro grupo de la materia.</p>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item, index) => {
                  const isPresent = item.estadoAsistencia === 'A';
                  const isLate = item.estadoAsistencia === 'R';
                  const isAbsent = item.estadoAsistencia === 'F';
                  const isExcused = item.estadoAsistencia === 'J';
                  const hasPart = item.puntosFecha > 0;

                  return (
                    <tr
                      key={item.alumnoId}
                      className={`hover:bg-white/[0.03] transition-colors ${
                        isAbsent ? 'bg-rose-500/[0.02]' : hasPart ? 'bg-amber-500/[0.02]' : ''
                      }`}
                    >
                      {/* # Index */}
                      <td className="px-4 py-3 text-center text-gray-500 font-mono text-[11px]">
                        {index + 1}
                      </td>

                      {/* Matrícula */}
                      <td className="px-4 py-3 font-mono font-bold text-amber-300 text-xs">
                        {item.matricula}
                      </td>

                      {/* Nombre y Avatar */}
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-2.5">
                          {item.fotoUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={item.fotoUrl}
                              alt={item.nombreCompleto}
                              className="w-7 h-7 rounded-full object-cover border border-white/20 shrink-0"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#5B142F] to-[#7D1D41] border border-amber-500/30 flex items-center justify-center font-bold text-[10px] text-white shrink-0">
                              {item.nombreCompleto.charAt(0)}
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-white text-xs">{item.nombreCompleto}</div>
                            <div className="text-[10px] text-gray-400 truncate max-w-[200px]">{item.carrera}</div>
                          </div>
                        </div>
                      </td>

                      {/* Grupo */}
                      <td className="px-4 py-3 text-center">
                        <span className="px-2 py-0.5 rounded-lg bg-black/40 border border-white/10 font-mono text-[11px] text-gray-300 font-bold">
                          {item.grupo}
                        </span>
                      </td>

                      {/* Asistencia del Día */}
                      <td className="px-4 py-3 text-center">
                        {isPresent && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-black text-[11px]">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>Presente (A)</span>
                          </span>
                        )}
                        {isLate && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-black text-[11px]">
                            <Clock className="w-3 h-3 text-amber-400" />
                            <span>Retardo (R)</span>
                          </span>
                        )}
                        {isAbsent && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 font-black text-[11px]">
                            <XCircle className="w-3 h-3 text-rose-400" />
                            <span>Inasistencia (F)</span>
                          </span>
                        )}
                        {isExcused && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 font-black text-[11px]">
                            <AlertCircle className="w-3 h-3 text-sky-400" />
                            <span>Justificado (J)</span>
                          </span>
                        )}
                        {!isPresent && !isLate && !isAbsent && !isExcused && (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-white/5 text-gray-400 text-[10px]">
                            <span>⚪ Sin pase</span>
                          </span>
                        )}

                        {item.horaRegistro && (
                          <div className="text-[9px] text-gray-500 font-mono mt-0.5">
                            {item.horaRegistro} hrs
                          </div>
                        )}
                      </td>

                      {/* Participación del Día */}
                      <td className="px-4 py-3 text-center">
                        {item.tipoParticipacion === 'AP' ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-black text-[11px]">
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            <span>Excelente (AP)</span>
                          </span>
                        ) : item.tipoParticipacion === 'REGULAR' ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-300 font-black text-[11px]">
                            <Sparkles className="w-3 h-3 text-blue-400" />
                            <span>Buena (Reg)</span>
                          </span>
                        ) : item.tipoParticipacion === 'RP' ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-orange-500/20 border border-orange-400/40 text-orange-300 font-black text-[11px]">
                            <AlertCircle className="w-3 h-3 text-orange-400" />
                            <span>Por mejorar (RP)</span>
                          </span>
                        ) : (
                          <span className="text-gray-500 text-[11px]">-</span>
                        )}
                      </td>

                      {/* Puntos Sesión */}
                      <td className="px-4 py-3 text-center font-mono font-black text-xs">
                        {item.puntosFecha > 0 ? (
                          <span className="text-amber-300">+{item.puntosFecha} pts</span>
                        ) : (
                          <span className="text-gray-600">0</span>
                        )}
                      </td>

                      {/* Histórico en la Materia */}
                      <td className="px-4 py-3 text-center">
                        <div className="flex flex-col items-center space-y-0.5">
                          <span className="text-xs font-bold text-gray-300">
                            {item.asistenciasMateriaTotal}A • {item.faltasMateriaTotal}F ({item.porcentajeAsistenciaMateria.toFixed(0)}%)
                          </span>
                          <span className="text-[10px] text-amber-400 font-mono">
                            {item.participacionesMateriaTotal} part. ({item.puntosMateriaTotal} pts)
                          </span>
                        </div>
                      </td>

                      {/* Observaciones */}
                      <td className="px-4 py-3 text-gray-400 text-xs italic max-w-xs truncate" title={item.observaciones}>
                        {item.observaciones || <span className="text-gray-600 not-italic">-</span>}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer con Resumen Final */}
        <div className="p-4 bg-black/60 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
          <div>
            Mostrando <strong>{filteredItems.length}</strong> de <strong>{reporteResumen.items.length}</strong> alumnos evaluados en <strong>{reporteResumen.materia}</strong>.
          </div>
          <div className="flex items-center space-x-3 text-[11px]">
            <span>Tasa del día: <strong className="text-emerald-400">{reporteResumen.porcentajeAsistencia.toFixed(1)}%</strong></span>
            <span>•</span>
            <span>Participaciones: <strong className="text-amber-400">{reporteResumen.totalParticipacionesFecha}</strong></span>
            <span>•</span>
            <span>Puntos: <strong className="text-amber-300">+{reporteResumen.totalPuntosFecha} pts</strong></span>
          </div>
        </div>
      </div>
      )}

    </div>
  );
}
