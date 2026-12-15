import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import ExcelJS from 'exceljs';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  ACCOUNT_ROWS,
  CATEGORY_LABELS,
  ITEM_KEYS,
  MASTER_SCHOOLS,
  REPORT_PERIODS,
  computeAccountTotals,
  mergeItemMaps,
} from './src/data/bospMaster.ts';
import type {
  ReportPeriodKey,
  SchoolCategory,
  SchoolLevel,
  SchoolStatus,
} from './src/data/bospMaster.ts';

dotenv.config();

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'bosp-store.json');

// Session signing secret read from env with strong in-memory random fallback
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// Pre-computed salted scrypt digest for the requested initial Dinas credential ("disdikbud")
const INITIAL_DINAS_USERNAME = 'disdikbud';
const INITIAL_DINAS_PASSWORD_HASH =
  'bosp_atam_dinas_2026_salt:51c483f7fbd415a5adf23fec4e81c8f2f5ca19c09b2d3f77c80f1eb1a08b7bcb86eb83c308bc0c489c3ca2f210364eb966c3df1d611b72fd33a064a40c15045c';

const VALID_PERIODS = new Set<ReportPeriodKey>(REPORT_PERIODS.map((p) => p.key));
const VALID_ITEM_KEYS = new Set<string>(ITEM_KEYS);

interface Signatories {
  pengawas: string;
  komite: string;
  kepalaSekolah: string;
  nipKepala: string;
}

interface SchoolRecord {
  id: string;
  orderNo: number;
  name: string;
  level: SchoolLevel;
  status: SchoolStatus;
  category: SchoolCategory;
  username: string;
  password: string;
  isActive: boolean;
  draftReports: Partial<Record<ReportPeriodKey, Record<string, number>>>;
  syncedReports: Partial<Record<ReportPeriodKey, Record<string, number>>>;
  draftUpdatedAt: Partial<Record<ReportPeriodKey, string>>;
  syncedAt: Partial<Record<ReportPeriodKey, string>>;
  signatories: Signatories;
}

interface StoreData {
  dinasUsername: string;
  dinasPasswordHash: string;
  schools: SchoolRecord[];
}

interface SessionPayload {
  role: 'dinas' | 'school';
  username: string;
  schoolId?: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  auth?: SessionPayload;
}

function hashPasswordScrypt(password: string, existingSalt?: string): string {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

function safeCompareText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function createInitialStore(): StoreData {
  return {
    dinasUsername: INITIAL_DINAS_USERNAME,
    dinasPasswordHash: INITIAL_DINAS_PASSWORD_HASH,
    schools: MASTER_SCHOOLS.map((s) => ({
      id: s.id,
      orderNo: s.orderNo,
      name: s.name,
      level: s.level,
      status: s.status,
      category: s.category,
      username: s.username,
      password: s.defaultPassword,
      isActive: false,
      draftReports: {},
      syncedReports: {},
      draftUpdatedAt: {},
      syncedAt: {},
      signatories: {
        pengawas: '',
        komite: '',
        kepalaSekolah: '',
        nipKepala: '',
      },
    })),
  };
}

function loadStore(): StoreData {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreData;
    if (!parsed || !Array.isArray(parsed.schools)) {
      throw new Error('Invalid store format');
    }
    return parsed;
  } catch {
    const initial = createInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
}

let store: StoreData = loadStore();
let writeQueue: Promise<void> = Promise.resolve();

function persistStore(): Promise<void> {
  const snapshot = JSON.stringify(store);
  writeQueue = writeQueue.then(async () => {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmpPath = `${STORE_PATH}.${process.pid}.tmp`;
    await fs.promises.writeFile(tmpPath, snapshot, 'utf-8');
    await fs.promises.rename(tmpPath, STORE_PATH);
  });
  return writeQueue;
}

function signToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')) as SessionPayload;
    if (!payload || typeof payload.exp !== 'number' || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sesi login tidak ditemukan. Silakan masuk kembali.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Sesi login telah berakhir. Silakan masuk kembali.' });
    return;
  }
  req.auth = payload;
  next();
}

function requireDinas(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.auth?.role !== 'dinas') {
      res.status(403).json({ error: 'Akses ditolak. Hanya untuk admin Dinas.' });
      return;
    }
    next();
  });
}

function requireSchool(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.auth?.role !== 'school' || !req.auth.schoolId) {
      res.status(403).json({ error: 'Akses ditolak. Hanya untuk akun Sekolah.' });
      return;
    }
    const school = store.schools.find((s) => s.id === req.auth?.schoolId);
    if (!school) {
      res.status(404).json({ error: 'Data sekolah tidak ditemukan.' });
      return;
    }
    if (!school.isActive) {
      res.status(403).json({ error: 'Akun sekolah dinonaktifkan oleh Dinas. Hubungi admin Dinas.' });
      return;
    }
    next();
  });
}

function sanitizeItemsMap(raw: unknown): Record<string, number> {
  const clean: Record<string, number> = {};
  if (!raw || typeof raw !== 'object') return clean;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!VALID_ITEM_KEYS.has(k)) continue;
    const num = Number(v);
    if (Number.isFinite(num) && num >= 0) {
      if (num > 0) clean[k] = Math.round(num * 100) / 100;
    }
  }
  return clean;
}

function getSyncedItemsForView(
  school: SchoolRecord,
  view: string,
): Record<string, number> {
  const s = school.syncedReports || {};
  switch (view) {
    case 'rka_total':
      return mergeItemMaps([s.rka_murni, s.rka_kinerja]);
    case 'rka_murni':
      return s.rka_murni || {};
    case 'rka_perubahan':
      return s.rka_perubahan || {};
    case 'rka_kinerja':
      return s.rka_kinerja || {};
    case 'lra_total':
      return mergeItemMaps([s.lra_sem1, s.lra_sem2, s.lra_kinerja]);
    case 'lra_sem1':
      return s.lra_sem1 || {};
    case 'lra_sem2':
      return s.lra_sem2 || {};
    case 'lra_kinerja':
      return s.lra_kinerja || {};
    default:
      return {};
  }
}

