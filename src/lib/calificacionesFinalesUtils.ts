import * as XLSX from 'xlsx';
import { supabase, type Alumno, type Asistencia, type Participacion } from './db';
import {
  OFFICIAL_GOOGLE_SHEETS_REGISTRY,
  SEMESTER_CLOSING_DATE,
  HOSPEDAJE_STUDENTS_OFFICIAL,
  LAC_STUDENTS_OFFICIAL,
  CIENCIA_DATOS_STUDENTS_OFFICIAL,
  ESTRUCTURA_DATOS_STUDENTS_OFFICIAL,
  NOSQL_STUDENTS_OFFICIAL,
  generateGroupMatrixData,
  namesMatchStudent,
  type CourseGoogleSheetConfig,
} from './googleSheetsSync';

// ============================================================================
// PONDERACIONES OFICIALES DE EVALUACIÓN FINAL UNRC (TOTAL = 100%)
// ============================================================================

export const FINAL_GRADE_WEIGHTS = {
  asistencia: 0.15,          // 15% (automático desde pase de lista)
  participacion: 0.15,       // 15% (automático desde participaciones AP/APP/RP)
  actividadesAula: 0.20,     // 20% (capturable 0 - 10)
  tareas: 0.20,              // 20% (capturable 0 - 10)
  problemaPrototipico: 0.30, // 30% (capturable 0 - 10)
} as const;

export const FINAL_GRADES_STORAGE_KEY = 'unrc_calificaciones_finales_v1';
export const FINAL_GRADES_BY_MATRICULA_KEY = 'unrc_calificaciones_por_matricula_v1';

export interface StudentCapturedGrades {
  asistenciaManual?: number | '';    // opcional 0 - 10 (vacío '' = automático desde pase de lista)
  participacionManual?: number | ''; // opcional 0 - 10 (vacío '' = automático desde participaciones)
  actividadesAula: number | '';      // 0 - 10
  tareas: number | '';               // 0 - 10
  problemaPrototipico: number | '';  // 0 - 10
  updatedAt?: string;
}

export type EditableGradeField =
  | 'asistenciaManual'
  | 'participacionManual'
  | 'actividadesAula'
  | 'tareas'
  | 'problemaPrototipico';

export type CourseCapturedGradesMap = Record<string, StudentCapturedGrades>;
export type AllCoursesCapturedGradesStore = Record<string, CourseCapturedGradesMap>;

export interface FinalGradeRow {
  num: number;
  studentId: string;
  matricula: string;
  nombre: string;
  // Asistencias y Participación (automáticos por defecto, con opción de ajuste manual 0-10)
  asistenciaAutoPct: number;         // 0 - 100 (original del pase de lista)
  asistenciaManual: number | '';     // '' si es automático, o 0 - 10 si se aplicó manual
  porcentajeAsistencia: number;      // 0 - 100 (efectivo)
  califAsistencia: number;           // 0 - 10 (efectivo)
  aporteAsistencia: number;          // 0 - 1.50
  participacionAutoPct: number;      // 0 - 100 (original de participaciones)
  participacionManual: number | '';  // '' si es automático, o 0 - 10 si se aplicó manual
  porcentajeParticipacion: number;   // 0 - 100 (efectivo)
  califParticipacion: number;        // 0 - 10 (efectivo)
  aporteParticipacion: number;       // 0 - 1.50
  // Capturables (0 - 10)
  actividadesAula: number | '';
  aporteActividades: number;         // 0 - 2.00
  tareas: number | '';
  aporteTareas: number;              // 0 - 2.00
  problemaPrototipico: number | '';
  aporteProblema: number;            // 0 - 3.00
  // Resultado final horizontal
  promedioFinal: number;             // 0 - 10.00
  aprobado: boolean;
  capturaCompleta: boolean;
}

/**
 * Clave canónica INMUTABLE por grupo/materia para persistir calificaciones
 * aunque el título de la materia cambie levemente (mayúsculas, acentos o nombre del catálogo).
 */
