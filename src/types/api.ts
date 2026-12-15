import type {
  ReportPeriodKey,
  SchoolCategory,
  SchoolLevel,
  SchoolStatus,
} from '../data/bospMaster';

export interface AuthUser {
  role: 'dinas' | 'school';
  username: string;
  displayName: string;
  schoolId?: string;
  level?: SchoolLevel;
  status?: SchoolStatus;
  category?: SchoolCategory;
}

export interface DinasCategorySummary {
  category: SchoolCategory;
  label: string;
  totalSchools: number;
  activeSchools: number;
  syncedSchools: number;
  rkaDak: number;
  rkaBelanja: number;
  rkaBarjas: number;
  rkaModalMesin: number;
  rkaModalAset: number;
  lraBelanja: number;
}

export interface DinasSummaryResponse {
  totalSchools: number;
  activeSchools: number;
  syncedSchools: number;
  totalDakRka: number;
  totalBelanjaRka: number;
  totalDakLra: number;
  totalBelanjaLra: number;
  byCategory: DinasCategorySummary[];
}

export interface DinasSchoolItem {
  id: string;
  orderNo: number;
  name: string;
  level: SchoolLevel;
  status: SchoolStatus;
  category: SchoolCategory;
  username: string;
  password: string;
  isActive: boolean;
  syncedPeriods: ReportPeriodKey[];
  lastSyncedAt: string | null;
  rkaDak: number;
  rkaBelanja: number;
  lraBelanja: number;
}

export interface RekapSchoolColumn {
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
}

export interface RekapResponse {
  view: string;
  viewLabel: string;
  category: SchoolCategory;
  categoryLabel: string;
  schools: RekapSchoolColumn[];
  perSchoolRowMaps: Record<string, Record<string, number>>;
  grandRowTotals: Record<string, number>;
  summary: {
    dakNonFisik: number;
    barjas: number;
    modalPeralatanMesin: number;
    modalJalanIrigasi: number;
    modalAsetLainnya: number;
    totalBelanja: number;
  };
}

export interface Signatories {
  pengawas: string;
  komite: string;
  kepalaSekolah: string;
  nipKepala: string;
}

export interface ClientDataResponse {
  school: {
    id: string;
    orderNo: number;
    name: string;
    level: SchoolLevel;
    status: SchoolStatus;
    category: SchoolCategory;
    username: string;
    signatories: Signatories;
  };
  draftReports: Partial<Record<ReportPeriodKey, Record<string, number>>>;
  syncedReports: Partial<Record<ReportPeriodKey, Record<string, number>>>;
  draftUpdatedAt: Partial<Record<ReportPeriodKey, string>>;
  syncedAt: Partial<Record<ReportPeriodKey, string>>;
}

export async function apiFetch<T>(
  url: string,
  token: string | null,
  options: RequestInit = {},
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Permintaan gagal (${res.status})`);
  }
  return data as T;
}

export async function downloadAuthorizedExcel(
  url: string,
  token: string,
  fallbackFilename: string,
): Promise<void> {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error || 'Gagal mengunduh file Excel.');
  }
  const blob = await res.blob();
  const disposition = res.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename="([^"]+)"/);
  const filename = match?.[1] || fallbackFilename;

  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(objectUrl);
}