function getViewLabel(view: string): string {
  const map: Record<string, string> = {
    rka_total: 'REKAP KESELURUHAN RKA (RKA MURNI + RKA KINERJA)',
    rka_murni: 'REKAP RKA MURNI',
    rka_perubahan: 'REKAP RKA PERUBAHAN',
    rka_kinerja: 'REKAP RKA KINERJA',
    lra_total: 'REKAP KESELURUHAN LRA (SEMESTER 1 + SEMESTER 2 + LRA KINERJA)',
    lra_sem1: 'REKAP LRA SEMESTER 1',
    lra_sem2: 'REKAP LRA SEMESTER 2',
    lra_kinerja: 'REKAP LRA KINERJA',
  };
  return map[view] || 'REKAP BOSP';
}

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FF1E293B' } },
  left: { style: 'thin', color: { argb: 'FF1E293B' } },
  bottom: { style: 'thin', color: { argb: 'FF1E293B' } },
  right: { style: 'thin', color: { argb: 'FF1E293B' } },
};

const MEDIUM_BOTTOM_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FF0F172A' } },
  left: { style: 'thin', color: { argb: 'FF0F172A' } },
  bottom: { style: 'medium', color: { argb: 'FF0F172A' } },
  right: { style: 'thin', color: { argb: 'FF0F172A' } },
};

function sanitizeFilename(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
}

async function buildSchoolReportWorkbook(
  school: SchoolRecord,
  periodLabel: string,
  rawItems: Record<string, number>,
  isTemplate: boolean,
): Promise<ExcelJS.Workbook> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SIAK BOSP DISDIKBUD ATAM';
  const sheet = workbook.addWorksheet('ENTRY BOSP', {
    views: [{ state: 'frozen', ySplit: 5 }],
  });

  sheet.columns = [
    { key: 'code', width: 22 },
    { key: 'name', width: 72 },
    { key: 'schoolVal', width: 22 },
    { key: 'totalVal', width: 22 },
  ];

  // Title banner
  sheet.mergeCells('A1:D1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = `SIAK BOSP DISDIKBUD ATAM - ${isTemplate ? 'TEMPLATE ENTRY DATA SEKOLAH' : periodLabel.toUpperCase()}`;
  titleCell.font = { name: 'Calibri', size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  sheet.getRow(1).height = 24;

  sheet.mergeCells('A2:D2');
  const subCell = sheet.getCell('A2');
  subCell.value = `NAMA SEKOLAH: ${school.name}  |  JENJANG: ${school.level} ${school.status}  |  ${periodLabel.toUpperCase()}`;
  subCell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF0F172A' } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left' };
  sheet.getRow(2).height = 20;

  // Row 3: Blank spacer with subtle note
  sheet.mergeCells('A3:D3');
  const noteCell = sheet.getCell('A3');
  noteCell.value = isTemplate
    ? 'Petunjuk: Isi nilai Rupiah hanya pada kolom nilai sekolah (kolom C) untuk baris rincian kode rekening (baris putih). Baris abu-abu terhitung otomatis.'
    : `Laporan ${periodLabel} - ${school.name}`;
  noteCell.font = { name: 'Calibri', size: 9, italic: true, color: { argb: 'FF334155' } };
  sheet.getRow(3).height = 18;

  // Row 4-5: Header matching enty_sekolah_0831d8e7.pdf
  const headerRow = sheet.getRow(4);
  headerRow.height = 34;
  headerRow.getCell(1).value = 'KODE REKENING';
  headerRow.getCell(2).value = 'URAIAN';
  headerRow.getCell(3).value = school.name;
  headerRow.getCell(4).value = 'JUMLAH TOTAL';

  for (let c = 1; c <= 4; c++) {
    const cell = headerRow.getCell(c);
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF000000' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: c <= 2 ? 'FF00B0F0' : 'FFFFFFFF' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = THIN_BORDER;
  }

  const numHeaderRow = sheet.getRow(5);
  numHeaderRow.height = 18;
  numHeaderRow.getCell(1).value = '';
  numHeaderRow.getCell(2).value = '';
  numHeaderRow.getCell(3).value = school.orderNo;
  numHeaderRow.getCell(4).value = 1;
  for (let c = 1; c <= 4; c++) {
    const cell = numHeaderRow.getCell(c);
    cell.font = { name: 'Calibri', size: 9, bold: true };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c <= 2 ? 'FF00B0F0' : 'FFF8FAFC' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = MEDIUM_BOTTOM_BORDER;
  }

  const startDataRow = 6;
  const rowNumByKey = new Map<string, number>();
  ACCOUNT_ROWS.forEach((acc, idx) => {
    rowNumByKey.set(acc.key, startDataRow + idx);
  });

  const childrenByParent = new Map<string, number[]>();
  ACCOUNT_ROWS.forEach((acc, idx) => {
    if (acc.parentKey) {
      const list = childrenByParent.get(acc.parentKey) || [];
      list.push(startDataRow + idx);
      childrenByParent.set(acc.parentKey, list);
    }
  });

  const totals = computeAccountTotals(rawItems);

  ACCOUNT_ROWS.forEach((acc, idx) => {
    const excelRowNum = startDataRow + idx;
    const row = sheet.getRow(excelRowNum);
    row.height = acc.type === 'group' || acc.type === 'summary' ? 20 : 18;

    const indent = acc.type === 'item' ? '      ' : acc.type === 'subgroup' ? '    ' : acc.level === 2 ? '  ' : '';
    row.getCell(1).value = acc.code;
    row.getCell(2).value = acc.type === 'summary' ? acc.name : `${indent}${acc.name}`;

    const valCell = row.getCell(3);
    const totalCell = row.getCell(4);

    if (acc.type === 'item') {
      valCell.value = isTemplate ? 0 : totals.rowValues[acc.key] || 0;
      totalCell.value = { formula: `C${excelRowNum}` };
    } else if (acc.type === 'summary') {
      const row4 = rowNumByKey.get('4')!;
      const row5 = rowNumByKey.get('5')!;
      valCell.value = { formula: `C${row4}-C${row5}` };
      totalCell.value = { formula: `C${excelRowNum}` };
    } else {
      const children = childrenByParent.get(acc.key) || [];
      if (children.length > 0) {
        const refs = children.map((r) => `C${r}`).join(',');
        valCell.value = { formula: `SUM(${refs})` };
      } else {
        valCell.value = 0;
      }
      totalCell.value = { formula: `C${excelRowNum}` };
    }

    const isGroupOrSub = acc.type === 'group' || acc.type === 'subgroup' || acc.type === 'summary';
    const fillColor =
      acc.type === 'summary'
        ? 'FFD9D9D9'
        : acc.type === 'group' || acc.type === 'subgroup'
          ? 'FFE5E7EB'
          : 'FFFFFFFF';

    for (let c = 1; c <= 4; c++) {
      const cell = row.getCell(c);
      cell.font = {
        name: 'Calibri',
        size: 10,
        bold: isGroupOrSub,
        underline: acc.key === '5' || acc.key === '5.1.2' || acc.key === '4.1.4',
      };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillColor } };
      cell.border = acc.type === 'summary' ? MEDIUM_BOTTOM_BORDER : THIN_BORDER;
      if (c === 1) {
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      } else if (c === 2) {
        cell.alignment = {
          vertical: 'middle',
          horizontal: acc.type === 'summary' ? 'center' : 'left',
          wrapText: true,
        };
      } else {
        cell.numFmt = '#,##0.00';
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      }
    }
  });

  // Summary block matching bottom of REKAP / enty_sekolah
  const afterDataRow = startDataRow + ACCOUNT_ROWS.length + 1;
  const barjasRowNum = rowNumByKey.get('5.1.2')!;
  const modalMesinRowNum = rowNumByKey.get('5.2.02')!;
  const modalJalanRowNum = rowNumByKey.get('5.2.04')!;
  const modalAsetRowNum = rowNumByKey.get('5.2.05')!;
  const totalBelanjaRowNum = rowNumByKey.get('5')!;

  const summaryBlock: Array<[string, string]> = [
    ['BARJAS', `C${barjasRowNum}`],
    ['MODAL PERALATAN MESIN', `C${modalMesinRowNum}`],
    ['MODAL JALAN, IRIGASI DAN JARINGAN', `C${modalJalanRowNum}`],
    ['MODAL ASET TETAP LAINNYA', `C${modalAsetRowNum}`],
    ['TOTAL BELANJA', `C${totalBelanjaRowNum}`],
  ];

  summaryBlock.forEach(([label, formulaRef], idx) => {
    const r = sheet.getRow(afterDataRow + idx);
    r.height = 19;
    r.getCell(1).value = '';
    r.getCell(2).value = label;
    r.getCell(3).value = { formula: formulaRef };
    r.getCell(4).value = { formula: `C${afterDataRow + idx}` };
    for (let c = 1; c <= 4; c++) {
      const cell = r.getCell(c);
      cell.font = { name: 'Calibri', size: 10, bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: idx === summaryBlock.length - 1 ? 'FFFEF08A' : 'FFF8FAFC' },
      };
      cell.border = THIN_BORDER;
      if (c >= 3) {
        cell.numFmt = '#,##0.00';
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      } else {
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      }
    }
  });

  // Signature block matching page 10 of enty_sekolah_0831d8e7.pdf
  const sigStart = afterDataRow + summaryBlock.length + 2;
  sheet.getCell(`B${sigStart}`).value = 'Mengetahui :';
  sheet.getCell(`A${sigStart + 1}`).value = 'PENGAWAS';
  sheet.getCell(`B${sigStart + 1}`).value = 'Komite Sekolah';
  sheet.getCell(`C${sigStart + 1}`).value = 'Kepala Sekolah';

  sheet.getCell(`A${sigStart + 5}`).value = school.signatories.pengawas || '( .................................... )';
  sheet.getCell(`B${sigStart + 5}`).value = school.signatories.komite || '( .................................... )';
  sheet.getCell(`C${sigStart + 5}`).value = school.signatories.kepalaSekolah || '( .................................... )';

  if (school.signatories.nipKepala) {
    sheet.getCell(`C${sigStart + 6}`).value = `NIP. ${school.signatories.nipKepala}`;
  }

  for (const coord of [
    `B${sigStart}`,
    `A${sigStart + 1}`,
    `B${sigStart + 1}`,
    `C${sigStart + 1}`,
    `A${sigStart + 5}`,
    `B${sigStart + 5}`,
    `C${sigStart + 5}`,
  ]) {
    sheet.getCell(coord).font = { name: 'Calibri', size: 10, bold: coord.includes(`${sigStart + 1}`) };
  }

  return workbook;
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '15mb' }));