export function buildCourseGradesStorageKey(materia?: string, grupo?: string, courseId?: string): string {
  const norm = (s?: string) =>
    (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');

  const combined = `${norm(grupo)} ${norm(materia)} ${norm(courseId)}`;

  // Claves canónicas fijas para las 5 materias oficiales UNRC (evita pérdida al cambiar de nombre o pestaña)
  if (combined.includes('phlcdn_201') || combined.includes('ciencia_de_datos') || combined.includes('programacion_para_la_ciencia') || combined.includes('programacion_web')) {
    return 'phlcdn_201_tij';
  }
  if (combined.includes('phlcdn_301') || combined.includes('estructura')) {
    return 'phlcdn_301_tij';
  }
  if (combined.includes('phlcdn_401') || combined.includes('nosql')) {
    return 'phlcdn_401_tij';
  }
  if (combined.includes('phltur') || combined.includes('hospedaje') || combined.includes('turismo')) {
    return 'phltur_201_tij';
  }
  if (combined.includes('phlac') || combined.includes('203') || combined.includes('matemat')) {
    return 'phlac_203_tij';
  }

  const g = norm(grupo);
  if (g && g !== 'grupo_unrc') return g;
  const m = norm(materia);
  if (m) return m;
  return norm(courseId) || 'curso_general';
}

export function loadAllCapturedGradesStore(): AllCoursesCapturedGradesStore {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(FINAL_GRADES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function loadFlatGradesByMatricula(): CourseCapturedGradesMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(FINAL_GRADES_BY_MATRICULA_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function hasAnyScore(g?: StudentCapturedGrades): boolean {
  if (!g) return false;
  return (
    (g.asistenciaManual !== undefined && g.asistenciaManual !== '') ||
    (g.participacionManual !== undefined && g.participacionManual !== '') ||
    g.actividadesAula !== '' ||
    g.tareas !== '' ||
    g.problemaPrototipico !== ''
  );
}

function pickBestGrade(
  current: StudentCapturedGrades | undefined,
  candidate: StudentCapturedGrades | undefined
): StudentCapturedGrades | undefined {
  if (!candidate) return current;
  const curHas = hasAnyScore(current);
  const canHas = hasAnyScore(candidate);
  const tCur = current?.updatedAt ? new Date(current.updatedAt).getTime() : 0;
  const tCan = candidate.updatedAt ? new Date(candidate.updatedAt).getTime() : 0;
  if (!canHas && tCan === 0) return current;
  if (!current) return canHas ? candidate : undefined;
  if (!curHas && tCur === 0) return candidate;
  if (tCan > tCur) return candidate;
  if (tCur > tCan) return current;
  return canHas && !curHas ? candidate : current;
}

/**
 * Carga y RECUPERA automáticamente las calificaciones de un curso buscando en:
 * 1) La clave canónica del curso
 * 2) TODAS las claves históricas de unrc_calificaciones_finales_v1 (por si cambió el nombre de la materia)
 * 3) El índice plano por matrícula (unrc_calificaciones_por_matricula_v1)
 */
export function loadCourseCapturedGrades(
  courseStorageKey: string,
  students?: Array<{ id: string; student_code: string; name?: string }>
): CourseCapturedGradesMap {
  const store = loadAllCapturedGradesStore();
  const flat = loadFlatGradesByMatricula();
  const result: CourseCapturedGradesMap = { ...(store[courseStorageKey] || {}) };

  // Si tenemos la lista de alumnos del grupo, escanear TODAS las claves guardadas para recuperar cualquier calificación previa
  if (students && students.length > 0) {
    students.forEach((st) => {
      let best: StudentCapturedGrades | undefined = result[st.student_code] || result[st.id];

      // 1. Revisar índice plano por matrícula / id
      best = pickBestGrade(best, flat[st.student_code]);
      best = pickBestGrade(best, flat[st.id]);

      // 2. Escanear todas las claves previas del store por si se guardó bajo otro nombre de materia
      Object.values(store).forEach((courseMap) => {
        if (!courseMap || typeof courseMap !== 'object') return;
        best = pickBestGrade(best, courseMap[st.student_code]);
        best = pickBestGrade(best, courseMap[st.id]);
      });

      if (best && hasAnyScore(best)) {
        result[st.student_code] = best;
      }
    });
  }

  return result;
}

/**
 * Guarda calificaciones haciendo MERGE seguro (nunca borra alumnos previos ni sobreescribe con vacío)
 * tanto en la clave canónica del curso como en el índice plano por matrícula.
 */
export function saveCourseCapturedGrades(
  courseStorageKey: string,
  courseGrades: CourseCapturedGradesMap
): void {
  if (typeof window === 'undefined') return;
  const store = loadAllCapturedGradesStore();
  const existingCourse = store[courseStorageKey] || {};
  const mergedCourse: CourseCapturedGradesMap = { ...existingCourse };

  const flat = loadFlatGradesByMatricula();

  Object.entries(courseGrades).forEach(([studentKey, gradeObj]) => {
    if (!gradeObj) return;
    mergedCourse[studentKey] = gradeObj;
    if (hasAnyScore(gradeObj) || (flat[studentKey] && gradeObj.updatedAt)) {
      flat[studentKey] = gradeObj;
    }
  });

  store[courseStorageKey] = mergedCourse;
  localStorage.setItem(FINAL_GRADES_STORAGE_KEY, JSON.stringify(store));
  localStorage.setItem(FINAL_GRADES_BY_MATRICULA_KEY, JSON.stringify(flat));
}

/**
 * Persiste el store completo de calificaciones finales en Supabase (dentro de metadatos de DOC-UNRC-03)
 * para que NUNCA se pierdan entre dispositivos, navegadores o recargas.
 */
export async function syncFinalGradesToSupabase(): Promise<boolean> {
  if (!supabase || typeof window === 'undefined') return false;
  try {
    const store = loadAllCapturedGradesStore();
    const flat = loadFlatGradesByMatricula();
    const hasData = Object.keys(store).length > 0 || Object.keys(flat).length > 0;
    if (!hasData) return false;

    const { data: docRows, error } = await supabase
      .from('docentes')
      .select('id, departamento')
      .eq('num_empleado', 'DOC-UNRC-03')
      .limit(1);

    if (error || !docRows || docRows.length === 0) return false;
    const doc = docRows[0];
    const rawDept = String(doc.departamento || '');
    const parts = rawDept.split('@@UNRC_DOC_META@@');
    const baseDept = parts[0].trim();
    let meta: any = {};
    if (parts[1]) {
      try {
        meta = JSON.parse(parts[1]);
      } catch {
        meta = {};
      }
    }

    // Fusionar con lo que ya existía en la nube sin borrar nunca registros previos
    const cloudStore: AllCoursesCapturedGradesStore = meta.calificaciones_finales || {};
    const mergedStore: AllCoursesCapturedGradesStore = { ...cloudStore };
    Object.entries(store).forEach(([cKey, cMap]) => {
      mergedStore[cKey] = { ...(mergedStore[cKey] || {}), ...cMap };
    });

    const cloudFlat: CourseCapturedGradesMap = meta.calificaciones_por_matricula || {};
    const mergedFlat: CourseCapturedGradesMap = { ...cloudFlat };
    Object.entries(flat).forEach(([sKey, gObj]) => {
      const best = pickBestGrade(mergedFlat[sKey], gObj);
      if (best) mergedFlat[sKey] = best;
    });

    meta.calificaciones_finales = mergedStore;
    meta.calificaciones_por_matricula = mergedFlat;

    const encodedDept = `${baseDept}\n@@UNRC_DOC_META@@${JSON.stringify(meta)}`;
    const { error: updErr } = await supabase
      .from('docentes')
      .update({ departamento: encodedDept })
      .eq('id', doc.id);

    return !updErr;
  } catch (err) {
    console.warn('syncFinalGradesToSupabase notice:', err);
    return false;
  }
}

/**
 * Descarga y fusiona calificaciones finales guardadas en Supabase hacia localStorage
 * (respetando siempre la versión más reciente y sin borrar datos locales).
 */
export async function pullFinalGradesFromSupabase(): Promise<boolean> {
  if (!supabase || typeof window === 'undefined') return false;
  try {
    const { data: docRows, error } = await supabase
      .from('docentes')
      .select('departamento')
      .eq('num_empleado', 'DOC-UNRC-03')
      .limit(1);

    if (error || !docRows || docRows.length === 0) return false;
    const rawDept = String(docRows[0].departamento || '');
    if (!rawDept.includes('@@UNRC_DOC_META@@')) return false;
    const meta = JSON.parse(rawDept.split('@@UNRC_DOC_META@@')[1]);

    const cloudStore: AllCoursesCapturedGradesStore = meta.calificaciones_finales || {};
    const cloudFlat: CourseCapturedGradesMap = meta.calificaciones_por_matricula || {};

    const localStore = loadAllCapturedGradesStore();
    const localFlat = loadFlatGradesByMatricula();

    let changed = false;
    Object.entries(cloudStore).forEach(([cKey, cMap]) => {
      if (!localStore[cKey]) localStore[cKey] = {};
      Object.entries(cMap || {}).forEach(([sKey, gObj]) => {
        const best = pickBestGrade(localStore[cKey][sKey], gObj);
        if (best && best !== localStore[cKey][sKey]) {
          localStore[cKey][sKey] = best;
          changed = true;
        }
      });
    });

    Object.entries(cloudFlat).forEach(([sKey, gObj]) => {
      const best = pickBestGrade(localFlat[sKey], gObj);
      if (best && best !== localFlat[sKey]) {
        localFlat[sKey] = best;
        changed = true;
      }
    });

    if (changed) {
      localStorage.setItem(FINAL_GRADES_STORAGE_KEY, JSON.stringify(localStore));
      localStorage.setItem(FINAL_GRADES_BY_MATRICULA_KEY, JSON.stringify(localFlat));
    }
    return changed;
  } catch (err) {
    console.warn('pullFinalGradesFromSupabase notice:', err);
    return false;
  }
}

export function parseScoreInput(raw: string): number | '' {
  const trimmed = raw.trim().replace(',', '.');
  if (trimmed === '') return '';
  const num = parseFloat(trimmed);
  if (Number.isNaN(num)) return '';
  // Si el docente escribe un número de 11 a 100 (escala 100), lo convertimos suavemente o lo limitamos a 10
  const clamped = Math.max(0, Math.min(10, Math.round(num * 100) / 100));
  return clamped;
}

export function calculateStudentFinalGrade(params: {
  num: number;
  studentId: string;
  matricula: string;
  nombre: string;
  porcentajeAsistencia: number;
  porcentajeParticipacion: number;
  captured?: StudentCapturedGrades;
}): FinalGradeRow {
  const {
    num,
    studentId,
    matricula,
    nombre,
    porcentajeAsistencia,
    porcentajeParticipacion,
    captured,
  } = params;

  const asistManualVal =
    captured?.asistenciaManual !== undefined && captured?.asistenciaManual !== ''
      ? Number(captured.asistenciaManual)
      : '';
  const partManualVal =
    captured?.participacionManual !== undefined && captured?.participacionManual !== ''
      ? Number(captured.participacionManual)
      : '';

  const effectivePorcentajeAsistencia =
    asistManualVal !== '' ? Math.round(asistManualVal * 10 * 10) / 10 : porcentajeAsistencia;
  const effectivePorcentajeParticipacion =
    partManualVal !== '' ? Math.round(partManualVal * 10 * 10) / 10 : porcentajeParticipacion;

  const califAsistencia =
    asistManualVal !== '' ? asistManualVal : Math.round((porcentajeAsistencia / 10) * 100) / 100;
  const califParticipacion =
    partManualVal !== '' ? partManualVal : Math.round((porcentajeParticipacion / 10) * 100) / 100;

  const actVal = captured?.actividadesAula !== undefined && captured?.actividadesAula !== '' ? Number(captured.actividadesAula) : '';
  const tarVal = captured?.tareas !== undefined && captured?.tareas !== '' ? Number(captured.tareas) : '';
  const probVal = captured?.problemaPrototipico !== undefined && captured?.problemaPrototipico !== '' ? Number(captured.problemaPrototipico) : '';

  const aporteAsistencia = Math.round(califAsistencia * FINAL_GRADE_WEIGHTS.asistencia * 100) / 100;
  const aporteParticipacion = Math.round(califParticipacion * FINAL_GRADE_WEIGHTS.participacion * 100) / 100;
  const aporteActividades = Math.round((actVal === '' ? 0 : actVal) * FINAL_GRADE_WEIGHTS.actividadesAula * 100) / 100;
  const aporteTareas = Math.round((tarVal === '' ? 0 : tarVal) * FINAL_GRADE_WEIGHTS.tareas * 100) / 100;
  const aporteProblema = Math.round((probVal === '' ? 0 : probVal) * FINAL_GRADE_WEIGHTS.problemaPrototipico * 100) / 100;

  const promedioFinal = Math.min(
    10,
    Math.round(
      (califAsistencia * FINAL_GRADE_WEIGHTS.asistencia +
        califParticipacion * FINAL_GRADE_WEIGHTS.participacion +
        (actVal === '' ? 0 : actVal) * FINAL_GRADE_WEIGHTS.actividadesAula +
        (tarVal === '' ? 0 : tarVal) * FINAL_GRADE_WEIGHTS.tareas +
        (probVal === '' ? 0 : probVal) * FINAL_GRADE_WEIGHTS.problemaPrototipico) *
        100
    ) / 100
  );

  return {
    num,
    studentId,
    matricula,
    nombre,
    asistenciaAutoPct: porcentajeAsistencia,
    asistenciaManual: asistManualVal,
    porcentajeAsistencia: effectivePorcentajeAsistencia,
    califAsistencia,
    aporteAsistencia,
    participacionAutoPct: porcentajeParticipacion,
    participacionManual: partManualVal,
    porcentajeParticipacion: effectivePorcentajeParticipacion,
    califParticipacion,
    aporteParticipacion,
    actividadesAula: actVal,
    aporteActividades,
    tareas: tarVal,
    aporteTareas,
    problemaPrototipico: probVal,
    aporteProblema,
    promedioFinal,
    aprobado: promedioFinal >= 6.0,
    capturaCompleta: actVal !== '' && tarVal !== '' && probVal !== '',
  };
}

/**
 * Construye una hoja XLSX horizontal de Calificación Final con fórmulas dinámicas
 * 100% compatible con Excel y Google Sheets.
 */
export function buildCourseFinalGradesWorksheet(params: {
  courseMateria: string;
  courseGrupo: string;
  carrera?: string;
  docenteNombre?: string;
  ciclo?: string;
  rows: FinalGradeRow[];
}): XLSX.WorkSheet {
  const {
    courseMateria,
    courseGrupo,
    carrera = 'Licenciatura Oficial UNRC',
    docenteNombre = 'Dr. Adrian Silva',
    ciclo = '2026-2',
    rows,
  } = params;

  const sheetData: any[][] = [
    ['UNIVERSIDAD NACIONAL ROSARIO CASTELLANOS (UNRC) — CAMPUS TIJUANA'],
    ['ACTA HORIZONTAL DE CALIFICACIÓN FINAL POR ASIGNATURA'],
    [
      `Materia: ${courseMateria}`,
      `Grupo: ${courseGrupo}`,
      `Carrera: ${carrera}`,
      `Docente: ${docenteNombre}`,
      `Ciclo: ${ciclo}`,
      `Emisión: ${new Date().toLocaleDateString('es-MX')}`,
    ],
    [
      'PONDERACIÓN OFICIAL (ESCALA 0 - 10):   Asistencias 15%   +   Participación 15%   +   Actividades en Aula 20%   +   Tareas 20%   +   Problema Prototípico 30%   =   100%',
    ],
    [
      'No.',
      'Matrícula',
      'Nombre del Alumno',
      '% Asistencia',
      'Asistencias (15%)',
      '% Participación',
      'Participación (15%)',
      'Actividades Aula (0-10)',
      'Aporte Act. (20%)',
      'Tareas (0-10)',
      'Aporte Tareas (20%)',
      'Problema Prototípico (0-10)',
      'Aporte Prob. (30%)',
      'Promedio Final (0-10)',
      'Estatus',
    ],
  ];

  const firstStudentRow = 6;
  rows.forEach((r) => {
    sheetData.push([
      r.num,
      r.matricula,
      r.nombre,
      r.porcentajeAsistencia / 100,
      r.aporteAsistencia,
      r.porcentajeParticipacion / 100,
      r.aporteParticipacion,
      r.actividadesAula === '' ? 0 : r.actividadesAula,
      r.aporteActividades,
      r.tareas === '' ? 0 : r.tareas,
      r.aporteTareas,
      r.problemaPrototipico === '' ? 0 : r.problemaPrototipico,
      r.aporteProblema,
      r.promedioFinal,
      r.aprobado ? 'APROBADO' : 'REPROBADO',
    ]);
  });

  const lastStudentRow = firstStudentRow + rows.length - 1;
  const totalsRow = lastStudentRow + 1;

  const avg = (vals: number[]) => (vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0);
  sheetData.push([
    '',
    'PROMEDIO GRUPO',
    `Total Alumnos: ${rows.length}`,
    avg(rows.map((r) => r.porcentajeAsistencia / 100)),
    avg(rows.map((r) => r.aporteAsistencia)),
    avg(rows.map((r) => r.porcentajeParticipacion / 100)),
    avg(rows.map((r) => r.aporteParticipacion)),
    avg(rows.map((r) => (r.actividadesAula === '' ? 0 : r.actividadesAula))),
    avg(rows.map((r) => r.aporteActividades)),
    avg(rows.map((r) => (r.tareas === '' ? 0 : r.tareas))),
    avg(rows.map((r) => r.aporteTareas)),
    avg(rows.map((r) => (r.problemaPrototipico === '' ? 0 : r.problemaPrototipico))),
    avg(rows.map((r) => r.aporteProblema)),
    avg(rows.map((r) => r.promedioFinal)),
    `${rows.filter((r) => r.aprobado).length}/${rows.length} Aprobados`,
  ]);

  const ws = XLSX.utils.aoa_to_sheet(sheetData);

  // Inyectar fórmulas dinámicas compatibles con Excel y Google Sheets
  if (rows.length > 0) {
    rows.forEach((r, idx) => {
      const rowNum = firstStudentRow + idx;
      ws[`D${rowNum}`] = { t: 'n', v: r.porcentajeAsistencia / 100, z: '0.0%' };
      ws[`E${rowNum}`] = { t: 'n', v: r.aporteAsistencia, f: `ROUND((D${rowNum}*10)*0.15,2)`, z: '0.00' };
      ws[`F${rowNum}`] = { t: 'n', v: r.porcentajeParticipacion / 100, z: '0.0%' };
      ws[`G${rowNum}`] = { t: 'n', v: r.aporteParticipacion, f: `ROUND((F${rowNum}*10)*0.15,2)`, z: '0.00' };
      ws[`H${rowNum}`] = { t: 'n', v: r.actividadesAula === '' ? 0 : r.actividadesAula, z: '0.0' };
      ws[`I${rowNum}`] = { t: 'n', v: r.aporteActividades, f: `ROUND(H${rowNum}*0.20,2)`, z: '0.00' };
      ws[`J${rowNum}`] = { t: 'n', v: r.tareas === '' ? 0 : r.tareas, z: '0.0' };
      ws[`K${rowNum}`] = { t: 'n', v: r.aporteTareas, f: `ROUND(J${rowNum}*0.20,2)`, z: '0.00' };
      ws[`L${rowNum}`] = { t: 'n', v: r.problemaPrototipico === '' ? 0 : r.problemaPrototipico, z: '0.0' };
      ws[`M${rowNum}`] = { t: 'n', v: r.aporteProblema, f: `ROUND(L${rowNum}*0.30,2)`, z: '0.00' };
      ws[`N${rowNum}`] = {
        t: 'n',
        v: r.promedioFinal,
        f: `ROUND(E${rowNum}+G${rowNum}+I${rowNum}+K${rowNum}+M${rowNum},2)`,
        z: '0.00',
      };
      ws[`O${rowNum}`] = {
        t: 's',
        v: r.aprobado ? 'APROBADO' : 'REPROBADO',
        f: `IF(N${rowNum}>=6,"APROBADO","REPROBADO")`,
      };
    });

    // Fórmulas de promedio del grupo en la última fila
    ws[`D${totalsRow}`] = { t: 'n', v: avg(rows.map((r) => r.porcentajeAsistencia / 100)), f: `AVERAGE(D${firstStudentRow}:D${lastStudentRow})`, z: '0.0%' };
    ws[`E${totalsRow}`] = { t: 'n', v: avg(rows.map((r) => r.aporteAsistencia)), f: `AVERAGE(E${firstStudentRow}:E${lastStudentRow})`, z: '0.00' };
    ws[`F${totalsRow}`] = { t: 'n', v: avg(rows.map((r) => r.porcentajeParticipacion / 100)), f: `AVERAGE(F${firstStudentRow}:F${lastStudentRow})`, z: '0.0%' };
    ws[`G${totalsRow}`] = { t: 'n', v: avg(rows.map((r) => r.aporteParticipacion)), f: `AVERAGE(G${firstStudentRow}:G${lastStudentRow})`, z: '0.00' };
    ws[`H${totalsRow}`] = { t: 'n', v: avg(rows.map((r) => (r.actividadesAula === '' ? 0 : r.actividadesAula))), f: `AVERAGE(H${firstStudentRow}:H${lastStudentRow})`, z: '0.0' };
    ws[`I${totalsRow}`] = { t: 'n', v: avg(rows.map((r) => r.aporteActividades)), f: `AVERAGE(I${firstStudentRow}:I${lastStudentRow})`, z: '0.00' };
    ws[`J${totalsRow}`] = { t: 'n', v: avg(rows.map((r) => (r.tareas === '' ? 0 : r.tareas))), f: `AVERAGE(J${firstStudentRow}:J${lastStudentRow})`, z: '0.0' };
    ws[`K${totalsRow}`] = { t: 'n', v: avg(rows.map((r) => r.aporteTareas)), f: `AVERAGE(K${firstStudentRow}:K${lastStudentRow})`, z: '0.00' };
    ws[`L${totalsRow}`] = { t: 'n', v: avg(rows.map((r) => (r.problemaPrototipico === '' ? 0 : r.problemaPrototipico))), f: `AVERAGE(L${firstStudentRow}:L${lastStudentRow})`, z: '0.0' };
    ws[`M${totalsRow}`] = { t: 'n', v: avg(rows.map((r) => r.aporteProblema)), f: `AVERAGE(M${firstStudentRow}:M${lastStudentRow})`, z: '0.00' };
    ws[`N${totalsRow}`] = { t: 'n', v: avg(rows.map((r) => r.promedioFinal)), f: `AVERAGE(N${firstStudentRow}:N${lastStudentRow})`, z: '0.00' };
  }

  ws['!cols'] = [
    { wch: 5 },  // No.
    { wch: 16 }, // Matrícula
    { wch: 36 }, // Nombre
    { wch: 14 }, // % Asistencia
    { wch: 17 }, // Asist 15%
    { wch: 16 }, // % Participación
    { wch: 18 }, // Part 15%
    { wch: 22 }, // Actividades Aula
    { wch: 17 }, // Aporte Act 20%
    { wch: 14 }, // Tareas
    { wch: 18 }, // Aporte Tareas 20%
    { wch: 25 }, // Problema Prototípico
    { wch: 18 }, // Aporte Prob 30%
    { wch: 20 }, // Promedio Final
    { wch: 15 }, // Estatus
  ];

  return ws;
}

export function exportCourseFinalGradesExcel(params: {
  courseMateria: string;
  courseGrupo: string;
  carrera?: string;
  docenteNombre?: string;
  ciclo?: string;
  rows: FinalGradeRow[];
}): void {
  const wb = XLSX.utils.book_new();
  const ws = buildCourseFinalGradesWorksheet(params);
  XLSX.utils.book_append_sheet(wb, ws, 'Calificacion Final');
  const cleanG = params.courseGrupo.replace(/[^a-zA-Z0-9]/g, '_');
  const cleanM = params.courseMateria.slice(0, 22).replace(/[^a-zA-Z0-9]/g, '_');
  XLSX.writeFile(wb, `Calificacion_Final_${cleanG}_${cleanM}_UNRC.xlsx`);
}

export function buildFinalGradesCopyableTSV(rows: FinalGradeRow[]): string {
  const headers = [
    'No.',
    'Matrícula',
    'Nombre del Alumno',
    '% Asistencia',
    'Asistencias (15%)',
    '% Participación',
    'Participación (15%)',
    'Actividades Aula (0-10)',
    'Aporte Act. (20%)',
    'Tareas (0-10)',
    'Aporte Tareas (20%)',
    'Problema Prototípico (0-10)',
    'Aporte Prob. (30%)',
    'Promedio Final (0-10)',
    'Estatus',
  ];
  const lines = [headers.join('\t')];
  rows.forEach((r) => {
    lines.push(
      [
        r.num,
        r.matricula,
        r.nombre,
        `${r.porcentajeAsistencia.toFixed(1)}%`,
        r.aporteAsistencia.toFixed(2),
        `${r.porcentajeParticipacion.toFixed(1)}%`,
        r.aporteParticipacion.toFixed(2),
        r.actividadesAula === '' ? 0 : r.actividadesAula,
        r.aporteActividades.toFixed(2),
        r.tareas === '' ? 0 : r.tareas,
        r.aporteTareas.toFixed(2),
        r.problemaPrototipico === '' ? 0 : r.problemaPrototipico,
        r.aporteProblema.toFixed(2),
        r.promedioFinal.toFixed(2),
        r.aprobado ? 'APROBADO' : 'REPROBADO',
      ].join('\t')
    );
  });
  return lines.join('\n');
}

/**
 * Genera y descarga un libro .xlsx consolidado con la Calificación Final (15/15/20/20/30)
 * de TODAS las 5 materias impartidas (1 pestaña por materia + Resumen General).
 */
export function exportAllCoursesFinalGradesWorkbook(params: {
  allAlumnos: Alumno[];
  allAsistencias: Asistencia[];
  allParticipaciones: Participacion[];
  docenteNombre?: string;
  ciclo?: string;
}): { filename: string; coursesCount: number } {
  const {
    allAlumnos,
    allAsistencias,
    allParticipaciones,
    docenteNombre = 'Dr. Adrian Silva',
    ciclo = '2026-2',
  } = params;

  const wb = XLSX.utils.book_new();
  const norm = (s?: string) =>
    (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  const tabNames: Record<string, string> = {
    lac_matematicas: '1. Calif Matematicas',
    hospedaje: '2. Calif Hospedaje',
    ciencia_datos: '3. Calif Prog Ciencia',
    estructura_datos: '4. Calif Est Datos',
    nosql: '5. Calif BD NoSQL',
  };

  const orderedIds = ['lac_matematicas', 'hospedaje', 'ciencia_datos', 'estructura_datos', 'nosql'];
  const orderedCourses = orderedIds
    .map((id) => OFFICIAL_GOOGLE_SHEETS_REGISTRY.find((c) => c.id === id))
    .filter((c): c is CourseGoogleSheetConfig => Boolean(c));

  const summaryRows: any[][] = [
    ['UNIVERSIDAD NACIONAL ROSARIO CASTELLANOS (UNRC) — CAMPUS TIJUANA'],
    ['CONSOLIDADO DE CALIFICACIONES FINALES — TODAS LAS MATERIAS'],
    [`Docente: ${docenteNombre}`, `Ciclo: ${ciclo}`, 'Ponderación: Asist 15% | Part 15% | Act. Aula 20% | Tareas 20% | Prob. Prototípico 30%'],
    [],
    [
      'No.',
      'Materia',
      'Grupo',
      'Alumnos',
      'Prom. % Asistencia',
      'Prom. % Participación',
      'Promedio Final Grupo (0-10)',
      'Aprobados',
      'Reprobados',
      'Pestaña',
    ],
  ];

  const sheetsToAppend: Array<{ name: string; ws: XLSX.WorkSheet }> = [];

  orderedCourses.forEach((config, idx) => {
    const grpNorm = norm(config.grupo);
    const rawGroupAlumnos = allAlumnos.filter((a) => {
      const ag = norm(a.grupo);
      return ag === grpNorm || config.grupoKeywords.some((k) => ag.includes(norm(k)));
    });
    const realAlumnos = rawGroupAlumnos.filter((a) => !/^(LAC|TUR|LCDN)-2026-\d+$/i.test(a.matricula || ''));
    const studentsList: Array<{ id: string; name: string; student_code: string }> = [];
    const pushUnique = (st: { id: string; name: string; student_code: string }) => {
      if (!studentsList.some((x) => x.student_code === st.student_code || namesMatchStudent(x.name, st.name))) {
        studentsList.push(st);
      }
    };
    realAlumnos.forEach((a) =>
      pushUnique({
        id: a.id,
        name: `${a.nombre} ${a.apellido_paterno} ${a.apellido_materno || ''}`.trim(),
        student_code: a.matricula,
      })
    );
    if (config.id === 'lac_matematicas') {
      LAC_STUDENTS_OFFICIAL.forEach((s) =>
        pushUnique({ id: `al-lac-${s.matricula.toLowerCase()}`, name: `${s.nombre} ${s.apellidoPaterno} ${s.apellidoMaterno}`.trim(), student_code: s.matricula })
      );
    } else if (config.id === 'hospedaje') {
      HOSPEDAJE_STUDENTS_OFFICIAL.forEach((s) =>
        pushUnique({ id: `al-tur-${s.matricula.toLowerCase()}`, name: `${s.nombre} ${s.apellidoPaterno} ${s.apellidoMaterno}`.trim(), student_code: s.matricula })
      );
    } else if (config.id === 'ciencia_datos') {
      CIENCIA_DATOS_STUDENTS_OFFICIAL.forEach((s) =>
        pushUnique({ id: `al-lcdn201-${s.matricula.toLowerCase()}`, name: `${s.nombre} ${s.apellidoPaterno} ${s.apellidoMaterno}`.trim(), student_code: s.matricula })
      );
    } else if (config.id === 'estructura_datos') {
      ESTRUCTURA_DATOS_STUDENTS_OFFICIAL.forEach((s) =>
        pushUnique({ id: `al-lcdn301-${s.matricula.toLowerCase()}`, name: `${s.nombre} ${s.apellidoPaterno} ${s.apellidoMaterno}`.trim(), student_code: s.matricula })
      );
    } else if (config.id === 'nosql') {
      NOSQL_STUDENTS_OFFICIAL.forEach((s) =>
        pushUnique({ id: `al-lcdn401-${s.matricula.toLowerCase()}`, name: `${s.nombre} ${s.apellidoPaterno} ${s.apellidoMaterno}`.trim(), student_code: s.matricula })
      );
    }
    studentsList.sort((a, b) => a.name.localeCompare(b.name, 'es'));

    const matrix = generateGroupMatrixData({
      students: studentsList,
      dates: config.classDates,
      asistencias: allAsistencias,
      participaciones: allParticipaciones,
      courseId: config.id,
      materia: config.materia,
      grupo: config.grupo,
      closingDate: SEMESTER_CLOSING_DATE,
    });

    // Buscar calificaciones capturadas para esta materia usando recuperación cruzada + índice por matrícula
    const primaryKey = buildCourseGradesStorageKey(config.materia, config.grupo, config.id);
    const courseCaptured = loadCourseCapturedGrades(primaryKey, studentsList);

    const gradeRows: FinalGradeRow[] = matrix.rows.map((mr) => {
      const captured = courseCaptured[mr.matricula] || courseCaptured[mr.id];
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

    const tabName = tabNames[config.id] || config.grupo.slice(0, 31);
    const ws = buildCourseFinalGradesWorksheet({
      courseMateria: config.materia,
      courseGrupo: config.grupo,
      carrera: config.carrera,
      docenteNombre,
      ciclo,
      rows: gradeRows,
    });
    sheetsToAppend.push({ name: tabName, ws });

    const avgFinal = gradeRows.length > 0 ? gradeRows.reduce((s, r) => s + r.promedioFinal, 0) / gradeRows.length : 0;
    const aprobados = gradeRows.filter((r) => r.aprobado).length;

    summaryRows.push([
      idx + 1,
      config.materia,
      config.grupo,
      gradeRows.length,
      `${matrix.promedioAsistenciaGlobal.toFixed(1)}%`,
      `${matrix.promedioParticipacionGlobal.toFixed(1)}%`,
      Number(avgFinal.toFixed(2)),
      aprobados,
      gradeRows.length - aprobados,
      tabName,
    ]);
  });

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [
    { wch: 5 }, { wch: 38 }, { wch: 18 }, { wch: 10 }, { wch: 18 }, { wch: 20 }, { wch: 24 }, { wch: 12 }, { wch: 12 }, { wch: 24 },
  ];

  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen Calificaciones');
  sheetsToAppend.forEach(({ name, ws }) => XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31)));

  const filename = `Calificaciones_Finales_UNRC_Todas_Materias_${SEMESTER_CLOSING_DATE}.xlsx`;
  XLSX.writeFile(wb, filename);
  return { filename, coursesCount: sheetsToAppend.length };
}
