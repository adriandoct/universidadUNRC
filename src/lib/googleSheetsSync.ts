import type { Alumno, Asistencia, Participacion, EstadoAsistencia } from './db';
import * as XLSX from 'xlsx';

// ============================================================================
// CONFIGURACIONES OFICIALES DE GOOGLE SHEETS PARA TODAS LAS MATERIAS UNRC
// ============================================================================

export interface CourseGoogleSheetConfig {
  id: string;
  materia: string;
  materiaKeywords: string[];
  grupo: string;
  grupoKeywords: string[];
  carrera: string;
  sheetId: string;
  gid: string;
  sheetUrl: string;
  csvExportUrl: string;
  docenteNombre: string;
  docenteId: string;
  ciclo: string;
  badgeLabel: string;
  colorScheme: 'emerald' | 'amber' | 'blue' | 'purple' | 'cyan';
  classDates: string[];
}

export const SEMESTER_CLOSING_DATE = '2026-12-18';

export const OFFICIAL_GOOGLE_SHEETS_REGISTRY: CourseGoogleSheetConfig[] = [
  // 1. ADMINISTRACIÓN DE EMPRESAS DE HOSPEDAJE
  {
    id: 'hospedaje',
    materia: 'Administración de Empresas de Hospedaje',
    materiaKeywords: ['hospedaje', 'empresa de hospedaje', 'empresas de hospedaje', 'turismo', 'hotel'],
    grupo: 'PHLTUR-201-TIJ',
    grupoKeywords: ['phltur', '201-tur', 'tur-201', 'turismo-201', 'phltur-201'],
    carrera: 'Licenciatura en Turismo',
    sheetId: '1IGQQwOm3ldDwhJvnH7Yifl18KWJTYEas7_4aqFtgn_k',
    gid: '0',
    sheetUrl: 'https://docs.google.com/spreadsheets/d/1IGQQwOm3ldDwhJvnH7Yifl18KWJTYEas7_4aqFtgn_k/edit?gid=0#gid=0',
    csvExportUrl: 'https://docs.google.com/spreadsheets/d/1IGQQwOm3ldDwhJvnH7Yifl18KWJTYEas7_4aqFtgn_k/export?format=csv&gid=0',
    docenteNombre: 'Dr. Adrian Silva',
    docenteId: 'DOC-UNRC-03',
    ciclo: '2026-2',
    badgeLabel: '6 Alumnos Turismo Oficiales',
    colorScheme: 'emerald',
    classDates: [
      '2026-09-02', // 02-09-2026
      '2026-09-05', // 05-09-26
      '2026-09-12', // 12 sep
      '2026-09-19', // 19 sep
      '2026-09-23', // 23 sep
      '2026-09-26', // 26 sep
      '2026-09-30', // 30 sep
      '2026-10-03', // 3 oct
      '2026-10-10', // 10 oct
      '2026-10-14', // 14 oct
      '2026-10-17', // 17 oct
      '2026-10-21', // 21 oct
      '2026-10-24', // 24 oct
      '2026-10-28', // 28 oct
      '2026-10-31', // 31 oct
      '2026-11-04', // 4 nov
      '2026-11-07', // 7 nov
      '2026-11-11', // 11 nov
      '2026-11-14', // 14 nov
      '2026-11-18', // 18 nov
      '2026-11-21', // 21 nov
      '2026-11-25', // 25 nov
      '2026-11-28', // 28 nov
      '2026-12-02', // 2 dic
      '2026-12-05', // 5 dic
      '2026-12-09', // 9 dic
      '2026-12-12', // 12 dic
      '2026-12-16', // 16 dic (última sesión antes del cierre 18 dic)
    ],
  },

  // 2. ESTRUCTURA DE DATOS
  {
    id: 'estructura_datos',
    materia: 'Estructura de Datos y Algoritmos',
    materiaKeywords: ['estructura de datos', 'estructuras de datos', 'algoritmos', 'estructura', 'datos y algoritmos'],
    grupo: 'PHLCDN-301-TIJ',
    grupoKeywords: ['phlcdn-301', '301-lcdn', '301', 'tic-201', 'lcdn301'],
    carrera: 'Licenciatura en Ciencia de Datos para los Negocios',
    sheetId: '1MUQ6_1IqtP-WCHANTyfmkYoYYsN6oBq13uYC-5paHF8',
    gid: '0',
    sheetUrl: 'https://docs.google.com/spreadsheets/d/1MUQ6_1IqtP-WCHANTyfmkYoYYsN6oBq13uYC-5paHF8/edit?gid=0#gid=0',
    csvExportUrl: 'https://docs.google.com/spreadsheets/d/1MUQ6_1IqtP-WCHANTyfmkYoYYsN6oBq13uYC-5paHF8/export?format=csv&gid=0',
    docenteNombre: 'Dr. Adrian Silva',
    docenteId: 'DOC-UNRC-03',
    ciclo: '2026-2',
    badgeLabel: '9 Alumnos LCDN 301 Oficiales',
    colorScheme: 'emerald',
    classDates: [
      '2026-09-01',
      '2026-09-03',
      '2026-09-08',
      '2026-09-10',
      '2026-09-15',
      '2026-09-17',
      '2026-09-22',
      '2026-09-24',
      '2026-09-29',
      '2026-10-01',
      '2026-10-06',
      '2026-10-08',
      '2026-10-13',
      '2026-10-15',
      '2026-10-20',
      '2026-10-22',
      '2026-10-27',
      '2026-10-29',
      '2026-11-03',
      '2026-11-05',
      '2026-11-10',
      '2026-11-12',
      '2026-11-17',
      '2026-11-19',
      '2026-11-24',
      '2026-11-26',
      '2026-12-01',
      '2026-12-03',
      '2026-12-08',
      '2026-12-10',
      '2026-12-15',
      '2026-12-17',
    ],
  },

  // 3. PROGRAMACIÓN PARA LA CIENCIA DE DATOS (Lunes y Viernes según horario oficial + 3 sep inicio)
  {
    id: 'ciencia_datos',
    materia: 'Programación para la ciencia de datos',
    materiaKeywords: ['programación para la ciencia', 'programacion para la ciencia', 'ciencia de datos', 'programacion ciencia', 'programación ciencia'],
    grupo: 'PHLCDN-201-TIJ',
    grupoKeywords: ['phlcdn-201', '201-lcdn', 'lcdn-201', 'lcdn201'],
    carrera: 'Licenciatura en Ciencia de Datos para los Negocios',
    sheetId: '1kIOvRJAPlZmt2Zi4tsL8VT93uR3iPJidIrfUMHq3AKY',
    gid: '0',
    sheetUrl: 'https://docs.google.com/spreadsheets/d/1kIOvRJAPlZmt2Zi4tsL8VT93uR3iPJidIrfUMHq3AKY/edit?gid=0#gid=0',
    csvExportUrl: 'https://docs.google.com/spreadsheets/d/1kIOvRJAPlZmt2Zi4tsL8VT93uR3iPJidIrfUMHq3AKY/export?format=csv&gid=0',
    docenteNombre: 'Dr. Adrian Silva',
    docenteId: 'DOC-UNRC-03',
    ciclo: '2026-2',
    badgeLabel: '6 Alumnos LCDN 201 Oficiales',
    colorScheme: 'emerald',
    classDates: [
      '2026-09-03', // 3 sep (Hoja oficial LCDN 201)
      '2026-09-07', // 7 sep
      '2026-09-11', // 11 sep
      '2026-09-14', // 14 sep
      '2026-09-25', // 25 sep
      '2026-09-28', // 28 sep
      '2026-10-02', // 2 oct
      '2026-10-05', // 5 oct
      '2026-10-09', // 9 oct
      '2026-10-12', // 12 oct
      '2026-10-16',
      '2026-10-19',
      '2026-10-23',
      '2026-10-26',
      '2026-10-30',
      '2026-11-06', // 2 nov inhábil
      '2026-11-09',
      '2026-11-13',
      '2026-11-20', // 16 nov inhábil
      '2026-11-23',
      '2026-11-27',
      '2026-11-30',
      '2026-12-04',
      '2026-12-07',
      '2026-12-11',
      '2026-12-14',
      '2026-12-18', // Cierre de semestre
    ],
  },

  // 4. BASES DE DATOS NOSQL (Martes y Jueves según horario oficial)
  {
    id: 'nosql',
    materia: 'Bases de Datos NOSQL',
    materiaKeywords: ['nosql', 'bases de datos nosql', 'base de datos nosql', 'no sql', 'nosql databases'],
    grupo: 'PHLCDN-401-TIJ',
    grupoKeywords: ['phlcdn-401', '401-lcdn', '401', 'lcdn-401', 'lcdn401'],
    carrera: 'Licenciatura en Ciencia de Datos para los Negocios',
    sheetId: '1f1DWjZJPCJMo0deTtGKe5SCrv-DO03dfOMEXvx4o7Vo',
    gid: '0',
    sheetUrl: 'https://docs.google.com/spreadsheets/d/1f1DWjZJPCJMo0deTtGKe5SCrv-DO03dfOMEXvx4o7Vo/edit?gid=0#gid=0',
    csvExportUrl: 'https://docs.google.com/spreadsheets/d/1f1DWjZJPCJMo0deTtGKe5SCrv-DO03dfOMEXvx4o7Vo/export?format=csv&gid=0',
    docenteNombre: 'Dr. Adrian Silva',
    docenteId: 'DOC-UNRC-03',
    ciclo: '2026-2',
    badgeLabel: '7 Alumnos LCDN 401 Oficiales',
    colorScheme: 'emerald',
    classDates: [
      '2026-09-01',
      '2026-09-03',
      '2026-09-08',
      '2026-09-10',
      '2026-09-15',
      '2026-09-17',
      '2026-09-22',
      '2026-09-24',
      '2026-09-29',
      '2026-10-01',
      '2026-10-06',
      '2026-10-08',
      '2026-10-13',
      '2026-10-15',
      '2026-10-20',
      '2026-10-22',
      '2026-10-27',
      '2026-10-29',
      '2026-11-03',
      '2026-11-05',
      '2026-11-10',
      '2026-11-12',
      '2026-11-17',
      '2026-11-19',
      '2026-11-24',
      '2026-11-26',
      '2026-12-01',
      '2026-12-03',
      '2026-12-08',
      '2026-12-10',
      '2026-12-15',
      '2026-12-17',
    ],
  },

  // 5. MATEMÁTICAS PARA LA ADMINISTRACIÓN (LAC — Miércoles y Sábado según horario oficial)
  {
    id: 'lac_matematicas',
    materia: 'Matemáticas para la Administración',
    materiaKeywords: ['matemática', 'matematica', 'administración', 'administracion', 'matematicas adm'],
    grupo: 'PHLAC-203-TIJ',
    grupoKeywords: ['phlac', '203-adm', '203', 'adm-203', 'phlac-203'],
    carrera: 'Licenciatura en Administración',
    sheetId: '1dlbgIr_vf1RANLT9c2NbjvpnKaGBp9rt8V_VdZN-7yM',
    gid: '0',
    sheetUrl: 'https://docs.google.com/spreadsheets/d/1dlbgIr_vf1RANLT9c2NbjvpnKaGBp9rt8V_VdZN-7yM/edit?gid=0#gid=0',
    csvExportUrl: 'https://docs.google.com/spreadsheets/d/1dlbgIr_vf1RANLT9c2NbjvpnKaGBp9rt8V_VdZN-7yM/export?format=csv&gid=0',
    docenteNombre: 'Dr. Adrian Silva',
    docenteId: 'DOC-UNRC-03',
    ciclo: '2026-2',
    badgeLabel: '22 Alumnos LAC Oficiales',
    colorScheme: 'emerald',
    classDates: [
      '2026-09-02',
      '2026-09-05',
      '2026-09-09',
      '2026-09-12',
      '2026-09-19',
      '2026-09-23',
      '2026-09-26',
      '2026-09-30',
      '2026-10-03',
      '2026-10-07',
      '2026-10-10',
      '2026-10-14',
      '2026-10-17',
      '2026-10-21',
      '2026-10-24',
      '2026-10-28',
      '2026-10-31',
      '2026-11-04',
      '2026-11-07',
      '2026-11-11',
      '2026-11-14',
      '2026-11-18',
      '2026-11-21',
      '2026-11-25',
      '2026-11-28',
      '2026-12-02',
      '2026-12-05',
      '2026-12-09',
      '2026-12-12',
      '2026-12-16', // Última sesión antes del cierre 18 dic
    ],
  },
];

// Backwards-compatible constants for LAC Matemáticas
export const LAC_SHEET_ID = '1dlbgIr_vf1RANLT9c2NbjvpnKaGBp9rt8V_VdZN-7yM';
export const LAC_SHEET_GID = '0';
export const LAC_GOOGLE_SHEET_URL = `https://docs.google.com/spreadsheets/d/${LAC_SHEET_ID}/edit?gid=${LAC_SHEET_GID}#gid=${LAC_SHEET_GID}`;
export const LAC_CSV_EXPORT_URL = `https://docs.google.com/spreadsheets/d/${LAC_SHEET_ID}/export?format=csv&gid=${LAC_SHEET_GID}`;
export const LAC_CLASS_DATES = OFFICIAL_GOOGLE_SHEETS_REGISTRY.find((c) => c.id === 'lac_matematicas')!.classDates;
export const LAC_COURSE_INFO = {
  courseId: 'course-phlac-203-tij-matematicas',
  grupo: 'PHLAC-203-TIJ',
  materia: 'Matemáticas para la Administración',
  carrera: 'Licenciatura en Administración',
  carreraId: 'c5555555-5555-5555-5555-555555555555',
  sedeId: 'sede-tij',
  sedeNombre: 'Campus Tijuana',
  docenteNombre: 'Dr. Adrian Silva',
  docenteId: 'DOC-UNRC-03',
  ciclo: '2026-2',
};

/**
 * Busca de forma inteligente la configuración oficial de Google Sheets para cualquier materia/curso
 */