// Login endpoint (shared by Dinas Server and Sekolah Client)
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { username, password } = (req.body || {}) as { username?: unknown; password?: unknown };
  if (typeof username !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Username dan password wajib diisi.' });
    return;
  }

  const cleanUser = username.trim();
  const cleanPass = password;

  // Check Dinas Server login first
  const envDinasPass = process.env.DINAS_ADMIN_PASSWORD;
  if (cleanUser.toLowerCase() === store.dinasUsername.toLowerCase()) {
    const validPass = envDinasPass
      ? safeCompareText(cleanPass, envDinasPass)
      : verifyPasswordScrypt(cleanPass, store.dinasPasswordHash);

    if (!validPass) {
      res.status(401).json({ error: 'Username atau password Dinas tidak sesuai.' });
      return;
    }

    const token = signToken({
      role: 'dinas',
      username: store.dinasUsername,
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.json({
      token,
      user: {
        role: 'dinas',
        username: store.dinasUsername,
        displayName: 'Dinas Pendidikan & Kebudayaan Aceh Tamiang',
      },
    });
    return;
  }

  // Check School Client login
  const school = store.schools.find((s) => s.username.toLowerCase() === cleanUser.toLowerCase());
  if (!school || !safeCompareText(cleanPass, school.password)) {
    res.status(401).json({ error: 'Username atau password tidak valid.' });
    return;
  }

  if (!school.isActive) {
    res.status(403).json({
      error: 'Login sekolah belum diaktifkan oleh admin Dinas. Silakan hubungi Dinas untuk aktivasi akun.',
    });
    return;
  }

  const token = signToken({
    role: 'school',
    username: school.username,
    schoolId: school.id,
    exp: Date.now() + 12 * 60 * 60 * 1000,
  });

  res.json({
    token,
    user: {
      role: 'school',
      username: school.username,
      schoolId: school.id,
      displayName: school.name,
      level: school.level,
      status: school.status,
      category: school.category,
    },
  });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  if (req.auth?.role === 'dinas') {
    res.json({
      user: {
        role: 'dinas',
        username: store.dinasUsername,
        displayName: 'Dinas Pendidikan & Kebudayaan Aceh Tamiang',
      },
    });
    return;
  }
  const school = store.schools.find((s) => s.id === req.auth?.schoolId);
  if (!school || !school.isActive) {
    res.status(403).json({ error: 'Akun sekolah tidak aktif.' });
    return;
  }
  res.json({
    user: {
      role: 'school',
      username: school.username,
      schoolId: school.id,
      displayName: school.name,
      level: school.level,
      status: school.status,
      category: school.category,
    },
  });
});

