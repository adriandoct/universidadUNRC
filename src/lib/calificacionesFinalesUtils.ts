import * as XLSX from 'xlsx';
import type { Alumno, Asistencia, Participacion } from './db';
import {
  OFFICIAL_GOOGLE_SHEETS_REGISTRY,
  SEMESTER_CLOSING_DATE,
  HOSPEDAJE_STUDENTS_OFFICIAL,
  LAC_STUDENTS_OFFICIAL,
  CIENCIA_DATOS_STUDENTS_OFFICIAL,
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

export interface StudentCapturedGrades {
  actividadesAula: number | '';      // 0 - 10
  tareas: number | '';               // 0 - 10
  problemaPrototipico: number | '';  // 0 - 10
  updatedAt?: string;
}

export type CourseCapturedGradesMap = Record<string, StudentCapturedGrades>;
export type AllCoursesCapturedGradesStore = Record<string, CourseCapturedGradesMap>;

export interface FinalGradeRow {
  num: number;
  studentId: string;
  matricula: string;
  nombre: string;
  // Automáticos (desde matriz de asistencia/participación)
  porcentajeAsistencia: number;      // 0 - 100
  califAsistencia: number;           // 0 - 10
  aporteAsistencia: number;          // 0 - 1.50
  porcentajeParticipacion: number;   // 0 - 100
  califParticipacion: number;        // 0 - 10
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
 * Clave canónica por materia/grupo para persistir calificaciones independientemente de variantes de ID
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

  const g = norm(grupo);
  const m = norm(materia);
  if (g && m) return `${g}__${m}`;
  if (g) return g;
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

export function loadCourseCapturedGrades(courseStorageKey: string): CourseCapturedGradesMap {
  const store = loadAllCapturedGradesStore();
  return store[courseStorageKey] || {};
}

export function saveCourseCapturedGrades(
  courseStorageKey: string,
  courseGrades: CourseCapturedGradesMap
): void {
  if (typeof window === 'undefined') return;
  const store = loadAllCapturedGradesStore();
  store[courseStorageKey] = courseGrades;
  localStorage.setItem(FINAL_GRADES_STORAGE_KEY, JSON.stringify(store));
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

  const califAsistencia = Math.round((porcentajeAsistencia / 10) * 100) / 100;
  const califParticipacion = Math.round((porcentajeParticipacion / 10) * 100) / 100;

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
    porcentajeAsistencia,
    califAsistencia,
    aporteAsistencia,
    porcentajeParticipacion,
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

  const store = loadAllCapturedGradesStore();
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

    // Buscar calificaciones capturadas para esta materia por cualquier clave coincidente
    const primaryKey = buildCourseGradesStorageKey(config.materia, config.grupo, config.id);
    const matchingKey =
      Object.keys(store).find((k) => k === primaryKey || k.includes(norm(config.grupo).replace(/[^a-z0-9]/g, '_'))) ||
      primaryKey;
    const courseCaptured = store[matchingKey] || {};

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