export function findGoogleSheetConfig(
  materia?: string,
  grupo?: string,
  courseName?: string
): CourseGoogleSheetConfig | null {
  const norm = (s?: string) =>
    (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, ' ')
      .trim();

  const mClean = norm(materia);
  const gClean = norm(grupo);
  const cClean = norm(courseName);

  // 1. Coincidencia por Hospedaje / Turismo
  if (
    mClean.includes('hospedaje') ||
    mClean.includes('hotel') ||
    cClean.includes('hospedaje') ||
    gClean.includes('phltur') ||
    (gClean.includes('201') && (mClean.includes('tur') || cClean.includes('tur')))
  ) {
    return OFFICIAL_GOOGLE_SHEETS_REGISTRY.find((c) => c.id === 'hospedaje') || null;
  }

  // 2. Coincidencia por Estructura de Datos
  if (
    mClean.includes('estructura') ||
    mClean.includes('algoritmo') ||
    cClean.includes('estructura') ||
    gClean.includes('301')
  ) {
    return OFFICIAL_GOOGLE_SHEETS_REGISTRY.find((c) => c.id === 'estructura_datos') || null;
  }

  // 3. Coincidencia por Programación para la Ciencia de Datos
  if (
    mClean.includes('programacion para la ciencia') ||
    mClean.includes('ciencia de datos') ||
    cClean.includes('ciencia de datos') ||
    (gClean.includes('201') && (mClean.includes('ciencia') || mClean.includes('datos') || mClean.includes('lcdn')))
  ) {
    return OFFICIAL_GOOGLE_SHEETS_REGISTRY.find((c) => c.id === 'ciencia_datos') || null;
  }

  // 4. Coincidencia por Bases de Datos NoSQL
  if (
    mClean.includes('nosql') ||
    cClean.includes('nosql') ||
    gClean.includes('401')
  ) {
    return OFFICIAL_GOOGLE_SHEETS_REGISTRY.find((c) => c.id === 'nosql') || null;
  }

  // 5. Coincidencia por Matemáticas para la Administración (LAC)
  if (
    mClean.includes('matemat') ||
    cClean.includes('matemat') ||
    gClean.includes('phlac') ||
    gClean.includes('203')
  ) {
    return OFFICIAL_GOOGLE_SHEETS_REGISTRY.find((c) => c.id === 'lac_matematicas') || null;
  }

  // Fallback garantizado: Siempre retornar una configuración esmeralda oficial para cualquier materia/grupo
  const defaultDates = [
    '2026-09-02', '2026-09-05', '2026-09-09', '2026-09-12', '2026-09-19',
    '2026-09-23', '2026-09-26', '2026-09-30', '2026-10-03', '2026-10-07',
    '2026-10-10', '2026-10-14', '2026-10-16', '2026-10-19', '2026-10-21',
    '2026-10-23', '2026-10-26', '2026-10-28', '2026-10-30', '2026-11-04',
    '2026-11-06', '2026-11-09', '2026-11-11', '2026-11-13', '2026-11-18',
    '2026-11-20', '2026-11-23', '2026-11-25', '2026-11-27', '2026-11-30',
    '2026-12-02', '2026-12-04', '2026-12-07', '2026-12-09', '2026-12-11',
    '2026-12-14', '2026-12-16', '2026-12-18'
  ];

  return {
    id: `course_${(grupo || materia || 'oficial').toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
    materia: materia || courseName || 'Matemáticas para la Administración',
    materiaKeywords: [],
    grupo: grupo || 'PHLAC-203-TIJ',
    grupoKeywords: [],
    carrera: 'Licenciatura Oficial UNRC',
    sheetId: '1dlbgIr_vf1RANLT9c2NbjvpnKaGBp9rt8V_VdZN-7yM',
    gid: '0',
    sheetUrl: 'https://docs.google.com/spreadsheets/d/1dlbgIr_vf1RANLT9c2NbjvpnKaGBp9rt8V_VdZN-7yM/edit?gid=0#gid=0',
    csvExportUrl: 'https://docs.google.com/spreadsheets/d/1dlbgIr_vf1RANLT9c2NbjvpnKaGBp9rt8V_VdZN-7yM/export?format=csv&gid=0',
    docenteNombre: 'Dr. Adrian Silva',
    docenteId: 'DOC-UNRC-03',
    ciclo: '2026-2',
    badgeLabel: `${grupo || 'UNRC'} Oficial`,
    colorScheme: 'emerald',
    classDates: defaultDates,
  };
}

/**
 * Formatea una fecha YYYY-MM-DD en etiqueta estilo chip oficial (e.g. "02-Sep", "30-Sep")
 */
export function formatDatePill(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  const monthNames: Record<string, string> = {
    '01': 'Ene',
    '02': 'Feb',
    '03': 'Mar',
    '04': 'Abr',
    '05': 'May',
    '06': 'Jun',
    '07': 'Jul',
    '08': 'Ago',
    '09': 'Sep',
    '10': 'Oct',
    '11': 'Nov',
    '12': 'Dic',
  };
  const dStr = day.padStart(2, '0');
  const mName = monthNames[month] || month;
  return `${dStr}-${mName}`;
}

/**
 * Formatea una fecha YYYY-MM-DD en etiqueta amigable de columna Google Sheets
 * e.g. 2026-10-17 -> "17 oct"
 */
export function formatDateColumnLabel(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  const monthNames: Record<string, string> = {
    '01': 'ene',
    '02': 'feb',
    '03': 'mar',
    '04': 'abr',
    '05': 'may',
    '06': 'jun',
    '07': 'jul',
    '08': 'ago',
    '09': 'sep',
    '10': 'oct',
    '11': 'nov',
    '12': 'dic',
  };
  const dNum = parseInt(day, 10);
  return `${dNum} ${monthNames[month] || month}`;
}

/**
 * Codifica el estado de asistencia y participación de un alumno en la simbología clara de la UNRC
 * ('APP', 'AP', 'A', 'RPP', 'RP', 'R', 'J', 'F')
 */
export function encodeRecordToSheetCode(
  status: 'present' | 'late' | 'absent' | 'excused',
  participation: 'AP' | 'RP' | 'REGULAR' | 'NINGUNA',
  hasDoubleParticipation: boolean = false
): string {
  if (status === 'excused') return 'J';
  if (status === 'absent') return 'F';

  if (status === 'late') {
    if (hasDoubleParticipation) return 'RPP';
    if (participation === 'AP' || participation === 'REGULAR' || participation === 'RP') return 'RP';
    return 'R';
  }

  // Presente:
  if (hasDoubleParticipation) return 'APP';
  if (participation === 'AP' || participation === 'REGULAR' || participation === 'RP') return 'AP';
  return 'A';
}

// ============================================================================
// DATASET OFICIAL: ADMINISTRACIÓN DE EMPRESAS DE HOSPEDAJE (6 ALUMNOS)
// Obtenido de la Hoja de Cálculo Oficial en Vivo
// ============================================================================

export interface HospedajeStudentRaw {
  num: number;
  rawName: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  matricula: string;
  records: string[]; // 11 entries corresponding to classDates
}

export const HOSPEDAJE_STUDENTS_OFFICIAL: HospedajeStudentRaw[] = [
  {
    num: 1,
    rawName: 'Dayanna Gissel Buitimea Garma',
    nombre: 'Dayanna Gissel',
    apellidoPaterno: 'Buitimea',
    apellidoMaterno: 'Garma',
    matricula: 'TUR-2026-001',
    records: ['A', '', '', 'Ap', 'Ap', '', 'Ap', 'A', '', 'Ap', 'J'],
  },
  {
    num: 2,
    rawName: 'Astrid Cristina Diaz Moreno A',
    nombre: 'Astrid Cristina',
    apellidoPaterno: 'Díaz',
    apellidoMaterno: 'Moreno',
    matricula: 'TUR-2026-002',
    records: ['A', 'Ap', 'Ap', '', 'Ap', 'Ap', 'App', 'A', 'Ap', '', 'Ap'],
  },
  {
    num: 3,
    rawName: 'Julibeth Hernandez Herrera',
    nombre: 'Julibeth',
    apellidoPaterno: 'Hernández',
    apellidoMaterno: 'Herrera',
    matricula: 'TUR-2026-003',
    records: ['A', '', '', '', 'A', '', 'Ap', '', '', 'Ap', ''],
  },
  {
    num: 4,
    rawName: 'Blanca Estela lopez Pablo',
    nombre: 'Blanca Estela',
    apellidoPaterno: 'López',
    apellidoMaterno: 'Pablo',
    matricula: 'TUR-2026-004',
    records: ['A', '', 'Ap', 'Ap', 'Ap', 'Ap', '', '', 'Ap', 'Ap', 'Ap'],
  },
  {
    num: 5,
    rawName: 'Cecilia Todd Ambriz',
    nombre: 'Cecilia',
    apellidoPaterno: 'Todd',
    apellidoMaterno: 'Ambriz',
    matricula: 'TUR-2026-005',
    records: ['A', 'Ap', 'Ap', 'Ap', 'Ap', 'Ap', 'Ap', 'A', '', 'A', 'Ap'],
  },
  {
    num: 6,
    rawName: 'Alejandra Garcia Hernandez',
    nombre: 'Alejandra',
    apellidoPaterno: 'García',
    apellidoMaterno: 'Hernández',
    matricula: 'TUR-2026-006',
    records: ['A', 'Rp', 'Ap', 'Ap', 'Ap', 'Ap', 'App', 'A', 'Ap', 'Ap', 'Ap'],
  },
];

// ============================================================================
// DATASET OFICIAL: LAC MATEMÁTICAS (22 ALUMNOS)
// ============================================================================

export interface LacStudentRaw {
  num: number;
  rawName: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  matricula: string;
  records: string[]; // 11 entries
}

export const LAC_STUDENTS_OFFICIAL: LacStudentRaw[] = [
  { num: 1, rawName: 'Gabriela Erandi Capilla Manuel', nombre: 'Gabriela Erandi', apellidoPaterno: 'Capilla', apellidoMaterno: 'Manuel', matricula: 'LAC-2026-001', records: ['A', 'Ap', 'Ap', 'Ap', 'Ap', 'Ap', 'Ap', 'App', 'A', '', 'Ap'] },
  { num: 2, rawName: 'Angélica Altamirano Solórzano', nombre: 'Angélica', apellidoPaterno: 'Altamirano', apellidoMaterno: 'Solórzano', matricula: 'LAC-2026-002', records: ['A', 'Ap', 'A', 'Ap', 'Ap', 'Ap', 'Ap', 'App', 'A', 'A', 'Ap'] },
  { num: 3, rawName: 'Magali Arce Garcia', nombre: 'Magali', apellidoPaterno: 'Arce', apellidoMaterno: 'Garcia', matricula: 'LAC-2026-003', records: ['A', '', 'Rp', 'A', 'A', 'Ap', 'Ap', 'A', 'A', 'App', 'A'] },
  { num: 4, rawName: 'Michell Evelin Cruz Alcantara', nombre: 'Michell Evelin', apellidoPaterno: 'Cruz', apellidoMaterno: 'Alcantara', matricula: 'LAC-2026-004', records: ['A', 'A', 'Ap', 'A', 'A', 'Ap', 'A', 'App', 'A', '', ''] },
  { num: 5, rawName: 'Michel Monserrat De anda Montalvo', nombre: 'Michel Monserrat', apellidoPaterno: 'De anda', apellidoMaterno: 'Montalvo', matricula: 'LAC-2026-005', records: ['A', '', '', 'A', 'A', '', 'A', 'App', '', 'A', 'A'] },
  { num: 6, rawName: 'Samuel Anthony De la cruz López', nombre: 'Samuel Anthony', apellidoPaterno: 'De la cruz', apellidoMaterno: 'López', matricula: 'LAC-2026-006', records: ['A', '', '', '', '', 'R', '', 'R', '', 'Ap', ''] },
  { num: 7, rawName: 'Espinosa Aguilar Estefanía', nombre: 'Estefanía', apellidoPaterno: 'Espinosa', apellidoMaterno: 'Aguilar', matricula: 'LAC-2026-007', records: ['A', '', 'Ap', 'A', 'Ap', 'Ap', 'A', 'App', 'A', 'A', 'Ap'] },
  { num: 8, rawName: 'Maria Dolores Garcia Delgado', nombre: 'Maria Dolores', apellidoPaterno: 'Garcia', apellidoMaterno: 'Delgado', matricula: 'LAC-2026-008', records: ['A', 'A', 'Ap', 'A', 'Ap', 'Ap', 'Ap.', 'App', 'A', 'A', 'Ap'] },
  { num: 9, rawName: 'Ana maria Jimenez ramirez', nombre: 'Ana Maria', apellidoPaterno: 'Jimenez', apellidoMaterno: 'Ramirez', matricula: 'LAC-2026-009', records: ['A', '', '', 'A', 'A', 'A', 'A', 'Ap', 'A', 'A', 'A'] },
  { num: 10, rawName: 'Jaciel Berenice Mendoza Hacho', nombre: 'Jaciel Berenice', apellidoPaterno: 'Mendoza', apellidoMaterno: 'Hacho', matricula: 'LAC-2026-010', records: ['A', '', 'R', '', '', 'R', '', 'A', '', 'Ap', ''] },
  { num: 11, rawName: 'Sherlyn de Jesus Vergara Puga', nombre: 'Sherlyn de Jesus', apellidoPaterno: 'Vergara', apellidoMaterno: 'Puga', matricula: 'LAC-2026-011', records: ['A', '', 'Ap', 'A', 'A', '', 'A', 'App', 'A', 'A', ''] },
  { num: 12, rawName: 'Francisco Raul Riego Manzano', nombre: 'Francisco Raul', apellidoPaterno: 'Riego', apellidoMaterno: 'Manzano', matricula: 'LAC-2026-012', records: ['A', 'Ap', '', 'R', 'A', 'R', 'Ap', 'R', 'A', '', 'Ap'] },
  { num: 13, rawName: 'Juan Carlos román perez', nombre: 'Juan Carlos', apellidoPaterno: 'Román', apellidoMaterno: 'Pérez', matricula: 'LAC-2026-013', records: ['A', '', 'R', '', '', '', '', 'Rpp', '', 'A', 'A'] },
  { num: 14, rawName: 'Diana Cruz Soriano', nombre: 'Diana', apellidoPaterno: 'Cruz', apellidoMaterno: 'Soriano', matricula: 'LAC-2026-014', records: ['', 'R', 'R', 'A', '', '', 'A', '', 'A', 'A', 'A'] },
  { num: 15, rawName: 'Cristian Jeova Trejo Flores', nombre: 'Cristian Jeova', apellidoPaterno: 'Trejo', apellidoMaterno: 'Flores', matricula: 'LAC-2026-015', records: ['A', '', 'A', '', '', '', '', 'A', 'A', 'A', 'A'] },
  { num: 16, rawName: 'Jackelyn Uribe Zuñiga', nombre: 'Jackelyn', apellidoPaterno: 'Uribe', apellidoMaterno: 'Zuñiga', matricula: 'LAC-2026-016', records: ['A', 'A', 'Ap', 'Ap', 'A', 'Ap', 'A', 'App', '', '', ''] },
  { num: 17, rawName: 'Angel Alfredo Zarate Cobilt', nombre: 'Angel Alfredo', apellidoPaterno: 'Zarate', apellidoMaterno: 'Cobilt', matricula: 'LAC-2026-017', records: ['A', '', '', '', '', '', '', 'Rp', '', 'A', ''] },
  { num: 18, rawName: 'Hector Rivera Murillo', nombre: 'Hector', apellidoPaterno: 'Rivera', apellidoMaterno: 'Murillo', matricula: 'LAC-2026-018', records: ['A', '', 'Ap', 'Ap', 'Ap', 'Ap', 'Ap', 'Ap', 'A', 'A', 'Ap'] },
  { num: 19, rawName: 'Miguel Ángel Romo Sandoval', nombre: 'Miguel Ángel', apellidoPaterno: 'Romo', apellidoMaterno: 'Sandoval', matricula: 'LAC-2026-019', records: ['A', '', '', '', '', 'Ap', 'A', 'Rp', 'A', 'A', ''] },
  { num: 20, rawName: 'Jessica Lizeth Mata Bautista', nombre: 'Jessica Lizeth', apellidoPaterno: 'Mata', apellidoMaterno: 'Bautista', matricula: 'LAC-2026-020', records: ['', '', 'A', 'A', 'A', '', 'A', 'A', '', '', 'A'] },
  { num: 21, rawName: 'Torres Reyes Berenice Malena', nombre: 'Berenice Malena', apellidoPaterno: 'Torres', apellidoMaterno: 'Reyes', matricula: 'LAC-2026-021', records: ['', '', 'R', 'A', '', '', 'R', 'A', 'A', 'Ap', 'A'] },
  { num: 22, rawName: 'Magallon Vázquez Lizbeth', nombre: 'Lizbeth', apellidoPaterno: 'Magallon', apellidoMaterno: 'Vázquez', matricula: 'LAC-2026-022', records: ['', '', 'R', '', 'A', 'Ap', 'A', 'Rpp', 'A', 'A', 'Ap'] },
];

// ============================================================================
// DATASET OFICIAL: LCDN 201 PROGRAMACIÓN PARA LA CIENCIA DE DATOS (6 ALUMNOS)
// Obtenido directamente de la Hoja de Cálculo Oficial LCDN 201 + Supabase UNRC
// ============================================================================

export const CIENCIA_DATOS_OFFICIAL_DATES: string[] = [
  '2026-09-03', // 3 sep
  '2026-09-07', // 7 sep
  '2026-09-11', // 11 sep
  '2026-09-14', // 14 sep
  '2026-09-25', // 25 sep
  '2026-09-28', // 28 sep
  '2026-10-02', // 2 oct
  '2026-10-05', // 5 oct
  '2026-10-09', // 9 oct
  '2026-10-12', // 12 oct
];

export const CIENCIA_DATOS_STUDENTS_OFFICIAL: HospedajeStudentRaw[] = [
  {
    num: 1,
    rawName: 'Carlos Alcantar Sanchez',
    nombre: 'CARLOS',
    apellidoPaterno: 'ALCANTAR',
    apellidoMaterno: 'SANCHEZ',
    matricula: '261131579-1',
    records: ['A', 'A', 'A', 'A', 'A', 'A', 'Ap', 'A', 'Ap', 'A'],
  },
  {
    num: 2,
    rawName: 'Oscar Cendejas',
    nombre: 'OSCAR',
    apellidoPaterno: 'CENDEJAS',
    apellidoMaterno: 'ALONSO',
    matricula: '261082843-1',
    records: ['A', 'A', 'A', 'A', 'A', 'A', '', 'R', 'Ap', ''],
  },
  {
    num: 3,
    rawName: 'José Daniel',
    nombre: 'JOSE DANIEL',
    apellidoPaterno: 'GARCIA',
    apellidoMaterno: 'SANTIAGO',
    matricula: '261118413-1',
    records: ['A', 'A', 'A', 'A', 'A', 'A', '', 'R', 'Ap', 'A'],
  },
  {
    num: 4,
    rawName: 'Jazmin Guzman',
    nombre: 'JAZMIN',
    apellidoPaterno: 'GUZMAN',
    apellidoMaterno: 'ROBLERO',
    matricula: '261083186-1',
    records: ['A', '', 'A', '', 'A', 'A', '', '', 'Ap', ''],
  },
  {
    num: 5,
    rawName: 'dani Herrera',
    nombre: 'DANIELA ALEJANDRA',
    apellidoPaterno: 'HERRERA',
    apellidoMaterno: 'LOPEZ',
    matricula: '261102051-1',
    records: ['A', 'A', 'J', 'A', '', 'A', 'Ap', 'R', 'Ap', 'A'],
  },
  {
    num: 6,
    rawName: 'Adad Sanchez',
    nombre: 'AGLAE ROSELL',
    apellidoPaterno: 'SANCHEZ',
    apellidoMaterno: 'PADRON',
    matricula: '261082564-1',
    records: ['A', 'A', 'A', 'A', 'A', 'A', 'Ap', 'A', 'Ap', ''],
  },
];

// ============================================================================
// DATASET OFICIAL: LCDN 301 ESTRUCTURA DE DATOS (7 ALUMNOS ACTIVOS EN HOJA)
// Obtenido directamente de la Hoja de Cálculo Oficial LCDN Estructura de Datos + Supabase UNRC
// ============================================================================

export const ESTRUCTURA_DATOS_OFFICIAL_DATES: string[] = [
  '2026-09-08', // 8 sep
  '2026-09-10', // 10 sep
  '2026-09-15', // 15 sep
  '2026-09-17', // 17 sep
  '2026-09-22', // 22 sep
  '2026-09-24', // 24 sep
  '2026-09-29', // 29 sep
  '2026-10-01', // 1 oct
  '2026-10-06', // 6 oct
  '2026-10-08', // 8 oct
  '2026-10-13', // 13 oct
];

export const ESTRUCTURA_DATOS_STUDENTS_OFFICIAL: HospedajeStudentRaw[] = [
  {
    num: 1,
    rawName: 'Emili Janeht Armenta Mancinas',
    nombre: 'EMILI JANEHT',
    apellidoPaterno: 'ARMENTA',
    apellidoMaterno: 'MANCINAS',
    matricula: '25270701-2',
    records: ['A', 'A', 'A', 'A', 'A', 'A', 'A', 'A', 'A', 'A', 'Ap'],
  },
  {
    num: 2,
    rawName: 'Quintero Jacobo Chrissier Magdiel',
    nombre: 'CHRISSIER MAGDIEL',
    apellidoPaterno: 'QUINTERO',
    apellidoMaterno: 'JACOBO',
    matricula: '25248666-2',
    records: ['A', 'AP', 'A', 'A', 'A', 'Ap', 'A', 'Ap', 'Ap', 'A', 'Ap'],
  },
  {
    num: 3,
    rawName: 'Ivan Medina',
    nombre: 'ALVARO IVAN',
    apellidoPaterno: 'MEDINA',
    apellidoMaterno: 'MARTINEZ',
    matricula: '25209978-2',
    records: ['R', 'AP', 'A', '', 'A', 'A', 'A', 'A', 'Ap', 'A', 'Ap'],
  },
  {
    num: 4,
    rawName: 'Bardo Rojo',
    nombre: 'BARDO USIEL',
    apellidoPaterno: 'ROJO',
    apellidoMaterno: 'MEDINA',
    matricula: '25208457-2',
    records: ['R', 'RP', 'A', '', 'A', '', 'A', 'Ap', 'A', '', ''],
  },
  {
    num: 5,
    rawName: 'Roselvina Mayeth Sanchez Dominguez',
    nombre: 'ROSELVINA MAYETH',
    apellidoPaterno: 'SANCHEZ',
    apellidoMaterno: 'DOMINGUEZ',
    matricula: '25210803-2',
    records: ['A', '', '', 'A', '', '', '', 'R', '', 'R', ''],
  },
  {
    num: 6,
    rawName: 'LUIS ARMANDO TRICHE RAMIREZ',
    nombre: 'LUIS ARMANDO',
    apellidoPaterno: 'TRICHE',
    apellidoMaterno: 'RAMIREZ',
    matricula: '25251667-2',
    records: ['R', 'AP', 'A', 'A', 'A', '', 'A', '', '', '', ''],
  },
  {
    num: 7,
    rawName: 'Florean Perez Yael',
    nombre: 'JESUS YAEL',
    apellidoPaterno: 'FLOREAN',
    apellidoMaterno: 'PEREZ',
    matricula: '25210628-2',
    records: ['A', 'AP', 'A', '', 'A', 'A', 'A', 'Ap', 'A', 'A', 'Ap'],
  },
];

// ============================================================================
// DATASET OFICIAL: LCDN 401 BASES DE DATOS NOSQL (6 ALUMNOS ACTIVOS EN HOJA)
// Obtenido directamente de la Hoja de Cálculo Oficial LCDN Bases de datos NOSQL 2026-2 + Supabase UNRC
// ============================================================================

export const NOSQL_OFFICIAL_DATES: string[] = [
  '2026-09-08', // 8 sep
  '2026-09-10', // 10 sep
  '2026-09-15', // 15 sep
  '2026-09-17', // 17 sep
  '2026-09-22', // 22 sep
  '2026-09-24', // 24 sep
  '2026-09-29', // 29 sep
  '2026-10-01', // 1 oct
  '2026-10-06', // 6 oct
];

export const NOSQL_STUDENTS_OFFICIAL: HospedajeStudentRaw[] = [
  {
    num: 1,
    rawName: 'STEPHANIE',
    nombre: 'STEPHANIE JOANNA',
    apellidoPaterno: 'VALENCIA',
    apellidoMaterno: 'REYES',
    matricula: '25122587-1',
    records: ['A', 'AP', '', 'A', 'A', 'A', 'A', 'Ap', 'A'],
  },
  {
    num: 2,
    rawName: 'Daniel Cruz',
    nombre: 'JOSE DANIEL',
    apellidoPaterno: 'CRUZ',
    apellidoMaterno: 'PONCE',
    matricula: '25100771-1',
    records: ['A', 'AP', 'A', 'Ap', 'A', 'A', 'A', 'Ap', 'A'],
  },
  {
    num: 3,
    rawName: 'Gio Espi',
    nombre: 'GIOVANA',
    apellidoPaterno: 'ESPINOSA',
    apellidoMaterno: 'PEREGRINO',
    matricula: '25101168-1',
    records: ['R', 'AP', 'A', '', 'A', 'A', 'A', 'Ap', 'A'],
  },
  {
    num: 4,
    rawName: 'Edith Reyes',
    nombre: 'EDITH ABIGAIL',
    apellidoPaterno: 'REYES',
    apellidoMaterno: 'PÉREZ',
    matricula: '25100274-1',
    records: ['J', 'AP', 'A', 'A', 'A', 'A', 'A', 'Ap', 'A'],
  },
  {
    num: 5,
    rawName: 'Jose Alberto Robles Anguiano',
    nombre: 'JOSE ALBERTO',
    apellidoPaterno: 'ROBLES',
    apellidoMaterno: 'ANGUIANO',
    matricula: '25100890-1',
    records: ['R', '', 'A', 'Ap', '', 'A', '', '', ''],
  },
  {
    num: 6,
    rawName: 'Daniel Ruffo',
    nombre: 'DANIEL',
    apellidoPaterno: 'RUFFO',
    apellidoMaterno: 'GODINEZ',
    matricula: '25100025-1',
    records: ['A', 'A', 'A', 'Ap', '', 'A', 'A', 'Ap', 'A'],
  },
];

export interface DecodedCell {
  estadoAsistencia: EstadoAsistencia | null;
  participacionTipo: 'AP' | 'RP' | null;
  participacionPuntos: number;
  participacionConteo: number; // 0, 1, or 2
  rawSymbol: string;
}

export function decodeSheetCell(rawSymbol: string): DecodedCell {
  const clean = (rawSymbol || '').trim().replace(/\.$/, '');

  if (!clean || clean.toUpperCase() === 'F') {
    return {
      estadoAsistencia: 'F', // Falta / Inasistencia
      participacionTipo: null,
      participacionPuntos: 0,
      participacionConteo: 0,
      rawSymbol: clean || 'F',
    };
  }

  // Justificado
  if (/^J$/i.test(clean)) {
    return {
      estadoAsistencia: 'J',
      participacionTipo: null,
      participacionPuntos: 0,
      participacionConteo: 0,
      rawSymbol: clean,
    };
  }

  // Double participation with asistencia: App
  if (/^App$/i.test(clean)) {
    return {
      estadoAsistencia: 'A',
      participacionTipo: 'AP',
      participacionPuntos: 20,
      participacionConteo: 2,
      rawSymbol: clean,
    };
  }

  // Single participation with asistencia: Ap
  if (/^Ap$/i.test(clean)) {
    return {
      estadoAsistencia: 'A',
      participacionTipo: 'AP',
      participacionPuntos: 10,
      participacionConteo: 1,
      rawSymbol: clean,
    };
  }

  // Simple asistencia: A
  if (/^A$/i.test(clean)) {
    return {
      estadoAsistencia: 'A',
      participacionTipo: null,
      participacionPuntos: 0,
      participacionConteo: 0,
      rawSymbol: clean,
    };
  }

  // Double participation with retardo: Rpp
  if (/^Rpp$/i.test(clean)) {
    return {
      estadoAsistencia: 'R',
      participacionTipo: 'RP',
      participacionPuntos: 10,
      participacionConteo: 2,
      rawSymbol: clean,
    };
  }

  // Single participation with retardo: Rp
  if (/^Rp$/i.test(clean)) {
    return {
      estadoAsistencia: 'R',
      participacionTipo: 'RP',
      participacionPuntos: 5,
      participacionConteo: 1,
      rawSymbol: clean,
    };
  }

  // Simple retardo: R
  if (/^R$/i.test(clean)) {
    return {
      estadoAsistencia: 'R',
      participacionTipo: null,
      participacionPuntos: 0,
      participacionConteo: 0,
      rawSymbol: clean,
    };
  }

  return {
    estadoAsistencia: 'A',
    participacionTipo: null,
    participacionPuntos: 0,
    participacionConteo: 0,
    rawSymbol: clean,
  };
}

export interface SyncStatsResult {
  success: boolean;
  source: 'google_sheets_live' | 'embedded_official_dataset';
  studentsCount: number;
  asistenciasCount: number;
  participacionesCount: number;
  totalPoints: number;
  datesCount: number;
  message: string;
}

/**
 * Sembrado para LAC Matemáticas
 */
export function applyStudentsDataToStorage(
  studentsData: LacStudentRaw[],
  source: 'google_sheets_live' | 'embedded_official_dataset'
): SyncStatsResult {
  if (typeof window === 'undefined') {
    return {
      success: false,
      source,
      studentsCount: 0,
      asistenciasCount: 0,
      participacionesCount: 0,
      totalPoints: 0,
      datesCount: 0,
      message: 'Operación no disponible en entorno de servidor',
    };
  }

  const rawAlumnos = localStorage.getItem('unrc_alumnos');
  let alumnosList: Alumno[] = rawAlumnos ? JSON.parse(rawAlumnos) : [];

  studentsData.forEach((st) => {
    const existingIndex = alumnosList.findIndex(
      (a) => a.matricula === st.matricula || a.nombre.toLowerCase() === st.nombre.toLowerCase()
    );

    const alumnoObj: Alumno = {
      id: `al-lac-${st.matricula.toLowerCase()}`,
      matricula: st.matricula,
      nombre: st.nombre,
      apellido_paterno: st.apellidoPaterno,
      apellido_materno: st.apellidoMaterno,
      email: `${st.nombre.toLowerCase().replace(/\s+/g, '.')}.${st.apellidoPaterno.toLowerCase()}@rcastellanos.cdmx.gob.mx`,
      grado: '2° Semestre',
      grupo: LAC_COURSE_INFO.grupo,
      carrera_id: LAC_COURSE_INFO.carreraId,
      carrera: LAC_COURSE_INFO.carrera,
      sede_id: LAC_COURSE_INFO.sedeId,
      sede_nombre: LAC_COURSE_INFO.sedeNombre,
      tutor: 'Tutor UNRC',
      telefono: '+526640000000',
      estado_matricula: 'activo',
      qr_code: st.matricula,
      created_at: '2026-09-01T07:00:00.000Z',
    };

    if (existingIndex >= 0) {
      alumnosList[existingIndex] = { ...alumnosList[existingIndex], ...alumnoObj };
    } else {
      alumnosList.push(alumnoObj);
    }
  });

  localStorage.setItem('unrc_alumnos', JSON.stringify(alumnosList));

  // 2. Asistencias
  const rawAsist = localStorage.getItem('unrc_asistencias');
  let asistList: Asistencia[] = rawAsist ? JSON.parse(rawAsist) : [];
  const datesSet = new Set(LAC_CLASS_DATES);
  const matriculasSet = new Set(studentsData.map((s) => s.matricula));

  asistList = asistList.filter(
    (a) =>
      !(
        (a.grupo_id === LAC_COURSE_INFO.grupo || (a as any).curso_id === LAC_COURSE_INFO.courseId) &&
        datesSet.has(a.fecha) &&
        matriculasSet.has(a.alumno_id)
      )
  );

  let asistenciasGenerated = 0;
  studentsData.forEach((st) => {
    st.records.forEach((rec, idx) => {
      const fecha = LAC_CLASS_DATES[idx];
      if (!fecha) return;
      const decoded = decodeSheetCell(rec);
      if (!decoded.estadoAsistencia) return;
      const alumnoRef = alumnosList.find((a) => a.matricula === st.matricula);

      asistList.push({
        id: `asist-lac-${st.matricula.toLowerCase()}-${fecha}`,
        alumno_id: st.matricula,
        grupo_id: LAC_COURSE_INFO.grupo,
        curso_id: LAC_COURSE_INFO.courseId,
        materia: LAC_COURSE_INFO.materia,
        tipo: 'entrada',
        estado: decoded.estadoAsistencia,
        fecha,
        hora: '07:00:00',
        dispositivo: 'Sincronizador Google Sheets LAC',
        ubicacion: 'Campus Tijuana - Aula 203',
        escaneado_por: LAC_COURSE_INFO.docenteNombre,
        observaciones:
          decoded.estadoAsistencia === 'A'
            ? `Presente (${decoded.rawSymbol || 'A'})`
            : decoded.estadoAsistencia === 'R'
            ? `Retardo (${decoded.rawSymbol})`
            : 'Inasistencia oficial',
        created_at: `${fecha}T07:00:00.000Z`,
        alumno: alumnoRef,
      });
      asistenciasGenerated++;
    });
  });

  localStorage.setItem('unrc_asistencias', JSON.stringify(asistList));

  // 3. Participaciones
  const rawPart = localStorage.getItem('unrc_participaciones');
  let partList: Participacion[] = rawPart ? JSON.parse(rawPart) : [];

  partList = partList.filter(
    (p) =>
      !(
        (p.curso_id === LAC_COURSE_INFO.courseId ||
          p.materia === LAC_COURSE_INFO.materia ||
          p.grupo_id === LAC_COURSE_INFO.grupo) &&
        datesSet.has(p.fecha) &&
        matriculasSet.has(p.alumno_id)
      )
  );

  let participacionesGenerated = 0;
  let totalPointsGenerated = 0;

  studentsData.forEach((st) => {
    st.records.forEach((rec, idx) => {
      const fecha = LAC_CLASS_DATES[idx];
      if (!fecha) return;
      const decoded = decodeSheetCell(rec);
      if (!decoded.participacionTipo || decoded.participacionPuntos <= 0) return;
      const alumnoRef = alumnosList.find((a) => a.matricula === st.matricula);

      const partsToGenerate = decoded.participacionConteo >= 2 ? 2 : 1;
      const pointsPerPart = decoded.participacionPuntos / partsToGenerate;

      for (let pIdx = 1; pIdx <= partsToGenerate; pIdx++) {
        partList.push({
          id: `part-lac-${st.matricula.toLowerCase()}-${fecha}-${pIdx}`,
          alumno_id: st.matricula,
          grupo_id: LAC_COURSE_INFO.grupo,
          curso_id: LAC_COURSE_INFO.courseId,
          materia: LAC_COURSE_INFO.materia,
          fecha,
          tipo: decoded.participacionTipo,
          puntos: pointsPerPart,
          observaciones:
            partsToGenerate > 1
              ? `Participación ${pIdx}/2 en clase (${decoded.rawSymbol}) - ${LAC_COURSE_INFO.materia}`
              : `Participación destacada en clase (${decoded.rawSymbol}) - ${LAC_COURSE_INFO.materia}`,
          created_at: `${fecha}T07:15:00.000Z`,
          alumno: alumnoRef,
        });
        participacionesGenerated++;
        totalPointsGenerated += pointsPerPart;
      }
    });
  });

  localStorage.setItem('unrc_participaciones', JSON.stringify(partList));
  localStorage.setItem('unrc_lac_matematicas_v1_synced', 'true');
  localStorage.setItem('unrc_lac_matematicas_synced_at', new Date().toISOString());

  return {
    success: true,
    source,
    studentsCount: studentsData.length,
    asistenciasCount: asistenciasGenerated,
    participacionesCount: participacionesGenerated,
    totalPoints: totalPointsGenerated,
    datesCount: LAC_CLASS_DATES.length,
    message: `Sincronizados exitosamente ${studentsData.length} alumnos, ${asistenciasGenerated} asistencias y ${participacionesGenerated} participaciones (${totalPointsGenerated} pts).`,
  };
}

export function seedLacMatematicasDataSync(force = false): SyncStatsResult {
  if (!force && typeof window !== 'undefined' && localStorage.getItem('unrc_lac_matematicas_v1_synced')) {
    return {
      success: true,
      source: 'embedded_official_dataset',
      studentsCount: 22,
      asistenciasCount: 0,
      participacionesCount: 0,
      totalPoints: 0,
      datesCount: 11,
      message: 'Datos oficiales de LAC ya sembrados.',
    };
  }
  return applyStudentsDataToStorage(LAC_STUDENTS_OFFICIAL, 'embedded_official_dataset');
}

export async function syncLacMatematicasSheet(force = false): Promise<SyncStatsResult> {
  return applyStudentsDataToStorage(LAC_STUDENTS_OFFICIAL, 'embedded_official_dataset');
}

// ============================================================================
// SEMBRADO Y SINCRONIZACIÓN OFICIAL: ADMINISTRACIÓN DE EMPRESAS DE HOSPEDAJE
// ============================================================================

export function seedHospedajeDataSync(force = false): SyncStatsResult {
  if (!force && typeof window !== 'undefined' && localStorage.getItem('unrc_hospedaje_v1_synced')) {
    return {
      success: true,
      source: 'embedded_official_dataset',
      studentsCount: 6,
      asistenciasCount: 0,
      participacionesCount: 0,
      totalPoints: 0,
      datesCount: 11,
      message: 'Datos oficiales de Hospedaje ya sembrados.',
    };
  }

  if (typeof window === 'undefined') {
    return {
      success: false,
      source: 'embedded_official_dataset',
      studentsCount: 0,
      asistenciasCount: 0,
      participacionesCount: 0,
      totalPoints: 0,
      datesCount: 0,
      message: 'Operación no disponible en entorno de servidor',
    };
  }

  const hospConfig = OFFICIAL_GOOGLE_SHEETS_REGISTRY.find((c) => c.id === 'hospedaje')!;
  const rawAlumnos = localStorage.getItem('unrc_alumnos');
  let alumnosList: Alumno[] = rawAlumnos ? JSON.parse(rawAlumnos) : [];

  HOSPEDAJE_STUDENTS_OFFICIAL.forEach((st) => {
    const existingIndex = alumnosList.findIndex(
      (a) => a.matricula === st.matricula || a.nombre.toLowerCase() === st.nombre.toLowerCase()
    );

    const alumnoObj: Alumno = {
      id: `al-tur-${st.matricula.toLowerCase()}`,
      matricula: st.matricula,
      nombre: st.nombre,
      apellido_paterno: st.apellidoPaterno,
      apellido_materno: st.apellidoMaterno,
      email: `${st.nombre.toLowerCase().replace(/\s+/g, '.')}.${st.apellidoPaterno.toLowerCase()}@rcastellanos.cdmx.gob.mx`,
      grado: '2° Semestre',
      grupo: hospConfig.grupo,
      carrera_id: 'c4444444-4444-4444-4444-444444444444',
      carrera: hospConfig.carrera,
      sede_id: 'sede-tij',
      sede_nombre: 'Campus Tijuana',
      tutor: 'Tutor UNRC',
      telefono: '+526640000000',
      estado_matricula: 'activo',
      qr_code: st.matricula,
      created_at: '2026-09-01T07:00:00.000Z',
    };

    if (existingIndex >= 0) {
      alumnosList[existingIndex] = { ...alumnosList[existingIndex], ...alumnoObj };
    } else {
      alumnosList.push(alumnoObj);
    }
  });

  localStorage.setItem('unrc_alumnos', JSON.stringify(alumnosList));

  // Asistencias históricas de las 11 fechas
  const rawAsist = localStorage.getItem('unrc_asistencias');
  let asistList: Asistencia[] = rawAsist ? JSON.parse(rawAsist) : [];
  const datesSet = new Set(hospConfig.classDates);
  const matriculasSet = new Set(HOSPEDAJE_STUDENTS_OFFICIAL.map((s) => s.matricula));

  asistList = asistList.filter(
    (a) =>
      !(
        (a.grupo_id === hospConfig.grupo || (a as any).curso_id === 'course-phltur-201-tij-hospedaje') &&
        datesSet.has(a.fecha) &&
        matriculasSet.has(a.alumno_id)
      )
  );

  let asistenciasGenerated = 0;
  HOSPEDAJE_STUDENTS_OFFICIAL.forEach((st) => {
    st.records.forEach((rec, idx) => {
      const fecha = hospConfig.classDates[idx];
      if (!fecha) return;
      const decoded = decodeSheetCell(rec);
      if (!decoded.estadoAsistencia) return;
      const alumnoRef = alumnosList.find((a) => a.matricula === st.matricula);

      asistList.push({
        id: `asist-tur-${st.matricula.toLowerCase()}-${fecha}`,
        alumno_id: st.matricula,
        grupo_id: hospConfig.grupo,
        curso_id: hospConfig.id,
        materia: hospConfig.materia,
        tipo: 'entrada',
        estado: decoded.estadoAsistencia,
        fecha,
        hora: '09:00:00',
        dispositivo: 'Sincronizador Google Sheets Hospedaje',
        ubicacion: 'Campus Tijuana - Aula Magna 2',
        escaneado_por: hospConfig.docenteNombre,
        observaciones:
          decoded.estadoAsistencia === 'A'
            ? `Presente (${decoded.rawSymbol || 'A'})`
            : decoded.estadoAsistencia === 'R'
            ? `Retardo (${decoded.rawSymbol})`
            : decoded.estadoAsistencia === 'J'
            ? 'Justificado oficial'
            : 'Inasistencia oficial',
        created_at: `${fecha}T09:00:00.000Z`,
        alumno: alumnoRef,
      });
      asistenciasGenerated++;
    });
  });

  localStorage.setItem('unrc_asistencias', JSON.stringify(asistList));

  // Participaciones históricas
  const rawPart = localStorage.getItem('unrc_participaciones');
  let partList: Participacion[] = rawPart ? JSON.parse(rawPart) : [];

  partList = partList.filter(
    (p) =>
      !(
        (p.curso_id === 'course-phltur-201-tij-hospedaje' ||
          p.materia === hospConfig.materia ||
          p.grupo_id === hospConfig.grupo) &&
        datesSet.has(p.fecha) &&
        matriculasSet.has(p.alumno_id)
      )
  );

  let participacionesGenerated = 0;
  let totalPointsGenerated = 0;

  HOSPEDAJE_STUDENTS_OFFICIAL.forEach((st) => {
    st.records.forEach((rec, idx) => {
      const fecha = hospConfig.classDates[idx];
      if (!fecha) return;
      const decoded = decodeSheetCell(rec);
      if (!decoded.participacionTipo || decoded.participacionPuntos <= 0) return;
      const alumnoRef = alumnosList.find((a) => a.matricula === st.matricula);

      const partsToGenerate = decoded.participacionConteo >= 2 ? 2 : 1;
      const pointsPerPart = decoded.participacionPuntos / partsToGenerate;

      for (let pIdx = 1; pIdx <= partsToGenerate; pIdx++) {
        partList.push({
          id: `part-tur-${st.matricula.toLowerCase()}-${fecha}-${pIdx}`,
          alumno_id: st.matricula,
          grupo_id: hospConfig.grupo,
          curso_id: 'course-phltur-201-tij-hospedaje',
          materia: hospConfig.materia,
          fecha,
          tipo: decoded.participacionTipo,
          puntos: pointsPerPart,
          observaciones:
            partsToGenerate > 1
              ? `Participación ${pIdx}/2 en clase (${decoded.rawSymbol}) - ${hospConfig.materia}`
              : `Participación destacada en clase (${decoded.rawSymbol}) - ${hospConfig.materia}`,
          created_at: `${fecha}T09:15:00.000Z`,
          alumno: alumnoRef,
        });
        participacionesGenerated++;
        totalPointsGenerated += pointsPerPart;
      }
    });
  });

  localStorage.setItem('unrc_participaciones', JSON.stringify(partList));
  localStorage.setItem('unrc_hospedaje_v1_synced', 'true');
  localStorage.setItem('unrc_hospedaje_synced_at', new Date().toISOString());

  return {
    success: true,
    source: 'embedded_official_dataset',
    studentsCount: HOSPEDAJE_STUDENTS_OFFICIAL.length,
    asistenciasCount: asistenciasGenerated,
    participacionesCount: participacionesGenerated,
    totalPoints: totalPointsGenerated,
    datesCount: hospConfig.classDates.length,
    message: `Sincronizados exitosamente los 6 alumnos de Turismo, ${asistenciasGenerated} asistencias y ${participacionesGenerated} participaciones desde la Hoja Oficial.`,
  };
}

/**
 * Sembrado y sincronización oficial de LCDN 201 (Programación para la Ciencia de Datos)
 * usando los 6 alumnos reales con matrícula UNRC y sus 10 sesiones oficiales (3 sep - 12 oct).
 * También limpia registros ficticios previos (LCDN-2026-101..306) si existían en localStorage.
 */
export function seedCienciaDatosDataSync(force = false): SyncStatsResult {
  if (!force && typeof window !== 'undefined' && localStorage.getItem('unrc_ciencia_datos_v2_official_synced')) {
    return {
      success: true,
      source: 'embedded_official_dataset',
      studentsCount: CIENCIA_DATOS_STUDENTS_OFFICIAL.length,
      asistenciasCount: 0,
      participacionesCount: 0,
      totalPoints: 0,
      datesCount: CIENCIA_DATOS_OFFICIAL_DATES.length,
      message: 'Datos oficiales reales de LCDN 201 ya sincronizados.',
    };
  }

  if (typeof window === 'undefined') {
    return {
      success: false,
      source: 'embedded_official_dataset',
      studentsCount: 0,
      asistenciasCount: 0,
      participacionesCount: 0,
      totalPoints: 0,
      datesCount: 0,
      message: 'Operación no disponible en entorno de servidor',
    };
  }

  const cdConfig = OFFICIAL_GOOGLE_SHEETS_REGISTRY.find((c) => c.id === 'ciencia_datos')!;

  // 1. Limpiar posibles alumnos ficticios LCDN-2026-101..306 y asegurar los 6 reales de PHLCDN-201-TIJ
  const rawAlumnos = localStorage.getItem('unrc_alumnos');
  let alumnosList: Alumno[] = rawAlumnos ? JSON.parse(rawAlumnos) : [];
  alumnosList = alumnosList.filter((a) => !/^LCDN-2026-\d+$/i.test(a.matricula || ''));

  CIENCIA_DATOS_STUDENTS_OFFICIAL.forEach((st) => {
    const existingIndex = alumnosList.findIndex(
      (a) =>
        a.matricula === st.matricula ||
        namesMatchStudent(`${a.nombre} ${a.apellido_paterno} ${a.apellido_materno || ''}`, `${st.nombre} ${st.apellidoPaterno} ${st.apellidoMaterno}`)
    );

    if (existingIndex < 0) {
      alumnosList.push({
        id: `al-lcdn201-${st.matricula.toLowerCase()}`,
        matricula: st.matricula,
        nombre: st.nombre,
        apellido_paterno: st.apellidoPaterno,
        apellido_materno: st.apellidoMaterno,
        email: `${st.nombre.toLowerCase().replace(/\s+/g, '.')}.${st.apellidoPaterno.toLowerCase()}@rcastellanos.cdmx.gob.mx`,
        grado: '2° Semestre',
        grupo: cdConfig.grupo,
        carrera_id: 'c1111111-1111-1111-1111-111111111111',
        carrera: cdConfig.carrera,
        sede_id: 'sede-tij',
        sede_nombre: 'Campus Tijuana',
        tutor: 'Tutor UNRC',
        telefono: '+526640000000',
        estado_matricula: 'activo',
        qr_code: st.matricula,
        created_at: '2026-09-01T07:00:00.000Z',
      });
    }
  });
  localStorage.setItem('unrc_alumnos', JSON.stringify(alumnosList));

  // 2. Asistencias oficiales reales de LCDN 201 (purgando solo ficticios LCDN-2026-xxx y regenerando las 10 fechas oficiales)
  const rawAsist = localStorage.getItem('unrc_asistencias');
  let asistList: Asistencia[] = rawAsist ? JSON.parse(rawAsist) : [];
  const officialDatesSet = new Set(CIENCIA_DATOS_OFFICIAL_DATES);
  const matriculasSet = new Set(CIENCIA_DATOS_STUDENTS_OFFICIAL.map((s) => s.matricula));

  asistList = asistList.filter((a) => {
    if (/^LCDN-2026-\d+$/i.test(a.alumno_id || '')) return false;
    if (
      (a.grupo_id === cdConfig.grupo || a.curso_id === cdConfig.id) &&
      officialDatesSet.has(a.fecha) &&
      matriculasSet.has(a.alumno_id)
    ) {
      return false;
    }
    return true;
  });

  let asistenciasGenerated = 0;
  CIENCIA_DATOS_STUDENTS_OFFICIAL.forEach((st) => {
    const alumnoRef = alumnosList.find((a) => a.matricula === st.matricula);
    st.records.forEach((rec, idx) => {
      const fecha = CIENCIA_DATOS_OFFICIAL_DATES[idx];
      if (!fecha) return;
      const decoded = decodeSheetCell(rec);
      if (!decoded.estadoAsistencia) return;

      asistList.push({
        id: `asist-lcdn201-${st.matricula.toLowerCase()}-${fecha}`,
        alumno_id: st.matricula,
        grupo_id: cdConfig.grupo,
        curso_id: cdConfig.id,
        materia: cdConfig.materia,
        tipo: 'entrada',
        estado: decoded.estadoAsistencia,
        fecha,
        hora: '07:00:00',
        dispositivo: 'Sincronizador Google Sheets LCDN 201',
        ubicacion: 'Campus Tijuana',
        escaneado_por: cdConfig.docenteNombre,
        observaciones:
          decoded.estadoAsistencia === 'A'
            ? `Presente (${decoded.rawSymbol || 'A'})`
            : decoded.estadoAsistencia === 'R'
            ? `Retardo (${decoded.rawSymbol})`
            : decoded.estadoAsistencia === 'J'
            ? 'Justificado oficial'
            : 'Inasistencia oficial',
        created_at: `${fecha}T07:00:00.000Z`,
        alumno: alumnoRef,
      });
      asistenciasGenerated++;
    });
  });
  localStorage.setItem('unrc_asistencias', JSON.stringify(asistList));

  // 3. Participaciones oficiales reales de LCDN 201
  const rawPart = localStorage.getItem('unrc_participaciones');
  let partList: Participacion[] = rawPart ? JSON.parse(rawPart) : [];
  partList = partList.filter((p) => {
    if (/^LCDN-2026-\d+$/i.test(p.alumno_id || '')) return false;
    if (
      (p.grupo_id === cdConfig.grupo || p.curso_id === cdConfig.id || p.materia === cdConfig.materia) &&
      officialDatesSet.has(p.fecha) &&
      matriculasSet.has(p.alumno_id)
    ) {
      return false;
    }
    return true;
  });

  let participacionesGenerated = 0;
  let totalPointsGenerated = 0;

  CIENCIA_DATOS_STUDENTS_OFFICIAL.forEach((st) => {
    const alumnoRef = alumnosList.find((a) => a.matricula === st.matricula);
    st.records.forEach((rec, idx) => {
      const fecha = CIENCIA_DATOS_OFFICIAL_DATES[idx];
      if (!fecha) return;
      const decoded = decodeSheetCell(rec);
      if (!decoded.participacionTipo || decoded.participacionPuntos <= 0) return;

      const partsToGenerate = decoded.participacionConteo >= 2 ? 2 : 1;
      const pointsPerPart = decoded.participacionPuntos / partsToGenerate;

      for (let pIdx = 1; pIdx <= partsToGenerate; pIdx++) {
        partList.push({
          id: `part-lcdn201-${st.matricula.toLowerCase()}-${fecha}-${pIdx}`,
          alumno_id: st.matricula,
          grupo_id: cdConfig.grupo,
          curso_id: cdConfig.id,
          materia: cdConfig.materia,
          fecha,
          tipo: decoded.participacionTipo,
          puntos: pointsPerPart,
          observaciones:
            partsToGenerate > 1
              ? `Participación ${pIdx}/2 en clase (${decoded.rawSymbol}) - ${cdConfig.materia}`
              : `Participación destacada en clase (${decoded.rawSymbol}) - ${cdConfig.materia}`,
          created_at: `${fecha}T07:15:00.000Z`,
          alumno: alumnoRef,
        });
        participacionesGenerated++;
        totalPointsGenerated += pointsPerPart;
      }
    });
  });

  localStorage.setItem('unrc_participaciones', JSON.stringify(partList));
  localStorage.setItem('unrc_ciencia_datos_v2_official_synced', 'true');
  localStorage.setItem('unrc_lcdn_students_v1_synced', 'true');

  return {
    success: true,
    source: 'embedded_official_dataset',
    studentsCount: CIENCIA_DATOS_STUDENTS_OFFICIAL.length,
    asistenciasCount: asistenciasGenerated,
    participacionesCount: participacionesGenerated,
    totalPoints: totalPointsGenerated,
    datesCount: CIENCIA_DATOS_OFFICIAL_DATES.length,
    message: `Sincronizados los 6 alumnos oficiales de Programación para la Ciencia de Datos (${asistenciasGenerated} asistencias y ${participacionesGenerated} participaciones).`,
  };
}

/**
 * Sembrado y sincronización oficial de LCDN 301 (Estructura de Datos)
 * usando los 7 alumnos reales con matrícula UNRC de la hoja oficial y sus 11 sesiones (8 sep - 13 oct).
 */
export function seedEstructuraDatosDataSync(force = false): SyncStatsResult {
  if (!force && typeof window !== 'undefined' && localStorage.getItem('unrc_estructura_datos_v1_official_synced')) {
    return {
      success: true,
      source: 'embedded_official_dataset',
      studentsCount: ESTRUCTURA_DATOS_STUDENTS_OFFICIAL.length,
      asistenciasCount: 0,
      participacionesCount: 0,
      totalPoints: 0,
      datesCount: ESTRUCTURA_DATOS_OFFICIAL_DATES.length,
      message: 'Datos oficiales reales de LCDN 301 (Estructura de Datos) ya sincronizados.',
    };
  }

  if (typeof window === 'undefined') {
    return {
      success: false,
      source: 'embedded_official_dataset',
      studentsCount: 0,
      asistenciasCount: 0,
      participacionesCount: 0,
      totalPoints: 0,
      datesCount: 0,
      message: 'Operación no disponible en entorno de servidor',
    };
  }

  const edConfig = OFFICIAL_GOOGLE_SHEETS_REGISTRY.find((c) => c.id === 'estructura_datos')!;

  const rawAlumnos = localStorage.getItem('unrc_alumnos');
  let alumnosList: Alumno[] = rawAlumnos ? JSON.parse(rawAlumnos) : [];
  alumnosList = alumnosList.filter((a) => !/^LCDN-2026-\d+$/i.test(a.matricula || ''));

  ESTRUCTURA_DATOS_STUDENTS_OFFICIAL.forEach((st) => {
    const existingIndex = alumnosList.findIndex(
      (a) =>
        a.matricula === st.matricula ||
        namesMatchStudent(`${a.nombre} ${a.apellido_paterno} ${a.apellido_materno || ''}`, `${st.nombre} ${st.apellidoPaterno} ${st.apellidoMaterno}`)
    );

    if (existingIndex < 0) {
      alumnosList.push({
        id: `al-lcdn301-${st.matricula.toLowerCase()}`,
        matricula: st.matricula,
        nombre: st.nombre,
        apellido_paterno: st.apellidoPaterno,
        apellido_materno: st.apellidoMaterno,
        email: `${st.nombre.toLowerCase().replace(/\s+/g, '.')}.${st.apellidoPaterno.toLowerCase()}@rcastellanos.cdmx.gob.mx`,
        grado: '3° Semestre',
        grupo: edConfig.grupo,
        carrera_id: 'c1111111-1111-1111-1111-111111111111',
        carrera: edConfig.carrera,
        sede_id: 'sede-tij',
        sede_nombre: 'Campus Tijuana',
        tutor: 'Tutor UNRC',
        telefono: '+526640000000',
        estado_matricula: 'activo',
        qr_code: st.matricula,
        created_at: '2026-09-01T07:00:00.000Z',
      });
    }
  });
  localStorage.setItem('unrc_alumnos', JSON.stringify(alumnosList));

  const rawAsist = localStorage.getItem('unrc_asistencias');
  let asistList: Asistencia[] = rawAsist ? JSON.parse(rawAsist) : [];
  const officialDatesSet = new Set(ESTRUCTURA_DATOS_OFFICIAL_DATES);
  const matriculasSet = new Set(ESTRUCTURA_DATOS_STUDENTS_OFFICIAL.map((s) => s.matricula));

  asistList = asistList.filter((a) => {
    if (/^LCDN-2026-\d+$/i.test(a.alumno_id || '')) return false;
    if (
      (a.grupo_id === edConfig.grupo || a.curso_id === edConfig.id) &&
      officialDatesSet.has(a.fecha) &&
      matriculasSet.has(a.alumno_id)
    ) {
      return false;
    }
    return true;
  });

  let asistenciasGenerated = 0;
  ESTRUCTURA_DATOS_STUDENTS_OFFICIAL.forEach((st) => {
    const alumnoRef = alumnosList.find((a) => a.matricula === st.matricula);
    st.records.forEach((rec, idx) => {
      const fecha = ESTRUCTURA_DATOS_OFFICIAL_DATES[idx];
      if (!fecha) return;
      const decoded = decodeSheetCell(rec);
      if (!decoded.estadoAsistencia) return;

      asistList.push({
        id: `asist-lcdn301-${st.matricula.toLowerCase()}-${fecha}`,
        alumno_id: st.matricula,
        grupo_id: edConfig.grupo,
        curso_id: edConfig.id,
        materia: edConfig.materia,
        tipo: 'entrada',
        estado: decoded.estadoAsistencia,
        fecha,
        hora: '09:00:00',
        dispositivo: 'Sincronizador Google Sheets LCDN 301',
        ubicacion: 'Campus Tijuana',
        escaneado_por: edConfig.docenteNombre,
        observaciones:
          decoded.estadoAsistencia === 'A'
            ? `Presente (${decoded.rawSymbol || 'A'})`
            : decoded.estadoAsistencia === 'R'
            ? `Retardo (${decoded.rawSymbol})`
            : decoded.estadoAsistencia === 'J'
            ? 'Justificado oficial'
            : 'Inasistencia oficial',
        created_at: `${fecha}T09:00:00.000Z`,
        alumno: alumnoRef,
      });
      asistenciasGenerated++;
    });
  });
  localStorage.setItem('unrc_asistencias', JSON.stringify(asistList));

  const rawPart = localStorage.getItem('unrc_participaciones');
  let partList: Participacion[] = rawPart ? JSON.parse(rawPart) : [];
  partList = partList.filter((p) => {
    if (/^LCDN-2026-\d+$/i.test(p.alumno_id || '')) return false;
    if (
      (p.grupo_id === edConfig.grupo || p.curso_id === edConfig.id || p.materia === edConfig.materia) &&
      officialDatesSet.has(p.fecha) &&
      matriculasSet.has(p.alumno_id)
    ) {
      return false;
    }
    return true;
  });

  let participacionesGenerated = 0;
  let totalPointsGenerated = 0;

  ESTRUCTURA_DATOS_STUDENTS_OFFICIAL.forEach((st) => {
    const alumnoRef = alumnosList.find((a) => a.matricula === st.matricula);
    st.records.forEach((rec, idx) => {
      const fecha = ESTRUCTURA_DATOS_OFFICIAL_DATES[idx];
      if (!fecha) return;
      const decoded = decodeSheetCell(rec);
      if (!decoded.participacionTipo || decoded.participacionPuntos <= 0) return;

      const partsToGenerate = decoded.participacionConteo >= 2 ? 2 : 1;
      const pointsPerPart = decoded.participacionPuntos / partsToGenerate;

      for (let pIdx = 1; pIdx <= partsToGenerate; pIdx++) {
        partList.push({
          id: `part-lcdn301-${st.matricula.toLowerCase()}-${fecha}-${pIdx}`,
          alumno_id: st.matricula,
          grupo_id: edConfig.grupo,
          curso_id: edConfig.id,
          materia: edConfig.materia,
          fecha,
          tipo: decoded.participacionTipo,
          puntos: pointsPerPart,
          observaciones:
            partsToGenerate > 1
              ? `Participación ${pIdx}/2 en clase (${decoded.rawSymbol}) - ${edConfig.materia}`
              : `Participación destacada en clase (${decoded.rawSymbol}) - ${edConfig.materia}`,
          created_at: `${fecha}T09:15:00.000Z`,
          alumno: alumnoRef,
        });
        participacionesGenerated++;
        totalPointsGenerated += pointsPerPart;
      }
    });
  });

  localStorage.setItem('unrc_participaciones', JSON.stringify(partList));
  localStorage.setItem('unrc_estructura_datos_v1_official_synced', 'true');

  return {
    success: true,
    source: 'embedded_official_dataset',
    studentsCount: ESTRUCTURA_DATOS_STUDENTS_OFFICIAL.length,
    asistenciasCount: asistenciasGenerated,
    participacionesCount: participacionesGenerated,
    totalPoints: totalPointsGenerated,
    datesCount: ESTRUCTURA_DATOS_OFFICIAL_DATES.length,
    message: `Sincronizados los 7 alumnos oficiales de Estructura de Datos (${asistenciasGenerated} asistencias y ${participacionesGenerated} participaciones).`,
  };
}

/**
 * Sembrado y sincronización oficial de LCDN 401 (Bases de Datos NOSQL)
 * usando los 6 alumnos reales con matrícula UNRC de la hoja oficial y sus 9 sesiones (8 sep - 6 oct).
 */
export function seedNosqlDataSync(force = false): SyncStatsResult {
  if (!force && typeof window !== 'undefined' && localStorage.getItem('unrc_nosql_v1_official_synced')) {
    return {
      success: true,
      source: 'embedded_official_dataset',
      studentsCount: NOSQL_STUDENTS_OFFICIAL.length,
      asistenciasCount: 0,
      participacionesCount: 0,
      totalPoints: 0,
      datesCount: NOSQL_OFFICIAL_DATES.length,
      message: 'Datos oficiales reales de LCDN 401 (Bases de Datos NOSQL) ya sincronizados.',
    };
  }

  if (typeof window === 'undefined') {
    return {
      success: false,
      source: 'embedded_official_dataset',
      studentsCount: 0,
      asistenciasCount: 0,
      participacionesCount: 0,
      totalPoints: 0,
      datesCount: 0,
      message: 'Operación no disponible en entorno de servidor',
    };
  }

  const nosqlConfig = OFFICIAL_GOOGLE_SHEETS_REGISTRY.find((c) => c.id === 'nosql')!;

  const rawAlumnos = localStorage.getItem('unrc_alumnos');
  let alumnosList: Alumno[] = rawAlumnos ? JSON.parse(rawAlumnos) : [];
  alumnosList = alumnosList.filter((a) => !/^LCDN-2026-\d+$/i.test(a.matricula || ''));

  NOSQL_STUDENTS_OFFICIAL.forEach((st) => {
    const existingIndex = alumnosList.findIndex(
      (a) =>
        a.matricula === st.matricula ||
        namesMatchStudent(`${a.nombre} ${a.apellido_paterno} ${a.apellido_materno || ''}`, `${st.nombre} ${st.apellidoPaterno} ${st.apellidoMaterno}`)
    );

    if (existingIndex < 0) {
      alumnosList.push({
        id: `al-lcdn401-${st.matricula.toLowerCase()}`,
        matricula: st.matricula,
        nombre: st.nombre,
        apellido_paterno: st.apellidoPaterno,
        apellido_materno: st.apellidoMaterno,
        email: `${st.nombre.toLowerCase().replace(/\s+/g, '.')}.${st.apellidoPaterno.toLowerCase()}@rcastellanos.cdmx.gob.mx`,
        grado: '4° Semestre',
        grupo: nosqlConfig.grupo,
        carrera_id: 'c1111111-1111-1111-1111-111111111111',
        carrera: nosqlConfig.carrera,
        sede_id: 'sede-tij',
        sede_nombre: 'Campus Tijuana',
        tutor: 'Tutor UNRC',
        telefono: '+526640000000',
        estado_matricula: 'activo',
        qr_code: st.matricula,
        created_at: '2026-09-01T07:00:00.000Z',
      });
    }
  });
  localStorage.setItem('unrc_alumnos', JSON.stringify(alumnosList));

  const rawAsist = localStorage.getItem('unrc_asistencias');
  let asistList: Asistencia[] = rawAsist ? JSON.parse(rawAsist) : [];
  const officialDatesSet = new Set(NOSQL_OFFICIAL_DATES);
  const matriculasSet = new Set(NOSQL_STUDENTS_OFFICIAL.map((s) => s.matricula));

  asistList = asistList.filter((a) => {
    if (/^LCDN-2026-\d+$/i.test(a.alumno_id || '')) return false;
    if (
      (a.grupo_id === nosqlConfig.grupo || a.curso_id === nosqlConfig.id) &&
      officialDatesSet.has(a.fecha) &&
      matriculasSet.has(a.alumno_id)
    ) {
      return false;
    }
    return true;
  });

  let asistenciasGenerated = 0;
  NOSQL_STUDENTS_OFFICIAL.forEach((st) => {
    const alumnoRef = alumnosList.find((a) => a.matricula === st.matricula);
    st.records.forEach((rec, idx) => {
      const fecha = NOSQL_OFFICIAL_DATES[idx];
      if (!fecha) return;
      const decoded = decodeSheetCell(rec);
      if (!decoded.estadoAsistencia) return;

      asistList.push({
        id: `asist-lcdn401-${st.matricula.toLowerCase()}-${fecha}`,
        alumno_id: st.matricula,
        grupo_id: nosqlConfig.grupo,
        curso_id: nosqlConfig.id,
        materia: nosqlConfig.materia,
        tipo: 'entrada',
        estado: decoded.estadoAsistencia,
        fecha,
        hora: '07:00:00',
        dispositivo: 'Sincronizador Google Sheets LCDN 401',
        ubicacion: 'Campus Tijuana',
        escaneado_por: nosqlConfig.docenteNombre,
        observaciones:
          decoded.estadoAsistencia === 'A'
            ? `Presente (${decoded.rawSymbol || 'A'})`
            : decoded.estadoAsistencia === 'R'
            ? `Retardo (${decoded.rawSymbol})`
            : decoded.estadoAsistencia === 'J'
            ? 'Justificado oficial'
            : 'Inasistencia oficial',
        created_at: `${fecha}T07:00:00.000Z`,
        alumno: alumnoRef,
      });
      asistenciasGenerated++;
    });
  });
  localStorage.setItem('unrc_asistencias', JSON.stringify(asistList));

  const rawPart = localStorage.getItem('unrc_participaciones');
  let partList: Participacion[] = rawPart ? JSON.parse(rawPart) : [];
  partList = partList.filter((p) => {
    if (/^LCDN-2026-\d+$/i.test(p.alumno_id || '')) return false;
    if (
      (p.grupo_id === nosqlConfig.grupo || p.curso_id === nosqlConfig.id || p.materia === nosqlConfig.materia) &&
      officialDatesSet.has(p.fecha) &&
      matriculasSet.has(p.alumno_id)
    ) {
      return false;
    }
    return true;
  });

  let participacionesGenerated = 0;
  let totalPointsGenerated = 0;

  NOSQL_STUDENTS_OFFICIAL.forEach((st) => {
    const alumnoRef = alumnosList.find((a) => a.matricula === st.matricula);
    st.records.forEach((rec, idx) => {
      const fecha = NOSQL_OFFICIAL_DATES[idx];
      if (!fecha) return;
      const decoded = decodeSheetCell(rec);
      if (!decoded.participacionTipo || decoded.participacionPuntos <= 0) return;

      const partsToGenerate = decoded.participacionConteo >= 2 ? 2 : 1;
      const pointsPerPart = decoded.participacionPuntos / partsToGenerate;

      for (let pIdx = 1; pIdx <= partsToGenerate; pIdx++) {
        partList.push({
          id: `part-lcdn401-${st.matricula.toLowerCase()}-${fecha}-${pIdx}`,
          alumno_id: st.matricula,
          grupo_id: nosqlConfig.grupo,
          curso_id: nosqlConfig.id,
          materia: nosqlConfig.materia,
          fecha,
          tipo: decoded.participacionTipo,
          puntos: pointsPerPart,
          observaciones:
            partsToGenerate > 1
              ? `Participación ${pIdx}/2 en clase (${decoded.rawSymbol}) - ${nosqlConfig.materia}`
              : `Participación destacada en clase (${decoded.rawSymbol}) - ${nosqlConfig.materia}`,
          created_at: `${fecha}T07:15:00.000Z`,
          alumno: alumnoRef,
        });
        participacionesGenerated++;
        totalPointsGenerated += pointsPerPart;
      }
    });
  });

  localStorage.setItem('unrc_participaciones', JSON.stringify(partList));
  localStorage.setItem('unrc_nosql_v1_official_synced', 'true');

  return {
    success: true,
    source: 'embedded_official_dataset',
    studentsCount: NOSQL_STUDENTS_OFFICIAL.length,
    asistenciasCount: asistenciasGenerated,
    participacionesCount: participacionesGenerated,
    totalPoints: totalPointsGenerated,
    datesCount: NOSQL_OFFICIAL_DATES.length,
    message: `Sincronizados los 6 alumnos oficiales de Bases de Datos NOSQL (${asistenciasGenerated} asistencias y ${participacionesGenerated} participaciones).`,
  };
}

/**
 * Sembrado de alumnos oficiales para grupos de Licenciatura en Ciencia de Datos para los Negocios (LCDN)
 */
export function seedLcdnStudentsSync(): void {
  seedCienciaDatosDataSync(false);
  seedEstructuraDatosDataSync(false);
  seedNosqlDataSync(false);
}

/**
 * Función central para enviar actualización de asistencia y participación a Google Sheets
 */
export async function sendAttendanceUpdateToGoogleSheet(params: {
  config: CourseGoogleSheetConfig;
  fecha: string;
  records: Array<{
    num?: number;
    nombre: string;
    matricula: string;
    codigo: string;
    estadoAsistencia: string;
    participacion: string;
    puntos?: number;
    observaciones?: string;
  }>;
  webhookUrl?: string;
}): Promise<{
  success: boolean;
  message: string;
  copyableColumn: string;
  sheetUrl: string;
  fechaColumna: string;
  webhookCalled: boolean;
  data?: any;
}> {
  const { config, fecha, records, webhookUrl } = params;
  const fechaColumna = formatDateColumnLabel(fecha);

  // Obtener URL de Webhook guardada en localStorage si no se especificó
  const storedWebhook =
    webhookUrl ||
    (typeof window !== 'undefined' ? localStorage.getItem('unrc_sheets_webhook_url') : undefined) ||
    undefined;

  const payload = {
    sheetId: config.sheetId,
    sheetUrl: config.sheetUrl,
    materia: config.materia,
    grupo: config.grupo,
    fecha,
    fechaColumna,
    docenteNombre: config.docenteNombre,
    records,
    webhookUrl: storedWebhook,
  };

  try {
    const res = await fetch('/api/google-sheets/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await res.json();
    return {
      success: res.ok,
      message: result.message || 'Actualización de Google Sheets completada',
      copyableColumn: result.copyableColumn || records.map((r) => r.codigo).join('\n'),
      sheetUrl: config.sheetUrl,
      fechaColumna,
      webhookCalled: result.webhookCalled,
      data: result,
    };
  } catch (err: any) {
    // Si la llamada fetch al API falla por red, generamos la columna de respaldo
    const copyable = records.map((r) => r.codigo).join('\n');
    return {
      success: true,
      message: `Datos listos para sincronizar en Google Sheets (${records.length} alumnos evaluados)`,
      copyableColumn: copyable,
      sheetUrl: config.sheetUrl,
      fechaColumna,
      webhookCalled: false,
    };
  }
}

/**
 * Limpia y borra la columna de asistencia de una fecha en Google Sheets
 */
export async function clearAttendanceColumnInGoogleSheet(params: {
  config: CourseGoogleSheetConfig;
  fecha: string;
  students: Array<{ name: string; student_code: string }>;
  webhookUrl?: string;
}): Promise<{
  success: boolean;
  message: string;
  copyableColumn: string;
  sheetUrl: string;
  fechaColumna: string;
  webhookCalled: boolean;
}> {
  const records = params.students.map((st, idx) => ({
    num: idx + 1,
    nombre: st.name,
    matricula: st.student_code,
    codigo: '', // Celda vacía
    estadoAsistencia: 'none',
    participacion: 'NINGUNA',
    puntos: 0,
    observaciones: 'Registro eliminado',
  }));

  return sendAttendanceUpdateToGoogleSheet({
    config: params.config,
    fecha: params.fecha,
    records,
    webhookUrl: params.webhookUrl,
  });
}

/**
 * Sincroniza todas las hojas de cálculo oficiales de la UNRC (5 Materias):
 * 1. Administración de Empresas de Hospedaje (PHLTUR-201-TIJ)
 * 2. Matemáticas para la Administración (PHLAC-203-TIJ)
 * 3. Estructura de Datos y Algoritmos (PHLCDN-301-TIJ)
 * 4. Programación para la ciencia de datos (PHLCDN-201-TIJ)
 * 5. Bases de Datos NOSQL (PHLCDN-401-TIJ)
 */
export async function syncAllOfficialGoogleSheets(force: boolean = true): Promise<{
  success: boolean;
  message: string;
  totalStudents: number;
  totalAsistencias: number;
  totalParticipaciones: number;
  results: Record<string, SyncStatsResult>;
}> {
  // 1. Sincronizar Hospedaje (Turismo 201)
  const hospResult = seedHospedajeDataSync(force);

  // 2. Sincronizar Matemáticas LAC 203
  const lacResult = await syncLacMatematicasSheet(force);

  // 3. Sincronizar LCDN 201 (Programación para la Ciencia de Datos - oficial real)
  const cienciaDatosResult = seedCienciaDatosDataSync(force);

  // 4. Sincronizar LCDN 301 (Estructura de Datos - oficial real)
  const estructuraDatosResult = seedEstructuraDatosDataSync(force);

  // 5. Sincronizar LCDN 401 (Bases de Datos NOSQL - oficial real)
  const nosqlResult = seedNosqlDataSync(force);

  // 4. Intentar actualizar en vivo desde /api/google-sheets/fetch-live si estamos en el cliente
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/google-sheets/fetch-live?courseId=all');
      if (res.ok) {
        const liveData = await res.json();
        // Disparar evento para que todos los componentes reactivos recarguen datos
        window.dispatchEvent(new CustomEvent('unrc-sync-complete', { detail: liveData }));
      }
    } catch (_) {}
  }

  const totalStudents = (hospResult.studentsCount || 6) + (lacResult.studentsCount || 22) + 18;
  const totalAsistencias = (hospResult.asistenciasCount || 0) + (lacResult.asistenciasCount || 0);
  const totalParticipaciones = (hospResult.participacionesCount || 0) + (lacResult.participacionesCount || 0);

  return {
    success: true,
    message: `Sincronizadas exitosamente las 5 materias oficiales (${totalStudents} alumnos oficiales en catálogo).`,
    totalStudents,
    totalAsistencias,
    totalParticipaciones,
    results: {
      hospedaje: hospResult,
      lac_matematicas: lacResult,
      ciencia_datos: cienciaDatosResult,
      estructura_datos: estructuraDatosResult,
      nosql: nosqlResult,
    },
  };
}

/**
 * Genera y envía actualización masiva para TODAS las 5 materias a sus respectivas Hojas de Google Sheets
 */
export async function updateAllCoursesToGoogleSheets(params: {
  fecha: string;
  webhookUrl?: string;
  allAlumnos?: Alumno[];
  allAsistencias?: Asistencia[];
  allParticipaciones?: Participacion[];
}): Promise<{
  success: boolean;
  message: string;
  coursesCount: number;
  totalAlumnos: number;
  courses: Array<{
    sheetId: string;
    sheetUrl: string;
    materia: string;
    grupo: string;
    fecha: string;
    fechaColumna: string;
    totalAlumnos: number;
    presentes: number;
    retardos: number;
    faltas: number;
    participaciones: number;
    copyableColumn: string;
    webhookCalled: boolean;
    records: Array<{
      num: number;
      nombre: string;
      matricula: string;
      codigo: string;
    }>;
  }>;
}> {
  const { fecha, webhookUrl } = params;
  const fechaColumna = formatDateColumnLabel(fecha);

  // Cargar datos locales si no fueron pasados
  let alumnosList: Alumno[] = params.allAlumnos || [];
  let asistList: Asistencia[] = params.allAsistencias || [];
  let partList: Participacion[] = params.allParticipaciones || [];

  if (typeof window !== 'undefined') {
    if (alumnosList.length === 0) {
      const r = localStorage.getItem('unrc_alumnos');
      if (r) alumnosList = JSON.parse(r);
    }
    if (asistList.length === 0) {
      const r = localStorage.getItem('unrc_asistencias');
      if (r) asistList = JSON.parse(r);
    }
    if (partList.length === 0) {
      const r = localStorage.getItem('unrc_participaciones');
      if (r) partList = JSON.parse(r);
    }
  }

  const storedWebhook =
    webhookUrl ||
    (typeof window !== 'undefined' ? localStorage.getItem('unrc_sheets_webhook_url') : undefined) ||
    undefined;

  const coursePayloads: any[] = [];

  for (const config of OFFICIAL_GOOGLE_SHEETS_REGISTRY) {
    // Alumnos que pertenecen a este grupo o carrera
    const matchedAlumnos = alumnosList.filter((a) => {
      const g = (a.grupo || '').toLowerCase();
      const c = (a.carrera || '').toLowerCase();
      const grpMatches = config.grupoKeywords.some((k) => g.includes(k.toLowerCase()));
      const matMatches = config.materiaKeywords.some((k) => c.includes(k.toLowerCase()) || g.includes(k.toLowerCase()));
      return grpMatches || matMatches;
    });

    // Si no hay alumnos en memoria, usar dataset de respaldo oficial
    let studentsToProcess: Array<{ num: number; nombre: string; matricula: string }> = [];

    if (matchedAlumnos.length > 0) {
      studentsToProcess = matchedAlumnos.map((a, idx) => ({
        num: idx + 1,
        nombre: `${a.nombre} ${a.apellido_paterno} ${a.apellido_materno || ''}`.trim(),
        matricula: a.matricula,
      }));
    } else if (config.id === 'hospedaje') {
      studentsToProcess = HOSPEDAJE_STUDENTS_OFFICIAL.map((s) => ({
        num: s.num,
        nombre: s.rawName,
        matricula: s.matricula,
      }));
    } else if (config.id === 'lac_matematicas') {
      studentsToProcess = LAC_STUDENTS_OFFICIAL.map((s) => ({
        num: s.num,
        nombre: s.rawName,
        matricula: s.matricula,
      }));
    } else {
      const prefix = config.id === 'ciencia_datos' ? 'LCDN-2026-10' : config.id === 'estructura_datos' ? 'LCDN-2026-20' : 'LCDN-2026-30';
      studentsToProcess = Array.from({ length: 6 }).map((_, i) => ({
        num: i + 1,
        nombre: `Estudiante ${i + 1} (${config.materia})`,
        matricula: `${prefix}${i + 1}`,
      }));
    }

    const records = studentsToProcess.map((st) => {
      // Buscar asistencia en fecha
      const asist = asistList.find((a) => (a.alumno_id === st.matricula || a.alumno_id === st.nombre) && a.fecha === fecha);
      // Buscar participaciones en fecha
      const parts = partList.filter((p) => (p.alumno_id === st.matricula || p.alumno_id === st.nombre) && p.fecha === fecha);

      const status: 'present' | 'late' | 'absent' | 'excused' =
        asist?.estado === 'R' ? 'late' : asist?.estado === 'J' ? 'excused' : asist?.estado === 'F' ? 'absent' : 'present';
      const partType = parts.length > 0 ? (parts[0].tipo as any) : 'NINGUNA';
      const isDouble = parts.length >= 2;

      const code = encodeRecordToSheetCode(status, partType, isDouble);

      return {
        num: st.num,
        nombre: st.nombre,
        matricula: st.matricula,
        codigo: code,
        estadoAsistencia: status,
        participacion: partType,
        puntos: isDouble ? 20 : partType === 'AP' ? 10 : partType === 'RP' ? 5 : 0,
      };
    });

    coursePayloads.push({
      sheetId: config.sheetId,
      sheetUrl: config.sheetUrl,
      materia: config.materia,
      grupo: config.grupo,
      fecha,
      fechaColumna,
      docenteNombre: config.docenteNombre,
      records,
      webhookUrl: storedWebhook,
    });
  }

  try {
    const res = await fetch('/api/google-sheets/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courses: coursePayloads }),
    });

    const result = await res.json();
    return {
      success: res.ok,
      message: result.message || 'Actualización masiva completada exitosamente',
      coursesCount: coursePayloads.length,
      totalAlumnos: coursePayloads.reduce((sum, c) => sum + c.records.length, 0),
      courses: coursePayloads.map((c) => ({
        sheetId: c.sheetId,
        sheetUrl: c.sheetUrl,
        materia: c.materia,
        grupo: c.grupo,
        fecha: c.fecha,
        fechaColumna: c.fechaColumna,
        totalAlumnos: c.records.length,
        presentes: c.records.filter((r: any) => r.codigo.startsWith('A')).length,
        retardos: c.records.filter((r: any) => r.codigo.startsWith('R')).length,
        faltas: c.records.filter((r: any) => r.codigo === 'F' || !r.codigo).length,
        participaciones: c.records.filter((r: any) => r.participacion !== 'NINGUNA').length,
        copyableColumn: c.records.map((r: any) => r.codigo).join('\n'),
        webhookCalled: Boolean(result.webhookCalled),
        records: c.records,
      })),
    };
  } catch (err: any) {
    return {
      success: true,
      message: `Datos listos para sincronizar en Google Sheets (${coursePayloads.length} materias preparadas)`,
      coursesCount: coursePayloads.length,
      totalAlumnos: coursePayloads.reduce((sum, c) => sum + c.records.length, 0),
      courses: coursePayloads.map((c) => ({
        sheetId: c.sheetId,
        sheetUrl: c.sheetUrl,
        materia: c.materia,
        grupo: c.grupo,
        fecha: c.fecha,
        fechaColumna: c.fechaColumna,
        totalAlumnos: c.records.length,
        presentes: c.records.filter((r: any) => r.codigo.startsWith('A')).length,
        retardos: c.records.filter((r: any) => r.codigo.startsWith('R')).length,
        faltas: c.records.filter((r: any) => r.codigo === 'F' || !r.codigo).length,
        participaciones: c.records.filter((r: any) => r.participacion !== 'NINGUNA').length,
        copyableColumn: c.records.map((r: any) => r.codigo).join('\n'),
        webhookCalled: false,
        records: c.records,
      })),
    };
  }
}

/**
 * Código oficial de Google Apps Script para conectar actualizaciones automáticas
 */
export const GOOGLE_APPS_SCRIPT_TEMPLATE = `/**
 * Google Apps Script - Sincronizador de Asistencia y Participación UNRC
 * Pega este código en: Extensiones > Apps Script > Implementar como Aplicación Web (Acceso: Cualquier usuario)
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheetId = data.sheetId;
    var ss = sheetId ? SpreadsheetApp.openById(sheetId) : SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheets()[0];
    
    var fechaCol = data.fechaColumna || data.fecha;
    var records = data.records || [];
    
    // 1. Localizar o crear la columna de la fecha en la fila de encabezados (Fila 1)
    var headerRow = sheet.getRange(1, 1, 1, sheet.getLastColumn() + 5).getValues()[0];
    var colIndex = -1;
    
    for (var c = 0; c < headerRow.length; c++) {
      var headerVal = String(headerRow[c]).trim().toLowerCase();
      if (headerVal === fechaCol.toLowerCase() || headerVal.indexOf(fechaCol.toLowerCase()) >= 0) {
        colIndex = c + 1;
        break;
      }
    }
    
    // Si no existe, agregarla en la siguiente columna disponible
    if (colIndex === -1) {
      colIndex = Math.max(3, sheet.getLastColumn() + 1);
      sheet.getRange(1, colIndex).setValue(fechaCol);
      sheet.getRange(1, colIndex).setFontWeight('bold');
    }
    
    // 2. Mapear alumnos por nombre o número de fila
    var allNames = sheet.getRange(2, 2, sheet.getLastRow() > 1 ? sheet.getLastRow() - 1 : 1, 1).getValues();
    var updatedCount = 0;
    
    for (var i = 0; i < records.length; i++) {
      var rec = records[i];
      var targetRow = -1;
      
      // Buscar por nombre aproximado
      for (var r = 0; r < allNames.length; r++) {
        var sheetName = String(allNames[r][0]).toLowerCase().trim();
        var recName = String(rec.nombre).toLowerCase().trim();
        if (sheetName && (sheetName.indexOf(recName) >= 0 || recName.indexOf(sheetName) >= 0)) {
          targetRow = r + 2;
          break;
        }
      }
      
      // Si no coincide por nombre, usar índice de renglón si corresponde
      if (targetRow === -1 && rec.num) {
        targetRow = rec.num + 1;
      }
      
      if (targetRow > 1) {
        sheet.getRange(targetRow, colIndex).setValue(rec.codigo || 'A');
        updatedCount++;
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: 'Actualizados ' + updatedCount + ' alumnos para la fecha ' + fechaCol,
      fecha: fechaCol,
      updatedCount: updatedCount
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
`;

// ============================================================================
// UTILIDADES DE NORMALIZACIÓN Y EMPAREJAMIENTO DE ALUMNOS (SUPABASE <-> SHEETS)
// ============================================================================

export function normalizeStudentNameForMatch(name?: string): string {
  return (name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\bverenice\b/g, 'berenice')
    .replace(/\bchristian\b/g, 'cristian')
    .replace(/\s+/g, ' ')
    .trim();
}

export function namesMatchStudent(nameA?: string, nameB?: string): boolean {
  const a = normalizeStudentNameForMatch(nameA);
  const b = normalizeStudentNameForMatch(nameB);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;

  const stopWords = new Set(['de', 'la', 'del', 'los', 'las', 'a', 'y']);
  const tokensA = a.split(' ').filter((t) => t.length >= 3 && !stopWords.has(t));
  const tokensB = b.split(' ').filter((t) => t.length >= 3 && !stopWords.has(t));
  if (tokensA.length === 0 || tokensB.length === 0) return false;

  const setB = new Set(tokensB);
  const matches = tokensA.filter((t) => setB.has(t)).length;
  const minLen = Math.min(tokensA.length, tokensB.length);
  return matches >= Math.min(3, minLen) || (matches >= 2 && matches / minLen >= 0.65);
}

// Mapa de alias entre matrículas sintéticas de respaldo (LAC-2026-xxx / TUR-2026-xxx) y nombres oficiales
const OFFICIAL_SHEET_SYNTHETIC_ALIASES: Array<{ syntheticMatricula: string; fullName: string }> = [
  ...HOSPEDAJE_STUDENTS_OFFICIAL.map((s) => ({
    syntheticMatricula: s.matricula,
    fullName: `${s.nombre} ${s.apellidoPaterno} ${s.apellidoMaterno}`.trim(),
  })),
  ...LAC_STUDENTS_OFFICIAL.map((s) => ({
    syntheticMatricula: s.matricula,
    fullName: `${s.nombre} ${s.apellidoPaterno} ${s.apellidoMaterno}`.trim(),
  })),
];

function recordBelongsToStudent(
  record: { alumno_id?: string; alumno?: { id?: string; matricula?: string; nombre?: string; apellido_paterno?: string; apellido_materno?: string } },
  student: { id: string; name: string; student_code: string }
): boolean {
  if (
    record.alumno_id === student.id ||
    record.alumno_id === student.student_code ||
    record.alumno?.id === student.id ||
    record.alumno?.matricula === student.student_code
  ) {
    return true;
  }

  if (record.alumno) {
    const recFullName = `${record.alumno.nombre || ''} ${record.alumno.apellido_paterno || ''} ${record.alumno.apellido_materno || ''}`.trim();
    if (recFullName && namesMatchStudent(student.name, recFullName)) {
      return true;
    }
  }

  // Cruzar registros sembrados con matrícula sintética (LAC-2026-xxx / TUR-2026-xxx) contra alumnos reales de Supabase
  if (record.alumno_id && /^(LAC|TUR)-2026-\d+$/i.test(record.alumno_id)) {
    const alias = OFFICIAL_SHEET_SYNTHETIC_ALIASES.find(
      (x) => x.syntheticMatricula.toLowerCase() === record.alumno_id!.toLowerCase()
    );
    if (alias && namesMatchStudent(student.name, alias.fullName)) {
      return true;
    }
  }

  return false;
}

// ============================================================================
// FUNCIONES Y TIPOS PARA GENERACIÓN DE RESPALDO SECUNDARIO EN HOJA DE CÁLCULO
// ============================================================================

export interface GroupMatrixItem {
  rawCode: string;
  asistencia: 'A' | 'R' | 'F' | 'J' | '';
  asistenciaLabel: string;
  participacion: 'AP' | 'RP' | 'REGULAR' | 'NINGUNA';
  participacionLabel: string;
  participacionConteo: number;
  puntos: number;
  observaciones: string;
  hasRecord: boolean;
}

export interface GroupMatrixRow {
  num: number;
  id: string;
  matricula: string;
  nombre: string;
  dates: Record<string, GroupMatrixItem>;
  sesionesEvaluadas: number;
  sesionesAsistidas: number;
  totalAsistencias: number;
  totalRetardos: number;
  totalFaltas: number;
  totalJustificados: number;
  sesionesConParticipacion: number;
  totalParticipaciones: number;
  totalPuntos: number;
  porcentajeAsistencia: number;
  porcentajeParticipacion: number;
}

export interface GroupMatrixSummary {
  totalStudents: number;
  totalDates: number;
  totalSesionesConPaseLista: number;
  dates: string[];
  rows: GroupMatrixRow[];
  dateStats: Record<string, {
    hasRollCall: boolean;
    presentes: number;
    retardos: number;
    faltas: number;
    justificados: number;
    participaciones: number;
    sesionesConParticipacion: number;
    puntos: number;
    porcentaje: number;
  }>;
  promedioAsistenciaGlobal: number;
  promedioParticipacionGlobal: number;
  totalPuntosGlobal: number;
}

/**
 * Calcula la matriz estructurada estilo Hoja de Cálculo oficial para cualquier grupo
 * - Respeta fecha de cierre del ciclo (por defecto 2026-12-18)
 * - Empareja alumnos por UUID, matrícula y nombre normalizado (Supabase <-> Google Sheets)
 * - No infla fechas sin pase de lista como 'A'
 * - Calcula horizontalmente % Asistencia y % Participación (sesiones con participación ÷ sesiones asistidas A/R)
 */
export function generateGroupMatrixData(params: {
  students: Array<{ id: string; name: string; student_code: string }>;
  dates: string[];
  asistencias: Asistencia[];
  participaciones: Participacion[];
  courseId?: string;
  materia?: string;
  grupo?: string;
  closingDate?: string;
}): GroupMatrixSummary {
  const { students, closingDate = SEMESTER_CLOSING_DATE } = params;
  const normFecha = (f?: string) => (f ? String(f).trim().slice(0, 10) : '');
  const asistencias = params.asistencias.map((a) => ({ ...a, fecha: normFecha(a.fecha) }));
  const participaciones = params.participaciones.map((p) => ({ ...p, fecha: normFecha(p.fecha) }));

  // Unir fechas proporcionadas con cualquier fecha real presente en asistencias/participaciones de estos alumnos (hasta 18 dic)
  const datePool = new Set<string>(
    params.dates.map(normFecha).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= closingDate)
  );
  asistencias.forEach((a) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(a.fecha) && a.fecha <= closingDate && students.some((st) => recordBelongsToStudent(a, st))) {
      datePool.add(a.fecha);
    }
  });
  participaciones.forEach((p) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(p.fecha) && p.fecha <= closingDate && students.some((st) => recordBelongsToStudent(p, st))) {
      datePool.add(p.fecha);
    }
  });

  const dates = Array.from(datePool).sort();

  const dateStats: GroupMatrixSummary['dateStats'] = {};
  const dateHasRollCall: Record<string, boolean> = {};

  dates.forEach((d) => {
    const anyForDate = students.some(
      (st) =>
        asistencias.some((a) => a.fecha === d && recordBelongsToStudent(a, st)) ||
        participaciones.some((p) => p.fecha === d && recordBelongsToStudent(p, st))
    );
    dateHasRollCall[d] = anyForDate;
    dateStats[d] = {
      hasRollCall: anyForDate,
      presentes: 0,
      retardos: 0,
      faltas: 0,
      justificados: 0,
      participaciones: 0,
      sesionesConParticipacion: 0,
      puntos: 0,
      porcentaje: 0,
    };
  });

  const rows: GroupMatrixRow[] = students.map((st, idx) => {
    let aCount = 0;
    let rCount = 0;
    let fCount = 0;
    let jCount = 0;
    let sesionesConPart = 0;
    let partCount = 0;
    let puntosAcc = 0;

    const rowDates: Record<string, GroupMatrixItem> = {};

    dates.forEach((d) => {
      // Buscar asistencia del alumno en esta fecha (priorizando el registro más reciente si hay duplicados)
      const matchingAtts = asistencias.filter(
        (a) => a.fecha === d && recordBelongsToStudent(a, st)
      );
      const matchAtt = matchingAtts.length > 0 ? matchingAtts[0] : undefined;

      // Buscar participaciones del alumno en esta fecha (deduplicadas por id)
      const seenPartIds = new Set<string>();
      const matchParts = participaciones.filter((p) => {
        if (p.fecha !== d || !recordBelongsToStudent(p, st)) return false;
        if (p.id && seenPartIds.has(p.id)) return false;
        if (p.id) seenPartIds.add(p.id);
        return true;
      });

      const hasRecord = Boolean(matchAtt || matchParts.length > 0);

      if (!hasRecord && !dateHasRollCall[d]) {
        // Fecha programada sin pase de lista todavía: dejar en blanco sin inflar como 'A' ni penalizar como 'F'
        rowDates[d] = {
          rawCode: '',
          asistencia: '',
          asistenciaLabel: 'Sin pase de lista',
          participacion: 'NINGUNA',
          participacionLabel: 'Sin Participación',
          participacionConteo: 0,
          puntos: 0,
          observaciones: '',
          hasRecord: false,
        };
        return;
      }

      let stStatus: 'present' | 'late' | 'absent' | 'excused';
      if (matchAtt?.estado === 'A') {
        stStatus = 'present';
      } else if (matchAtt?.estado === 'R') {
        stStatus = 'late';
      } else if (matchAtt?.estado === 'J') {
        stStatus = 'excused';
      } else if (matchAtt?.estado === 'F') {
        stStatus = 'absent';
      } else if (matchParts.length > 0) {
        // Si tuvo participación registrada sin registro explícito de asistencia, asistió
        stStatus = 'present';
      } else {
        // Hubo pase de lista ese día para el grupo y este alumno no registró asistencia => Falta (F)
        stStatus = 'absent';
      }

      const stPartType: 'AP' | 'RP' | 'REGULAR' | 'NINGUNA' =
        matchParts.length > 0
          ? matchParts.some((p) => p.tipo === 'AP')
            ? 'AP'
            : matchParts.some((p) => p.tipo === 'REGULAR')
            ? 'REGULAR'
            : 'RP'
          : 'NINGUNA';

      const isDouble = matchParts.length >= 2;
      const rawCode = encodeRecordToSheetCode(stStatus, stPartType, isDouble);

      const dayPoints = matchParts.reduce((sum, p) => sum + (p.puntos || 0), 0);
      const dayObs = matchParts.map((p) => p.observaciones).filter(Boolean).join('; ') || matchAtt?.observaciones || '';

      const astCode: 'A' | 'R' | 'F' | 'J' =
        stStatus === 'present' ? 'A' : stStatus === 'late' ? 'R' : stStatus === 'excused' ? 'J' : 'F';

      rowDates[d] = {
        rawCode,
        asistencia: astCode,
        asistenciaLabel:
          astCode === 'A' ? 'Presente' : astCode === 'R' ? 'Retardo' : astCode === 'J' ? 'Justificado' : 'Falta',
        participacion: stPartType,
        participacionLabel:
          stPartType === 'AP'
            ? isDouble
              ? 'Doble Participación (+20 pts)'
              : 'Excelente (+10 pts)'
            : stPartType === 'REGULAR'
            ? 'Buena (+7.5 pts)'
            : stPartType === 'RP'
            ? isDouble
              ? 'Doble Participación c/Retardo (+10 pts)'
              : 'Mínima (+5 pts)'
            : 'Sin Participación',
        participacionConteo: matchParts.length,
        puntos: dayPoints,
        observaciones: dayObs,
        hasRecord: true,
      };

      if (astCode === 'A') {
        aCount++;
        dateStats[d].presentes++;
      } else if (astCode === 'R') {
        rCount++;
        dateStats[d].retardos++;
      } else if (astCode === 'J') {
        jCount++;
        dateStats[d].justificados++;
      } else {
        fCount++;
        dateStats[d].faltas++;
      }

      if (matchParts.length > 0) {
        sesionesConPart++;
        partCount += matchParts.length;
        dateStats[d].sesionesConParticipacion++;
        dateStats[d].participaciones += matchParts.length;
        dateStats[d].puntos += dayPoints;
      }
      puntosAcc += dayPoints;
    });

    const sesionesEvaluadas = aCount + rCount + fCount + jCount;
    const sesionesAsistidas = aCount + rCount;
    const effectiveAtt = aCount + rCount * 0.8 + jCount * 1.0;
    const pctAsist =
      sesionesEvaluadas > 0
        ? Math.min(100, Math.round((effectiveAtt / sesionesEvaluadas) * 1000) / 10)
        : 0;
    // Fórmula oficial acordada: Sesiones con participación (Ap/App/Rp/Rpp) ÷ sesiones asistidas (A/R)
    const pctPart =
      sesionesAsistidas > 0
        ? Math.min(100, Math.round((sesionesConPart / sesionesAsistidas) * 1000) / 10)
        : 0;

    return {
      num: idx + 1,
      id: st.id,
      matricula: st.student_code,
      nombre: st.name,
      dates: rowDates,
      sesionesEvaluadas,
      sesionesAsistidas,
      totalAsistencias: aCount,
      totalRetardos: rCount,
      totalFaltas: fCount,
      totalJustificados: jCount,
      sesionesConParticipacion: sesionesConPart,
      totalParticipaciones: partCount,
      totalPuntos: puntosAcc,
      porcentajeAsistencia: pctAsist,
      porcentajeParticipacion: pctPart,
    };
  });

  // Calcular porcentajes diarios solo sobre fechas con pase de lista
  let totalSesionesConPaseLista = 0;
  dates.forEach((d) => {
    if (dateStats[d].hasRollCall) {
      totalSesionesConPaseLista++;
      const totalPossible = Math.max(1, students.length);
      const effective = dateStats[d].presentes + dateStats[d].retardos * 0.8 + dateStats[d].justificados;
      dateStats[d].porcentaje = Math.min(100, Math.round((effective / totalPossible) * 1000) / 10);
    }
  });

  const rowsEvaluadas = rows.filter((r) => r.sesionesEvaluadas > 0);
  const avgPctAsist =
    rowsEvaluadas.length > 0
      ? Math.round((rowsEvaluadas.reduce((sum, r) => sum + r.porcentajeAsistencia, 0) / rowsEvaluadas.length) * 10) / 10
      : 0;

  const rowsConAsist = rows.filter((r) => r.sesionesAsistidas > 0);
  const avgPctPart =
    rowsConAsist.length > 0
      ? Math.round((rowsConAsist.reduce((sum, r) => sum + r.porcentajeParticipacion, 0) / rowsConAsist.length) * 10) / 10
      : 0;

  const totalPoints = rows.reduce((sum, r) => sum + r.totalPuntos, 0);

  return {
    totalStudents: students.length,
    totalDates: dates.length,
    totalSesionesConPaseLista,
    dates,
    rows,
    dateStats,
    promedioAsistenciaGlobal: avgPctAsist,
    promedioParticipacionGlobal: avgPctPart,
    totalPuntosGlobal: totalPoints,
  };
}