// Dinas change password
app.post('/api/dinas/change-password', requireDinas, async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = (req.body || {}) as {
    currentPassword?: unknown;
    newPassword?: unknown;
  };
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 6) {
    res.status(400).json({ error: 'Password baru minimal 6 karakter.' });
    return;
  }
  if (!verifyPasswordScrypt(currentPassword, store.dinasPasswordHash)) {
    res.status(401).json({ error: 'Password lama tidak sesuai.' });
    return;
  }
  store.dinasPasswordHash = hashPasswordScrypt(newPassword);
  await persistStore();
  res.json({ ok: true, message: 'Password Dinas berhasil diperbarui.' });
});

// Dinas dashboard summary
app.get('/api/dinas/summary', requireDinas, (_req: Request, res: Response) => {
  const categories: SchoolCategory[] = ['SD_NEGERI', 'SD_SWASTA', 'SMP_NEGERI', 'SMP_SWASTA'];

  let totalDakRka = 0;
  let totalBelanjaRka = 0;
  let totalDakLra = 0;
  let totalBelanjaLra = 0;
  let activeSchools = 0;
  let syncedSchools = 0;

  const byCategory = categories.map((cat) => {
    const list = store.schools.filter((s) => s.category === cat);
    let catActive = 0;
    let catSynced = 0;
    let catRkaDak = 0;
    let catRkaBelanja = 0;
    let catRkaBarjas = 0;
    let catRkaModalMesin = 0;
    let catRkaModalAset = 0;
    let catLraBelanja = 0;

    for (const s of list) {
      if (s.isActive) catActive++;
      const hasSync = Object.keys(s.syncedAt || {}).length > 0;
      if (hasSync) catSynced++;

      const rkaTotals = computeAccountTotals(getSyncedItemsForView(s, 'rka_total'));
      const lraTotals = computeAccountTotals(getSyncedItemsForView(s, 'lra_total'));

      catRkaDak += rkaTotals.dakNonFisik;
      catRkaBelanja += rkaTotals.totalBelanja;
      catRkaBarjas += rkaTotals.barjas;
      catRkaModalMesin += rkaTotals.modalPeralatanMesin;
      catRkaModalAset += rkaTotals.modalAsetLainnya;

      totalDakLra += lraTotals.dakNonFisik;
      catLraBelanja += lraTotals.totalBelanja;
    }

    activeSchools += catActive;
    syncedSchools += catSynced;
    totalDakRka += catRkaDak;
    totalBelanjaRka += catRkaBelanja;
    totalBelanjaLra += catLraBelanja;

    return {
      category: cat,
      label: CATEGORY_LABELS[cat],
      totalSchools: list.length,
      activeSchools: catActive,
      syncedSchools: catSynced,
      rkaDak: catRkaDak,
      rkaBelanja: catRkaBelanja,
      rkaBarjas: catRkaBarjas,
      rkaModalMesin: catRkaModalMesin,
      rkaModalAset: catRkaModalAset,
      lraBelanja: catLraBelanja,
    };
  });

  res.json({
    totalSchools: store.schools.length,
    activeSchools,
    syncedSchools,
    totalDakRka,
    totalBelanjaRka,
    totalDakLra,
    totalBelanjaLra,
    byCategory,
  });
});

// Dinas school accounts management
app.get('/api/dinas/schools', requireDinas, (_req: Request, res: Response) => {
  const list = store.schools.map((s) => {
    const rkaTotals = computeAccountTotals(getSyncedItemsForView(s, 'rka_total'));
    const lraTotals = computeAccountTotals(getSyncedItemsForView(s, 'lra_total'));
    return {
      id: s.id,
      orderNo: s.orderNo,
      name: s.name,
      level: s.level,
      status: s.status,
      category: s.category,
      username: s.username,
      password: s.password,
      isActive: s.isActive,
      syncedPeriods: Object.keys(s.syncedAt || {}),
      lastSyncedAt: Object.values(s.syncedAt || {}).sort().at(-1) || null,
      rkaDak: rkaTotals.dakNonFisik,
      rkaBelanja: rkaTotals.totalBelanja,
      lraBelanja: lraTotals.totalBelanja,
    };
  });
  res.json({ schools: list });
});

app.post('/api/dinas/schools', requireDinas, async (req: Request, res: Response) => {
  const { name, level, status, username, password, isActive } = (req.body || {}) as {
    name?: unknown;
    level?: unknown;
    status?: unknown;
    username?: unknown;
    password?: unknown;
    isActive?: unknown;
  };

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    (level !== 'SD' && level !== 'SMP') ||
    (status !== 'NEGERI' && status !== 'SWASTA') ||
    typeof username !== 'string' ||
    !username.trim() ||
    typeof password !== 'string' ||
    password.length < 4
  ) {
    res.status(400).json({ error: 'Data sekolah tidak lengkap atau tidak valid.' });
    return;
  }

  const cleanUsername = username.trim().toLowerCase();
  if (
    cleanUsername === store.dinasUsername.toLowerCase() ||
    store.schools.some((s) => s.username.toLowerCase() === cleanUsername)
  ) {
    res.status(409).json({ error: 'Username sudah digunakan oleh sekolah lain.' });
    return;
  }

  const category = `${level}_${status}` as SchoolCategory;
  const sameCatCount = store.schools.filter((s) => s.category === category).length;
  const newSchool: SchoolRecord = {
    id: `${category.toLowerCase()}-${Date.now()}`,
    orderNo: sameCatCount + 1,
    name: name.trim().toUpperCase(),
    level,
    status,
    category,
    username: cleanUsername,
    password: password.trim(),
    isActive: Boolean(isActive),
    draftReports: {},
    syncedReports: {},
    draftUpdatedAt: {},
    syncedAt: {},
    signatories: { pengawas: '', komite: '', kepalaSekolah: '', nipKepala: '' },
  };

  store.schools.push(newSchool);
  await persistStore();
  res.status(201).json({ school: newSchool });
});