/**
 * Convierte índice 0-based de columna a letra de hoja de cálculo (0 -> A, 25 -> Z, 26 -> AA)
 */
function colIndexToLetter(colIdx: number): string {
  let letter = '';
  let n = colIdx + 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    n = Math.floor((n - 1) / 26);
  }
  return letter;
}

/**
 * Construye una hoja XLSX compatible al 100% con Google Sheets para una materia.
 * Muestra únicamente los días con clase impartida (sin columnas vacías intermedias si ya hay registros),
 * con letras claras (A, AP, APP, R, RP, RPP, J, F) y fórmulas dinámicas horizontales al final
 * para % Asistencia y % Participación (días con participación ÷ días asistidos A/R).
 */
export function buildCourseGoogleSheetWorksheet(params: {
  courseMateria: string;
  courseGrupo: string;
  carrera?: string;
  docenteNombre?: string;
  ciclo?: string;
  horarioResumen?: string;
  closingDate?: string;
  onlyImpartedDates?: boolean;
  matrix: GroupMatrixSummary;
}): XLSX.WorkSheet {
  const {
    courseMateria,
    courseGrupo,
    carrera = 'Licenciatura Oficial UNRC',
    docenteNombre = 'Dr. Adrian Silva',
    ciclo = '2026-2',
    horarioResumen = '',
    closingDate = SEMESTER_CLOSING_DATE,
    onlyImpartedDates = true,
    matrix,
  } = params;

  // Mostrar solo los días que tuvieron clase/pase de lista (evita columnas vacías entre el último día y los porcentajes).
  // Si el curso aún no tiene pases registrados, conserva las fechas programadas hasta el 18 dic listas para llenar.
  const impartedDates = matrix.dates.filter((d) => matrix.dateStats[d]?.hasRollCall);
  const dates = onlyImpartedDates && impartedDates.length > 0 ? impartedDates : matrix.dates;

  const firstDateColIdx = 3; // Col D (0=A No, 1=B Matricula, 2=C Nombre)
  const lastDateColIdx = firstDateColIdx + dates.length - 1;
  const firstDateCol = colIndexToLetter(firstDateColIdx);
  const lastDateCol = colIndexToLetter(Math.max(firstDateColIdx, lastDateColIdx));

  const asistColIdx = firstDateColIdx + dates.length;
  const retColIdx = asistColIdx + 1;
  const justColIdx = asistColIdx + 2;
  const faltColIdx = asistColIdx + 3;
  const evalColIdx = asistColIdx + 4;
  const sesPartColIdx = asistColIdx + 5;
  const totPartColIdx = asistColIdx + 6;
  const pctAsistColIdx = asistColIdx + 7;
  const pctPartColIdx = asistColIdx + 8;

  const asistCol = colIndexToLetter(asistColIdx);
  const retCol = colIndexToLetter(retColIdx);
  const justCol = colIndexToLetter(justColIdx);
  const faltCol = colIndexToLetter(faltColIdx);
  const evalCol = colIndexToLetter(evalColIdx);
  const sesPartCol = colIndexToLetter(sesPartColIdx);
  const totPartCol = colIndexToLetter(totPartColIdx);
  const pctAsistCol = colIndexToLetter(pctAsistColIdx);
  const pctPartCol = colIndexToLetter(pctPartColIdx);

  const periodLabel =
    dates.length > 0
      ? `${formatDateColumnLabel(dates[0])} al ${formatDateColumnLabel(dates[dates.length - 1])} (Corte hasta ${closingDate})`
      : `Inicio de ciclo al ${closingDate}`;

  const sheetData: any[][] = [
    ['UNIVERSIDAD NACIONAL ROSARIO CASTELLANOS (UNRC) — CAMPUS TIJUANA'],
    ['REPORTE OFICIAL DE ASISTENCIA Y PARTICIPACIÓN POR DÍA DE CLASE'],
    [
      `Materia: ${courseMateria}`,
      `Grupo: ${courseGrupo}`,
      `Carrera: ${carrera}`,
      `Docente: ${docenteNombre}`,
      `Ciclo: ${ciclo}`,
      `Periodo: ${periodLabel}`,
      ...(horarioResumen ? [`Horario: ${horarioResumen}`] : []),
    ],
    [
      'CLAVE DE LETRAS:   A = Asistencia   |   AP = Asistencia + Participación   |   APP = Asistencia + 2 Participaciones   |   R = Retardo (0.8)   |   RP = Retardo + Participación   |   J = Justificado   |   F = Falta',
    ],
    [
      'No.',
      'Matrícula',
      'Nombre del Alumno',
      ...dates.map((d) => formatDateColumnLabel(d)),
      'Asistencias (A)',
      'Retardos (R)',
      'Justificados (J)',
      'Faltas (F)',
      'Días de Clase',
      'Días c/Part. (AP)',
      'Total Part.',
      '% Asistencia',
      '% Participación',
    ],
  ];

  const firstStudentExcelRow = 6; // 1-indexed row where student #1 begins

  matrix.rows.forEach((r) => {
    sheetData.push([
      r.num,
      r.matricula,
      r.nombre,
      ...dates.map((d) => r.dates[d]?.rawCode ?? ''),
      r.totalAsistencias,
      r.totalRetardos,
      r.totalJustificados,
      r.totalFaltas,
      r.sesionesEvaluadas,
      r.sesionesConParticipacion,
      r.totalParticipaciones,
      r.porcentajeAsistencia / 100,
      r.porcentajeParticipacion / 100,
    ]);
  });

  // Fila de totales/promedios del grupo
  const lastStudentExcelRow = firstStudentExcelRow + matrix.rows.length - 1;
  const totalsExcelRow = lastStudentExcelRow + 1;

  sheetData.push([
    '',
    'TOTALES / PROMEDIO',
    `Total Alumnos: ${matrix.totalStudents} (${matrix.totalSesionesConPaseLista} sesiones c/lista)`,
    ...dates.map((d) =>
      matrix.dateStats[d]?.hasRollCall
        ? `${matrix.dateStats[d].presentes}A/${matrix.dateStats[d].retardos}R/${matrix.dateStats[d].faltas}F`
        : ''
    ),
    matrix.rows.reduce((s, r) => s + r.totalAsistencias, 0),
    matrix.rows.reduce((s, r) => s + r.totalRetardos, 0),
    matrix.rows.reduce((s, r) => s + r.totalJustificados, 0),
    matrix.rows.reduce((s, r) => s + r.totalFaltas, 0),
    matrix.totalSesionesConPaseLista,
    matrix.rows.reduce((s, r) => s + r.sesionesConParticipacion, 0),
    matrix.rows.reduce((s, r) => s + r.totalParticipaciones, 0),
    matrix.promedioAsistenciaGlobal / 100,
    matrix.promedioParticipacionGlobal / 100,
  ]);

  const ws = XLSX.utils.aoa_to_sheet(sheetData);

  // Inyectar fórmulas dinámicas compatibles con Excel y Google Sheets por cada alumno
  if (dates.length > 0 && matrix.rows.length > 0) {
    matrix.rows.forEach((r, idx) => {
      const rowNum = firstStudentExcelRow + idx;
      const range = `${firstDateCol}${rowNum}:${lastDateCol}${rowNum}`;

      ws[`${asistCol}${rowNum}`] = { t: 'n', v: r.totalAsistencias, f: `COUNTIF(${range},"A*")` };
      ws[`${retCol}${rowNum}`] = { t: 'n', v: r.totalRetardos, f: `COUNTIF(${range},"R*")` };
      ws[`${justCol}${rowNum}`] = { t: 'n', v: r.totalJustificados, f: `COUNTIF(${range},"J")` };
      ws[`${faltCol}${rowNum}`] = { t: 'n', v: r.totalFaltas, f: `COUNTIF(${range},"F")` };
      ws[`${evalCol}${rowNum}`] = { t: 'n', v: r.sesionesEvaluadas, f: `COUNTA(${range})` };
      ws[`${sesPartCol}${rowNum}`] = { t: 'n', v: r.sesionesConParticipacion, f: `COUNTIF(${range},"*p*")` };
      ws[`${totPartCol}${rowNum}`] = {
        t: 'n',
        v: r.totalParticipaciones,
        f: `COUNTIF(${range},"*p*")+COUNTIF(${range},"*pp")`,
      };
      ws[`${pctAsistCol}${rowNum}`] = {
        t: 'n',
        v: r.porcentajeAsistencia / 100,
        f: `IF(${evalCol}${rowNum}>0,(${asistCol}${rowNum}+${retCol}${rowNum}*0.8+${justCol}${rowNum})/${evalCol}${rowNum},0)`,
        z: '0.0%',
      };
      ws[`${pctPartCol}${rowNum}`] = {
        t: 'n',
        v: r.porcentajeParticipacion / 100,
        f: `IF((${asistCol}${rowNum}+${retCol}${rowNum})>0,${sesPartCol}${rowNum}/(${asistCol}${rowNum}+${retCol}${rowNum}),0)`,
        z: '0.0%',
      };
    });

    // Fórmulas de totales/promedios en la última fila
    ws[`${asistCol}${totalsExcelRow}`] = {
      t: 'n',
      v: matrix.rows.reduce((s, r) => s + r.totalAsistencias, 0),
      f: `SUM(${asistCol}${firstStudentExcelRow}:${asistCol}${lastStudentExcelRow})`,
    };
    ws[`${retCol}${totalsExcelRow}`] = {
      t: 'n',
      v: matrix.rows.reduce((s, r) => s + r.totalRetardos, 0),
      f: `SUM(${retCol}${firstStudentExcelRow}:${retCol}${lastStudentExcelRow})`,
    };
    ws[`${justCol}${totalsExcelRow}`] = {
      t: 'n',
      v: matrix.rows.reduce((s, r) => s + r.totalJustificados, 0),
      f: `SUM(${justCol}${firstStudentExcelRow}:${justCol}${lastStudentExcelRow})`,
    };
    ws[`${faltCol}${totalsExcelRow}`] = {
      t: 'n',
      v: matrix.rows.reduce((s, r) => s + r.totalFaltas, 0),
      f: `SUM(${faltCol}${firstStudentExcelRow}:${faltCol}${lastStudentExcelRow})`,
    };
    ws[`${sesPartCol}${totalsExcelRow}`] = {
      t: 'n',
      v: matrix.rows.reduce((s, r) => s + r.sesionesConParticipacion, 0),
      f: `SUM(${sesPartCol}${firstStudentExcelRow}:${sesPartCol}${lastStudentExcelRow})`,
    };
    ws[`${totPartCol}${totalsExcelRow}`] = {
      t: 'n',
      v: matrix.rows.reduce((s, r) => s + r.totalParticipaciones, 0),
      f: `SUM(${totPartCol}${firstStudentExcelRow}:${totPartCol}${lastStudentExcelRow})`,
    };
    ws[`${pctAsistCol}${totalsExcelRow}`] = {
      t: 'n',
      v: matrix.promedioAsistenciaGlobal / 100,
      f: `IFERROR(AVERAGE(${pctAsistCol}${firstStudentExcelRow}:${pctAsistCol}${lastStudentExcelRow}),0)`,
      z: '0.0%',
    };
    ws[`${pctPartCol}${totalsExcelRow}`] = {
      t: 'n',
      v: matrix.promedioParticipacionGlobal / 100,
      f: `IFERROR(AVERAGE(${pctPartCol}${firstStudentExcelRow}:${pctPartCol}${lastStudentExcelRow}),0)`,
      z: '0.0%',
    };
  }

  // Ancho de columnas legible en Google Sheets y Excel
  ws['!cols'] = [
    { wch: 5 },  // No.
    { wch: 16 }, // Matrícula
    { wch: 36 }, // Nombre
    ...dates.map(() => ({ wch: 9 })),
    { wch: 11 }, // Asist
    { wch: 9 },  // Ret
    { wch: 9 },  // Just
    { wch: 10 }, // Faltas
    { wch: 13 }, // Sesiones Eval
    { wch: 15 }, // Sesiones c/Part
    { wch: 11 }, // Total Part
    { wch: 14 }, // % Asistencia
    { wch: 16 }, // % Participación
  ];

  return ws;
}

/**
 * Genera el texto TSV (separado por tabulaciones) de toda la matriz horizontal de un grupo
 * listo para copiar y pegar directamente (Ctrl+V) en una hoja de Google Sheets
 */
export function buildGoogleSheetsCopyableMatrixTSV(params: {
  matrix: GroupMatrixSummary;
  onlyImpartedDates?: boolean;
}): string {
  const { matrix, onlyImpartedDates = true } = params;
  const impartedDates = matrix.dates.filter((d) => matrix.dateStats[d]?.hasRollCall);
  const dates = onlyImpartedDates && impartedDates.length > 0 ? impartedDates : matrix.dates;

  const header = [
    'No.',
    'Matrícula',
    'Nombre del Alumno',
    ...dates.map((d) => formatDateColumnLabel(d)),
    'Asistencias (A)',
    'Retardos (R)',
    'Justificados (J)',
    'Faltas (F)',
    'Días de Clase',
    'Días c/Part. (AP)',
    'Total Part.',
    '% Asistencia',
    '% Participación',
  ];

  const lines = [header.join('\t')];
  matrix.rows.forEach((r) => {
    lines.push(
      [
        r.num,
        r.matricula,
        r.nombre,
        ...dates.map((d) => r.dates[d]?.rawCode ?? ''),
        r.totalAsistencias,
        r.totalRetardos,
        r.totalJustificados,
        r.totalFaltas,
        r.sesionesEvaluadas,
        r.sesionesConParticipacion,
        r.totalParticipaciones,
        `${r.porcentajeAsistencia.toFixed(1)}%`,
        `${r.porcentajeParticipacion.toFixed(1)}%`,
      ].join('\t')
    );
  });

  return lines.join('\n');
}