app.patch('/api/dinas/schools/:id', requireDinas, async (req: Request, res: Response) => {
  const school = store.schools.find((s) => s.id === req.params.id);
  if (!school) {
    res.status(404).json({ error: 'Sekolah tidak ditemukan.' });
    return;
  }

  const { name, username, password, isActive } = (req.body || {}) as {
    name?: unknown;
    username?: unknown;
    password?: unknown;
    isActive?: unknown;
  };

  if (typeof name === 'string' && name.trim()) {
    school.name = name.trim().toUpperCase();
  }
  if (typeof username === 'string' && username.trim()) {
    const cleanUser = username.trim().toLowerCase();
    const conflict =
      cleanUser === store.dinasUsername.toLowerCase() ||
      store.schools.some((s) => s.id !== school.id && s.username.toLowerCase() === cleanUser);
    if (conflict) {
      res.status(409).json({ error: 'Username sudah digunakan.' });
      return;
    }
    school.username = cleanUser;
  }
  if (typeof password === 'string' && password.trim().length >= 4) {
    school.password = password.trim();
  }
  if (typeof isActive === 'boolean') {
    school.isActive = isActive;
  }

  await persistStore();
  res.json({
    school: {
      id: school.id,
      orderNo: school.orderNo,
      name: school.name,
      level: school.level,
      status: school.status,
      category: school.category,
      username: school.username,
      password: school.password,
      isActive: school.isActive,
    },
  });
});

app.post('/api/dinas/schools/activate-all', requireDinas, async (req: Request, res: Response) => {
  const { active } = (req.body || {}) as { active?: unknown };
  const targetState = typeof active === 'boolean' ? active : true;
  for (const s of store.schools) {
    s.isActive = targetState;
  }
  await persistStore();
  res.json({
    ok: true,
    activeCount: store.schools.filter((s) => s.isActive).length,
    totalCount: store.schools.length,
  });
});