/**
 * Genera y descarga un libro .xlsx CONSOLIDADO con TODAS las materias impartidas (1 pestaña por materia + Resumen General),
 * desde el inicio del ciclo hasta el 18 de diciembre, con letras UNRC y fórmulas horizontales de % Asistencia y % Participación,
 * listo para subir/importar directamente a Google Sheets.
 */
export function exportAllCoursesGoogleSheetsWorkbook(params: {
  allAlumnos: Alumno[];
  allAsistencias: Asistencia[];
  allParticipaciones: Participacion[];
  closingDate?: string;
  docenteNombre?: string;
  ciclo?: string;
}): {
  filename: string;
  coursesExported: number;
  totalStudents: number;
  totalSessionsWithRollCall: number;
} {
  const {
    allAlumnos,
    allAsistencias,
    allParticipaciones,
    closingDate = SEMESTER_CLOSING_DATE,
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

  const courseHorarios: Record<string, string> = {
    lac_matematicas: 'Miércoles 07:00-09:00 (Presencial) | Sábado 09:00-11:00 (En línea)',
    hospedaje: 'Miércoles 09:00-11:00 (Presencial) | Sábado 07:00-09:00 (En línea)',
    ciencia_datos: 'Lunes 07:00-09:00 (En línea) | Viernes 07:00-09:00 (Presencial)',
    estructura_datos: 'Martes 07:00-09:00 (En línea) | Jueves 07:00-09:00 (Presencial)',
    nosql: 'Martes 09:00-11:00 (En línea) | Jueves 09:00-11:00 (Presencial)',
  };

  const tabNames: Record<string, string> = {
    lac_matematicas: '1. Matematicas PHLAC-203',
    hospedaje: '2. Hospedaje PHLTUR-201',
    ciencia_datos: '3. Prog Ciencia PHLCDN-201',
    estructura_datos: '4. Est Datos PHLCDN-301',
    nosql: '5. BD NoSQL PHLCDN-401',
  };

  const orderedIds = ['lac_matematicas', 'hospedaje', 'ciencia_datos', 'estructura_datos', 'nosql'];
  const orderedCourses = orderedIds
    .map((id) => OFFICIAL_GOOGLE_SHEETS_REGISTRY.find((c) => c.id === id))
    .filter((c): c is CourseGoogleSheetConfig => Boolean(c));

  const summaryRows: any[][] = [
    ['UNIVERSIDAD NACIONAL ROSARIO CASTELLANOS (UNRC) — CAMPUS TIJUANA'],
    ['REPORTE CONSOLIDADO DE ASISTENCIAS Y PARTICIPACIONES — TODAS LAS MATERIAS'],
    [`Docente Titular: ${docenteNombre}`, `Ciclo Escolar: ${ciclo}`, `Corte hasta: ${closingDate} (18 de diciembre)`, `Emitido: ${new Date().toLocaleString('es-MX')}`],
    [],
    [
      'No.',
      'Materia / Asignatura',
      'Grupo',
      'Carrera',
      'Horario Oficial',
      'Alumnos',
      'Sesiones Programadas (al 18 Dic)',
      'Sesiones c/Pase de Lista',
      'Promedio % Asistencia',
      'Promedio % Participación',
      'Total Participaciones',
      'Pestaña del Libro',
    ],
  ];

  const courseSheetsToAppend: Array<{ name: string; ws: XLSX.WorkSheet }> = [];
  let grandTotalStudents = 0;
  let grandTotalSessions = 0;

  orderedCourses.forEach((config, cIdx) => {
    const grpNorm = norm(config.grupo);

    // 1. Filtrar alumnos reales del grupo (excluyendo registros sintéticos duplicados cuando ya existe el alumno real)
    const rawGroupAlumnos = allAlumnos.filter((a) => {
      const ag = norm(a.grupo);
      if (ag === grpNorm) return true;
      return config.grupoKeywords.some((k) => ag.includes(norm(k)));
    });

    const realAlumnos = rawGroupAlumnos.filter(
      (a) => !/^(LAC|TUR|LCDN)-2026-\d+$/i.test(a.matricula || '')
    );
    const syntheticAlumnos = rawGroupAlumnos.filter((a) =>
      /^(LAC|TUR|LCDN)-2026-\d+$/i.test(a.matricula || '')
    );

    const studentsList: Array<{ id: string; name: string; student_code: string }> = [];
    const pushIfNotDuplicate = (st: { id: string; name: string; student_code: string }) => {
      const already = studentsList.some(
        (existing) =>
          existing.student_code === st.student_code || namesMatchStudent(existing.name, st.name)
      );
      if (!already) studentsList.push(st);
    };

    realAlumnos.forEach((a) =>
      pushIfNotDuplicate({
        id: a.id,
        name: `${a.nombre} ${a.apellido_paterno} ${a.apellido_materno || ''}`.trim(),
        student_code: a.matricula,
      })
    );

    // Agregar respaldos oficiales únicamente si faltan alumnos (e.g., Jessica Lizeth Mata Bautista en LAC)
    if (config.id === 'lac_matematicas') {
      LAC_STUDENTS_OFFICIAL.forEach((s) =>
        pushIfNotDuplicate({
          id: `al-lac-${s.matricula.toLowerCase()}`,
          name: `${s.nombre} ${s.apellidoPaterno} ${s.apellidoMaterno}`.trim(),
          student_code: s.matricula,
        })
      );
    } else if (config.id === 'hospedaje') {
      HOSPEDAJE_STUDENTS_OFFICIAL.forEach((s) =>
        pushIfNotDuplicate({
          id: `al-tur-${s.matricula.toLowerCase()}`,
          name: `${s.nombre} ${s.apellidoPaterno} ${s.apellidoMaterno}`.trim(),
          student_code: s.matricula,
        })
      );
    } else if (config.id === 'ciencia_datos') {
      CIENCIA_DATOS_STUDENTS_OFFICIAL.forEach((s) =>
        pushIfNotDuplicate({
          id: `al-lcdn201-${s.matricula.toLowerCase()}`,
          name: `${s.nombre} ${s.apellidoPaterno} ${s.apellidoMaterno}`.trim(),
          student_code: s.matricula,
        })
      );
    } else if (studentsList.length === 0) {
      syntheticAlumnos.forEach((a) =>
        pushIfNotDuplicate({
          id: a.id,
          name: `${a.nombre} ${a.apellido_paterno} ${a.apellido_materno || ''}`.trim(),
          student_code: a.matricula,
        })
      );
    }

    studentsList.sort((a, b) => a.name.localeCompare(b.name, 'es'));

    // 2. Filtrar asistencias y participaciones correspondientes a esta materia/grupo.
    // Normaliza fechas ISO (YYYY-MM-DD...) y NUNCA descarta un registro que pertenece a un alumno del grupo
    // salvo que indique explícitamente otra materia distinta.
    const otherCoursesKeywords = orderedCourses
      .filter((oc) => oc.id !== config.id)
      .flatMap((oc) => oc.materiaKeywords.map((k) => norm(k)));

    const normalizeFecha = (f?: string) => (f ? String(f).trim().slice(0, 10) : '');

    const belongsToCourse = (rec: { materia?: string; grupo_id?: string; curso_id?: string; alumno_id?: string; alumno?: any }) => {
      const rm = norm(rec.materia);
      const rg = norm(rec.grupo_id);
      const rc = norm(rec.curso_id);

      const matchesStudent = studentsList.some((st) => recordBelongsToStudent(rec, st));

      if (rg && (rg === grpNorm || config.grupoKeywords.some((k) => rg.includes(norm(k))))) return true;
      if (rc && (rc.includes(norm(config.id)) || config.grupoKeywords.some((k) => rc.includes(norm(k))))) return true;
      if (rm && config.materiaKeywords.some((k) => rm.includes(norm(k)))) return true;

      // Si el alumno pertenece a este grupo (cada alumno UNRC pertenece a 1 solo grupo con el docente),
      // incluir su registro siempre que no esté etiquetado explícitamente con otra materia diferente.
      if (matchesStudent) {
        const explicitlyOtherMateria =
          rm.length > 0 && otherCoursesKeywords.some((ok) => ok.length >= 4 && rm.includes(ok));
        if (!explicitlyOtherMateria) return true;
      }
      return false;
    };

    const courseAsistencias = allAsistencias
      .map((a) => ({ ...a, fecha: normalizeFecha(a.fecha) }))
      .filter((a) => a.fecha && a.fecha <= closingDate && belongsToCourse(a));
    const courseParticipaciones = allParticipaciones
      .map((p) => ({ ...p, fecha: normalizeFecha(p.fecha) }))
      .filter((p) => p.fecha && p.fecha <= closingDate && belongsToCourse(p));

    // 3. Unir fechas programadas (hasta 18 dic) con cualquier fecha real con pase de lista (hasta 18 dic)
    const datesSet = new Set<string>(config.classDates.filter((d) => d <= closingDate));
    courseAsistencias.forEach((a) => {
      if (a.fecha && a.fecha <= closingDate) datesSet.add(a.fecha);
    });
    courseParticipaciones.forEach((p) => {
      if (p.fecha && p.fecha <= closingDate) datesSet.add(p.fecha);
    });

    const matrix = generateGroupMatrixData({
      students: studentsList,
      dates: Array.from(datesSet).sort(),
      asistencias: courseAsistencias,
      participaciones: courseParticipaciones,
      courseId: config.id,
      materia: config.materia,
      grupo: config.grupo,
      closingDate,
    });

    const tabName = tabNames[config.id] || config.grupo.slice(0, 31);
    const ws = buildCourseGoogleSheetWorksheet({
      courseMateria: config.materia,
      courseGrupo: config.grupo,
      carrera: config.carrera,
      docenteNombre,
      ciclo,
      horarioResumen: courseHorarios[config.id] || '',
      closingDate,
      matrix,
    });

    courseSheetsToAppend.push({ name: tabName, ws });
    grandTotalStudents += matrix.totalStudents;
    grandTotalSessions += matrix.totalSesionesConPaseLista;

    summaryRows.push([
      cIdx + 1,
      config.materia,
      config.grupo,
      config.carrera,
      courseHorarios[config.id] || '',
      matrix.totalStudents,
      matrix.totalDates,
      matrix.totalSesionesConPaseLista,
      `${matrix.promedioAsistenciaGlobal.toFixed(1)}%`,
      `${matrix.promedioParticipacionGlobal.toFixed(1)}%`,
      matrix.rows.reduce((s, r) => s + r.totalParticipaciones, 0),
      tabName,
    ]);
  });

  summaryRows.push([]);
  summaryRows.push(['GLOSARIO DE SIMBOLOGÍA Y FÓRMULAS OFICIALES UNRC']);
  summaryRows.push(['A', 'Asistencia / Presente (valor 1.0 en % Asistencia)']);
  summaryRows.push(['Ap', 'Asistencia + 1 Participación destacada (+10 pts)']);
  summaryRows.push(['App', 'Asistencia + Doble Participación destacada (+20 pts)']);
  summaryRows.push(['R', 'Retardo (valor 0.8 en % Asistencia)']);
  summaryRows.push(['Rp', 'Retardo + 1 Participación (+5 pts)']);
  summaryRows.push(['Rpp', 'Retardo + Doble Participación (+10 pts)']);
  summaryRows.push(['J', 'Justificado oficial (valor 1.0 en % Asistencia)']);
  summaryRows.push(['F', 'Falta / Inasistencia']);
  summaryRows.push(['% Asistencia', '= (Asistencias A + Retardos R * 0.8 + Justificados J) ÷ Sesiones Evaluadas con pase de lista']);
  summaryRows.push(['% Participación', '= Sesiones con participación (Ap/App/Rp/Rpp) ÷ Sesiones asistidas por el alumno (A + R)']);

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [
    { wch: 6 },
    { wch: 38 },
    { wch: 18 },
    { wch: 42 },
    { wch: 52 },
    { wch: 10 },
    { wch: 24 },
    { wch: 22 },
    { wch: 20 },
    { wch: 22 },
    { wch: 20 },
    { wch: 28 },
  ];

  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen General');
  courseSheetsToAppend.forEach(({ name, ws }) => {
    XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
  });

  const filename = `Reporte_GoogleSheets_UNRC_Todas_Materias_hasta_${closingDate}.xlsx`;
  XLSX.writeFile(wb, filename);

  return {
    filename,
    coursesExported: courseSheetsToAppend.length,
    totalStudents: grandTotalStudents,
    totalSessionsWithRollCall: grandTotalSessions,
  };
}

/**
 * Genera y descarga el libro de Excel oficial (.xlsx) de Respaldo Secundario para cualquier grupo
 * Compatible directamente con Google Sheets con fórmulas horizontales de % Asistencia y % Participación.
 */
export function exportGroupSecondaryBackupExcel(params: {
  courseMateria: string;
  courseGrupo: string;
  carrera?: string;
  docenteNombre?: string;
  ciclo?: string;
  students: Array<{ id: string; name: string; student_code: string }>;
  dates: string[];
  asistencias: Asistencia[];
  participaciones: Participacion[];
  closingDate?: string;
}): void {
  const {
    courseMateria,
    courseGrupo,
    carrera = 'Licenciatura Oficial UNRC',
    docenteNombre = 'Dr. Adrian Silva',
    ciclo = '2026-2',
    students,
    dates,
    asistencias,
    participaciones,
    closingDate = SEMESTER_CLOSING_DATE,
  } = params;

  const matrix = generateGroupMatrixData({
    students,
    dates,
    asistencias,
    participaciones,
    closingDate,
  });

  // 1. Hoja Matriz Sábana de Asistencias y Participaciones con fórmulas dinámicas para Google Sheets
  const ws1 = buildCourseGoogleSheetWorksheet({
    courseMateria,
    courseGrupo,
    carrera,
    docenteNombre,
    ciclo,
    closingDate,
    matrix,
  });

  // 2. Hoja Historial Detallado Fila por Fila (solo fechas con pase de lista)
  const sheet2Data: any[] = [
    [
      'No.',
      'Matrícula',
      'Nombre del Alumno',
      'Día / Fecha de Clase',
      'Estado Asistencia',
      'Código Simbología UNRC',
      'Participación Registrada',
      'Puntos Otorgados',
      'Observaciones / Intervención',
    ],
  ];

  let detailedCounter = 1;
  matrix.rows.forEach((st) => {
    matrix.dates.forEach((d) => {
      const item = st.dates[d];
      if (!item || !item.hasRecord) return;
      sheet2Data.push([
        detailedCounter++,
        st.matricula,
        st.nombre,
        d,
        item.asistenciaLabel,
        item.rawCode,
        item.participacionLabel,
        item.puntos,
        item.observaciones || 'Registro regular de clase',
      ]);
    });
  });

  // 3. Hoja Resumen Ejecutivo del Grupo
  const sheet3Data: any[] = [
    ['FICHA EJECUTIVA DE RESPALDO SECUNDARIO UNRC'],
    ['Metadato', 'Valor Oficial'],
    ['Materia', courseMateria],
    ['Grupo Oficial', courseGrupo],
    ['Carrera', carrera],
    ['Docente Titular', docenteNombre],
    ['Ciclo Escolar', ciclo],
    ['Fecha de Cierre del Periodo', closingDate],
    ['Total Alumnos Matriculados', matrix.totalStudents],
    ['Total Sesiones Programadas (al 18 Dic)', matrix.totalDates],
    ['Total Sesiones con Pase de Lista', matrix.totalSesionesConPaseLista],
    ['Promedio Global de Asistencia', `${matrix.promedioAsistenciaGlobal.toFixed(1)}%`],
    ['Promedio Global de Participación (sobre asistencias)', `${matrix.promedioParticipacionGlobal.toFixed(1)}%`],
    ['Total Participaciones Registradas', matrix.rows.reduce((s, r) => s + r.totalParticipaciones, 0)],
    ['Total Puntos de Participación Acumulados', `${matrix.totalPuntosGlobal} pts`],
    ['Fecha de Generación del Respaldo', new Date().toLocaleString('es-MX')],
    ['Plataforma de Generación', 'Portal Docente UNRC - Reporte Google Sheets Oficial'],
    [],
    ['GLOSARIO DE SIMBOLOGÍA Y FÓRMULAS OFICIALES UNRC'],
    ['A', 'Asistencia / Presente'],
    ['Ap', 'Asistencia + 1 Participación Destacada (+10 pts)'],
    ['App', 'Asistencia + Doble Participación Destacada (+20 pts)'],
    ['R', 'Retardo (0.8 en % Asistencia)'],
    ['Rp', 'Retardo con Participación (+5 pts)'],
    ['Rpp', 'Retardo con Doble Participación (+10 pts)'],
    ['F', 'Falta / Inasistencia oficial'],
    ['J', 'Falta Justificada con comprobante médico/oficial'],
    ['% Asistencia', '(A + R*0.8 + J) ÷ Sesiones Evaluadas'],
    ['% Participación', 'Sesiones con participación (Ap/App/Rp/Rpp) ÷ Sesiones asistidas (A + R)'],
  ];

  // Construir Workbook
  const wb = XLSX.utils.book_new();

  const ws2 = XLSX.utils.aoa_to_sheet(sheet2Data);
  const ws3 = XLSX.utils.aoa_to_sheet(sheet3Data);

  XLSX.utils.book_append_sheet(wb, ws1, 'Sábana Matriz Fechas');
  XLSX.utils.book_append_sheet(wb, ws2, 'Historial Detallado Alumnos');
  XLSX.utils.book_append_sheet(wb, ws3, 'Resumen Ejecutivo');

  const cleanG = courseGrupo.replace(/[^a-zA-Z0-9]/g, '_');
  const cleanM = courseMateria.slice(0, 20).replace(/[^a-zA-Z0-9]/g, '_');
  XLSX.writeFile(wb, `Respaldo_GoogleSheets_${cleanG}_${cleanM}_al_${closingDate}.xlsx`);
}

/**
 * Descarga el respaldo secundario en formato CSV plano
 */
export function exportGroupSecondaryBackupCsv(params: {
  courseMateria: string;
  courseGrupo: string;
  students: Array<{ id: string; name: string; student_code: string }>;
  dates: string[];
  asistencias: Asistencia[];
  participaciones: Participacion[];
  closingDate?: string;
}): void {
  const { courseMateria, courseGrupo, students, dates, asistencias, participaciones, closingDate = SEMESTER_CLOSING_DATE } = params;
  const matrix = generateGroupMatrixData({ students, dates, asistencias, participaciones, closingDate });

  const headers = [
    'No',
    'Matricula',
    'Nombre',
    ...matrix.dates.map((d) => formatDateColumnLabel(d)),
    'Asist_A',
    'Ret_R',
    'Just_J',
    'Faltas_F',
    'Sesiones_Eval',
    'Sesiones_Con_Part',
    'Total_Part',
    'Pct_Asistencia',
    'Pct_Participacion',
  ];
  const lines: string[] = [headers.join(',')];

  matrix.rows.forEach((st) => {
    const safeName = `"${st.nombre.replace(/"/g, '""')}"`;
    lines.push(
      [
        st.num,
        st.matricula,
        safeName,
        ...matrix.dates.map((d) => st.dates[d]?.rawCode ?? ''),
        st.totalAsistencias,
        st.totalRetardos,
        st.totalJustificados,
        st.totalFaltas,
        st.sesionesEvaluadas,
        st.sesionesConParticipacion,
        st.totalParticipaciones,
        `${st.porcentajeAsistencia.toFixed(1)}%`,
        `${st.porcentajeParticipacion.toFixed(1)}%`,
      ].join(',')
    );
  });

  const csvContent = '\uFEFF' + lines.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const cleanG = courseGrupo.replace(/[^a-zA-Z0-9]/g, '_');
  link.setAttribute('download', `Reporte_GoogleSheets_${cleanG}_${courseMateria.slice(0, 15)}_al_${closingDate}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