// Download bordered Excel of all school login accounts
app.get('/api/dinas/schools/export-excel', requireDinas, async (req: Request, res: Response) => {
  const categoryFilter = typeof req.query.category === 'string' ? req.query.category : 'ALL';
  const filteredSchools =
    categoryFilter !== 'ALL'
      ? store.schools.filter((s) => s.category === categoryFilter)
      : store.schools;

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SIAK BOSP DISDIKBUD ATAM';
  const sheet = workbook.addWorksheet('Login Sekolah BOSP', {
    views: [{ state: 'frozen', ySplit: 4 }],
  });

  sheet.columns = [
    { key: 'no', width: 7 },
    { key: 'name', width: 42 },
    { key: 'level', width: 10 },
    { key: 'status', width: 12 },
    { key: 'username', width: 18 },
    { key: 'password', width: 20 },
    { key: 'isActive', width: 16 },
    { key: 'synced', width: 18 },
  ];

  sheet.mergeCells('A1:H1');
  const t = sheet.getCell('A1');
  t.value = 'DAFTAR AKUN LOGIN CLIENT SEKOLAH - SIAK BOSP DISDIKBUD ATAM';
  t.font = { name: 'Calibri', size: 13, bold: true, color: { argb: 'FFFFFFFF' } };
  t.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
  t.alignment = { vertical: 'middle', horizontal: 'center' };
  sheet.getRow(1).height = 26;

  sheet.mergeCells('A2:H2');
  const s2 = sheet.getCell('A2');
  s2.value = `Kategori: ${categoryFilter === 'ALL' ? 'Semua Jenjang (SD & SMP)' : CATEGORY_LABELS[categoryFilter as SchoolCategory] || categoryFilter} | Total Sekolah: ${filteredSchools.length}`;
  s2.font = { name: 'Calibri', size: 10, bold: true };
  s2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
  s2.alignment = { vertical: 'middle', horizontal: 'left' };
  sheet.getRow(2).height = 20;

  sheet.getRow(3).height = 8;

  const headers = ['NO', 'NAMA SEKOLAH', 'JENJANG', 'STATUS', 'USERNAME', 'PASSWORD', 'STATUS LOGIN', 'SINKRONISASI'];
  const headerRow = sheet.getRow(4);
  headerRow.height = 24;
  headers.forEach((h, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = h;
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF0F172A' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFBAE6FD' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = MEDIUM_BOTTOM_BORDER;
  });

  filteredSchools.forEach((s, idx) => {
    const row = sheet.getRow(5 + idx);
    row.height = 20;
    const syncedCount = Object.keys(s.syncedAt || {}).length;
    const vals = [
      idx + 1,
      s.name,
      s.level,
      s.status,
      s.username,
      s.password,
      s.isActive ? 'AKTIF' : 'NONAKTIF',
      syncedCount > 0 ? `Tersinkron (${syncedCount})` : 'Belum Sinkron',
    ];
    vals.forEach((v, colIdx) => {
      const cell = row.getCell(colIdx + 1);
      cell.value = v;
      cell.font = { name: 'Calibri', size: 10 };
      cell.border = THIN_BORDER;
      cell.alignment = {
        vertical: 'middle',
        horizontal: colIdx === 1 ? 'left' : 'center',
      };
      if (colIdx === 6) {
        cell.font = {
          name: 'Calibri',
          size: 10,
          bold: true,
          color: { argb: s.isActive ? 'FF15803D' : 'FFB91C1C' },
        };
      }
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  res.setHeader(
    'Content-Disposition',
    'attachment; filename="Login_Sekolah_SIAK_BOSP_DISDIKBUD_ATAM.xlsx"',
  );
  res.send(Buffer.from(buffer));
});

// Dinas Rekap Matrix JSON
app.get('/api/dinas/rekap', requireDinas, (req: Request, res: Response) => {
  const view = typeof req.query.view === 'string' ? req.query.view : 'rka_total';
  const category = (typeof req.query.category === 'string' ? req.query.category : 'SD_NEGERI') as SchoolCategory;

  const schoolsInCat = store.schools.filter((s) => s.category === category);
  const perSchoolRowMaps: Record<string, Record<string, number>> = {};
  const perSchoolTotals: Array<{
    id: string;
    orderNo: number;
    name: string;
    synced: boolean;
    dakNonFisik: number;
    barjas: number;
    modalPeralatanMesin: number;
    modalJalanIrigasi: number;
    modalAsetLainnya: number;
    totalBelanja: number;
  }> = [];

  const grandRowTotals: Record<string, number> = {};
  for (const acc of ACCOUNT_ROWS) {
    grandRowTotals[acc.key] = 0;
  }

  for (const school of schoolsInCat) {
    const rawItems = getSyncedItemsForView(school, view);
    const computed = computeAccountTotals(rawItems);
    perSchoolRowMaps[school.id] = computed.rowValues;

    for (const acc of ACCOUNT_ROWS) {
      grandRowTotals[acc.key] += computed.rowValues[acc.key] || 0;
    }

    const synced =
      view === 'rka_total'
        ? Boolean(school.syncedAt.rka_murni || school.syncedAt.rka_kinerja)
        : view === 'lra_total'
          ? Boolean(school.syncedAt.lra_sem1 || school.syncedAt.lra_sem2 || school.syncedAt.lra_kinerja)
          : Boolean(school.syncedAt[view as ReportPeriodKey]);

    perSchoolTotals.push({
      id: school.id,
      orderNo: school.orderNo,
      name: school.name,
      synced,
      dakNonFisik: computed.dakNonFisik,
      barjas: computed.barjas,
      modalPeralatanMesin: computed.modalPeralatanMesin,
      modalJalanIrigasi: computed.modalJalanIrigasi,
      modalAsetLainnya: computed.modalAsetLainnya,
      totalBelanja: computed.totalBelanja,
    });
  }

  res.json({
    view,
    viewLabel: getViewLabel(view),
    category,
    categoryLabel: CATEGORY_LABELS[category] || category,
    schools: perSchoolTotals,
    perSchoolRowMaps,
    grandRowTotals,
    summary: {
      dakNonFisik: grandRowTotals['4.1.4.19.01'] || 0,
      barjas: grandRowTotals['5.1.2'] || 0,
      modalPeralatanMesin: grandRowTotals['5.2.02'] || 0,
      modalJalanIrigasi: grandRowTotals['5.2.04'] || 0,
      modalAsetLainnya: grandRowTotals['5.2.05'] || 0,
      totalBelanja: grandRowTotals['5'] || 0,
    },
  });
});

// Dinas Rekap Excel Export matching REKAP_SD_NEGERI / REKAP_SD_SWASTA PDF format with full borders
app.get('/api/dinas/rekap/export-excel', requireDinas, async (req: Request, res: Response) => {
  const view = typeof req.query.view === 'string' ? req.query.view : 'rka_total';
  const category = (typeof req.query.category === 'string' ? req.query.category : 'SD_NEGERI') as SchoolCategory;
  const schoolsInCat = store.schools.filter((s) => s.category === category);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SIAK BOSP DISDIKBUD ATAM';
  const sheet = workbook.addWorksheet(`REKAP ${CATEGORY_LABELS[category] || category}`.slice(0, 31), {
    views: [{ state: 'frozen', xSplit: 2, ySplit: 4 }],
  });

  const totalCols = 2 + schoolsInCat.length + 1;
  sheet.getColumn(1).width = 21;
  sheet.getColumn(2).width = 58;
  for (let i = 0; i < schoolsInCat.length; i++) {
    sheet.getColumn(3 + i).width = 18;
  }
  sheet.getColumn(totalCols).width = 20;

  // Title Row
  sheet.mergeCells(1, 1, 1, totalCols);
  const titleCell = sheet.getCell(1, 1);
  titleCell.value = `SIAK BOSP DISDIKBUD ATAM - ${getViewLabel(view)} (${(CATEGORY_LABELS[category] || category).toUpperCase()})`;
  titleCell.font = { name: 'Calibri', size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left' };
  sheet.getRow(1).height = 24;

  // Header Row 3 (matching yellow/blue style from REKAP PDFs)
  const hRow = sheet.getRow(3);
  hRow.height = 46;
  hRow.getCell(1).value = 'KODE REKENING';
  hRow.getCell(2).value = 'URAIAN';
  schoolsInCat.forEach((s, idx) => {
    hRow.getCell(3 + idx).value = s.name;
  });
  hRow.getCell(totalCols).value = 'JUMLAH TOTAL';

  const isSwasta = category.endsWith('SWASTA');
  const headerAccent = isSwasta ? 'FFFEF08A' : 'FF00B0F0';

  for (let c = 1; c <= totalCols; c++) {
    const cell = hRow.getCell(c);
    cell.font = { name: 'Calibri', size: 9, bold: true };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: c <= 2 ? (isSwasta ? 'FFFFFFFF' : 'FF00B0F0') : headerAccent },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = THIN_BORDER;
  }

  // Row 4: School order numbers
  const numRow = sheet.getRow(4);
  numRow.height = 18;
  schoolsInCat.forEach((s, idx) => {
    numRow.getCell(3 + idx).value = s.orderNo;
  });
  numRow.getCell(totalCols).value = schoolsInCat.length;
  for (let c = 1; c <= totalCols; c++) {
    const cell = numRow.getCell(c);
    cell.font = { name: 'Calibri', size: 9, bold: true };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFACC15' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = MEDIUM_BOTTOM_BORDER;
  }

  const computedPerSchool = schoolsInCat.map((s) => computeAccountTotals(getSyncedItemsForView(s, view)));

  const startDataRow = 5;
  ACCOUNT_ROWS.forEach((acc, rowIdx) => {
    const r = sheet.getRow(startDataRow + rowIdx);
    r.height = 18;
    const indent = acc.type === 'item' ? '      ' : acc.type === 'subgroup' ? '    ' : acc.level === 2 ? '  ' : '';
    r.getCell(1).value = acc.code;
    r.getCell(2).value = acc.type === 'summary' ? acc.name : `${indent}${acc.name}`;

    let rowSum = 0;
    computedPerSchool.forEach((comp, sIdx) => {
      const val = comp.rowValues[acc.key] || 0;
      rowSum += val;
      r.getCell(3 + sIdx).value = val;
    });
    r.getCell(totalCols).value = rowSum;

    const isGroupOrSub = acc.type === 'group' || acc.type === 'subgroup' || acc.type === 'summary';
    const bg = isGroupOrSub ? 'FFE5E7EB' : 'FFFFFFFF';

    for (let c = 1; c <= totalCols; c++) {
      const cell = r.getCell(c);
      cell.font = { name: 'Calibri', size: 9, bold: isGroupOrSub };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
      cell.border = acc.type === 'summary' ? MEDIUM_BOTTOM_BORDER : THIN_BORDER;
      if (c >= 3) {
        cell.numFmt = '#,##0.00';
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      } else {
        cell.alignment = { vertical: 'middle', horizontal: c === 2 && acc.type === 'summary' ? 'center' : 'left' };
      }
    }
  });

  // Bottom summary block (BARJAS, MODAL PERALATAN MESIN, MODAL ASET TETAP LAINNYA, TOTAL)
  const bottomStart = startDataRow + ACCOUNT_ROWS.length + 1;
  const bottomRows: Array<[string, (c: ReturnType<typeof computeAccountTotals>) => number]> = [
    ['BARJAS', (c) => c.barjas],
    ['MODAL PERALATAN MESIN', (c) => c.modalPeralatanMesin],
    ['MODAL JALAN, IRIGASI DAN JARINGAN', (c) => c.modalJalanIrigasi],
    ['MODAL ASET TETAP LAINNYA', (c) => c.modalAsetLainnya],
    ['TOTAL', (c) => c.totalBelanja],
  ];

  bottomRows.forEach(([label, getter], idx) => {
    const r = sheet.getRow(bottomStart + idx);
    r.height = 19;
    r.getCell(2).value = label;
    let total = 0;
    computedPerSchool.forEach((comp, sIdx) => {
      const v = getter(comp);
      total += v;
      r.getCell(3 + sIdx).value = v;
    });
    r.getCell(totalCols).value = total;
    for (let c = 1; c <= totalCols; c++) {
      const cell = r.getCell(c);
      cell.font = { name: 'Calibri', size: 9, bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: idx === bottomRows.length - 1 ? 'FFFEF08A' : 'FFF8FAFC' },
      };
      cell.border = THIN_BORDER;
      if (c >= 3) {
        cell.numFmt = '#,##0.00';
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      } else {
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      }
    }
  });

  const buffer = await workbook.xlsx.writeBuffer();
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="Rekap_${sanitizeFilename(view)}_${sanitizeFilename(category)}.xlsx"`,
  );
  res.send(Buffer.from(buffer));
});

// Client (Sekolah) endpoints
app.get('/api/client/data', requireSchool, (req: AuthenticatedRequest, res: Response) => {
  const school = store.schools.find((s) => s.id === req.auth?.schoolId)!;
  res.json({
    school: {
      id: school.id,
      orderNo: school.orderNo,
      name: school.name,
      level: school.level,
      status: school.status,
      category: school.category,
      username: school.username,
      signatories: school.signatories,
    },
    draftReports: school.draftReports,
    syncedReports: school.syncedReports,
    draftUpdatedAt: school.draftUpdatedAt,
    syncedAt: school.syncedAt,
  });
});

app.put('/api/client/reports/:period', requireSchool, async (req: AuthenticatedRequest, res: Response) => {
  const period = req.params.period as ReportPeriodKey;
  if (!VALID_PERIODS.has(period)) {
    res.status(400).json({ error: 'Periode laporan tidak valid.' });
    return;
  }
  const school = store.schools.find((s) => s.id === req.auth?.schoolId)!;
  const cleanItems = sanitizeItemsMap((req.body || {}).items);
  school.draftReports[period] = cleanItems;
  school.draftUpdatedAt[period] = new Date().toISOString();
  await persistStore();

  res.json({
    ok: true,
    period,
    draftUpdatedAt: school.draftUpdatedAt[period],
    items: cleanItems,
    totals: computeAccountTotals(cleanItems),
  });
});

app.put('/api/client/signatories', requireSchool, async (req: AuthenticatedRequest, res: Response) => {
  const school = store.schools.find((s) => s.id === req.auth?.schoolId)!;
  const body = (req.body || {}) as Partial<Signatories>;
  school.signatories = {
    pengawas: typeof body.pengawas === 'string' ? body.pengawas.slice(0, 100) : school.signatories.pengawas,
    komite: typeof body.komite === 'string' ? body.komite.slice(0, 100) : school.signatories.komite,
    kepalaSekolah:
      typeof body.kepalaSekolah === 'string' ? body.kepalaSekolah.slice(0, 100) : school.signatories.kepalaSekolah,
    nipKepala: typeof body.nipKepala === 'string' ? body.nipKepala.slice(0, 40) : school.signatories.nipKepala,
  };
  await persistStore();
  res.json({ ok: true, signatories: school.signatories });
});

app.post('/api/client/sync', requireSchool, async (req: AuthenticatedRequest, res: Response) => {
  const school = store.schools.find((s) => s.id === req.auth?.schoolId)!;
  const { period, items } = (req.body || {}) as {
    period?: ReportPeriodKey;
    items?: Record<string, number>;
  };

  const now = new Date().toISOString();
  if (period) {
    if (!VALID_PERIODS.has(period)) {
      res.status(400).json({ error: 'Periode laporan tidak valid.' });
      return;
    }
    if (items && typeof items === 'object') {
      const clean = sanitizeItemsMap(items);
      school.draftReports[period] = clean;
      school.draftUpdatedAt[period] = now;
    }
    school.syncedReports[period] = { ...(school.draftReports[period] || {}) };
    school.syncedAt[period] = now;
  } else {
    for (const p of REPORT_PERIODS) {
      if (school.draftReports[p.key]) {
        school.syncedReports[p.key] = { ...school.draftReports[p.key] };
        school.syncedAt[p.key] = now;
      }
    }
  }

  await persistStore();
  res.json({
    ok: true,
    syncedAt: school.syncedAt,
    syncedReports: school.syncedReports,
    message: 'Data berhasil disinkronkan ke server Dinas.',
  });
});

// Download bordered Excel Template matching enty_sekolah_0831d8e7.pdf
app.get('/api/client/template-excel', requireSchool, async (req: AuthenticatedRequest, res: Response) => {
  const school = store.schools.find((s) => s.id === req.auth?.schoolId)!;
  const period = (typeof req.query.period === 'string' ? req.query.period : 'rka_murni') as ReportPeriodKey;
  const meta = REPORT_PERIODS.find((p) => p.key === period) || REPORT_PERIODS[0];

  const workbook = await buildSchoolReportWorkbook(school, meta.label, {}, true);
  const buffer = await workbook.xlsx.writeBuffer();
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="Template_Entry_${sanitizeFilename(school.name)}_${meta.key}.xlsx"`,
  );
  res.send(Buffer.from(buffer));
});

// Download bordered Excel Report (Unduh Laporan Sekolah)
app.get('/api/client/export-excel', requireSchool, async (req: AuthenticatedRequest, res: Response) => {
  const school = store.schools.find((s) => s.id === req.auth?.schoolId)!;
  const period = (typeof req.query.period === 'string' ? req.query.period : 'rka_murni') as ReportPeriodKey;
  const source = req.query.source === 'synced' ? 'synced' : 'draft';
  const meta = REPORT_PERIODS.find((p) => p.key === period) || REPORT_PERIODS[0];

  const items =
    source === 'synced'
      ? school.syncedReports[meta.key] || {}
      : school.draftReports[meta.key] || {};

  const workbook = await buildSchoolReportWorkbook(school, meta.label, items, false);
  const buffer = await workbook.xlsx.writeBuffer();
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="Laporan_${meta.key}_${sanitizeFilename(school.name)}.xlsx"`,
  );
  res.send(Buffer.from(buffer));
});

// Parse uploaded Excel template and return matched item map
app.post('/api/client/import-excel', requireSchool, async (req: AuthenticatedRequest, res: Response) => {
  const { base64 } = (req.body || {}) as { base64?: unknown };
  if (typeof base64 !== 'string' || !base64.trim()) {
    res.status(400).json({ error: 'File Excel tidak ditemukan.' });
    return;
  }

  try {
    const cleanB64 = base64.includes(',') ? base64.split(',')[1] : base64;
    const buffer = Buffer.from(cleanB64, 'base64');
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as unknown as ArrayBuffer);

    const sheet = workbook.worksheets[0];
    if (!sheet) {
      res.status(400).json({ error: 'Sheet Excel kosong.' });
      return;
    }

    const itemsByCode = new Map(
      ACCOUNT_ROWS.filter((r) => r.type === 'item').map((r) => [r.code, r]),
    );

    const parsedItems: Record<string, number> = {};
    let matchedRows = 0;

    // Detect header column for values if different from col 3
    let codeCol = 1;
    let uraianCol = 2;
    let valueCol = 3;

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber <= 6) {
        for (let c = 1; c <= Math.min(row.cellCount, 6); c++) {
          const text = String(row.getCell(c).text || '').trim().toUpperCase();
          if (text.includes('KODE REKENING')) codeCol = c;
          if (text === 'URAIAN') uraianCol = c;
        }
        if (codeCol === 1 && uraianCol === 2) valueCol = 3;
      }
    });

    sheet.eachRow((row) => {
      const rawCode = String(row.getCell(codeCol).text || '').replace(/\s+/g, '');
      const rawUraian = String(row.getCell(uraianCol).text || '').trim().toLowerCase();
      if (!rawCode) return;

      // Read numeric cell value (handling Excel formula results too)
      const valCell = row.getCell(valueCol);
      let rawVal: unknown = valCell.value;
      if (rawVal && typeof rawVal === 'object' && 'result' in rawVal) {
        rawVal = (rawVal as { result?: unknown }).result;
      }

      let numericVal = 0;
      if (typeof rawVal === 'number') {
        numericVal = rawVal;
      } else if (typeof rawVal === 'string') {
        const trimmed = rawVal.replace(/[^\d.,-]/g, '');
        if (/^\d+(\.\d{1,2})?$/.test(trimmed)) {
          numericVal = Number(trimmed) || 0;
        } else {
          const normalized = trimmed.replace(/\./g, '').replace(',', '.');
          numericVal = Number(normalized) || 0;
        }
      }

      if (!Number.isFinite(numericVal) || numericVal < 0) return;

      // Handle duplicate code 4.1.4.03.03 based on uraian text
      if (rawCode === '4.1.4.03.03') {
        if (rawUraian.includes('bank')) {
          parsedItems['4.1.4.03.03__bank'] = Math.round(numericVal * 100) / 100;
          matchedRows++;
        } else if (rawUraian.includes('tunai')) {
          parsedItems['4.1.4.03.03__tunai'] = Math.round(numericVal * 100) / 100;
          matchedRows++;
        } else {
          parsedItems['4.1.4.03.03__prev'] = Math.round(numericVal * 100) / 100;
          matchedRows++;
        }
        return;
      }

      const matchedAcc = itemsByCode.get(rawCode);
      if (matchedAcc) {
        parsedItems[matchedAcc.key] = Math.round(numericVal * 100) / 100;
        matchedRows++;
      }
    });

    if (matchedRows === 0) {
      res.status(400).json({
        error: 'Format Excel tidak cocok dengan template Entry Sekolah. Gunakan file dari tombol Template.',
      });
      return;
    }

    res.json({
      ok: true,
      matchedRows,
      items: parsedItems,
      totals: computeAccountTotals(parsedItems),
    });
  } catch {
    res.status(400).json({ error: 'Gagal membaca file Excel (.xlsx). Pastikan file tidak rusak.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SIAK BOSP DISDIKBUD ATAM server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
