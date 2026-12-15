import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Edit3,
  FileSpreadsheet,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  ACCOUNT_ROWS,
  CATEGORY_LABELS,
  formatCurrencyIDR,
  formatRupiah,
} from '../data/bospMaster';
import type { SchoolCategory, SchoolLevel, SchoolStatus } from '../data/bospMaster';
import { apiFetch, downloadAuthorizedExcel } from '../types/api';
import type {
  AuthUser,
  DinasSchoolItem,
  DinasSummaryResponse,
  RekapResponse,
} from '../types/api';

type DinasMenuKey =
  | 'dashboard'
  | 'rka_sd_total'
  | 'rka_sd_murni'
  | 'rka_sd_perubahan'
  | 'rka_sd_kinerja'
  | 'rka_smp_total'
  | 'rka_smp_murni'
  | 'rka_smp_perubahan'
  | 'rka_smp_kinerja'
  | 'lra_sd_total'
  | 'lra_sd_sem1'
  | 'lra_sd_sem2'
  | 'lra_sd_kinerja'
  | 'lra_smp_total'
  | 'lra_smp_sem1'
  | 'lra_smp_sem2'
  | 'lra_smp_kinerja'
  | 'schools'
  | 'settings';

interface RekapMenuConfig {
  apiView: string;
  level: SchoolLevel;
  title: string;
  breadcrumb: string;
}

const REKAP_MENU_CONFIG: Partial<Record<DinasMenuKey, RekapMenuConfig>> = {
  rka_sd_total: {
    apiView: 'rka_total',
    level: 'SD',
    title: 'REKAP KESELURUHAN RKA SD (RKA MURNI + RKA KINERJA)',
    breadcrumb: 'RKA SD / Rekap RKA SD (Murni + Kinerja)',
  },
  rka_sd_murni: {
    apiView: 'rka_murni',
    level: 'SD',
    title: 'REKAP RKA MURNI SD',
    breadcrumb: 'RKA SD / RKA Murni',
  },
  rka_sd_perubahan: {
    apiView: 'rka_perubahan',
    level: 'SD',
    title: 'REKAP RKA PERUBAHAN SD',
    breadcrumb: 'RKA SD / RKA Perubahan',
  },
  rka_sd_kinerja: {
    apiView: 'rka_kinerja',
    level: 'SD',
    title: 'REKAP RKA KINERJA SD',
    breadcrumb: 'RKA SD / RKA Kinerja',
  },
  rka_smp_total: {
    apiView: 'rka_total',
    level: 'SMP',
    title: 'REKAP KESELURUHAN RKA SMP (RKA MURNI + RKA KINERJA)',
    breadcrumb: 'RKA SMP / Rekap RKA SMP (Murni + Kinerja)',
  },
  rka_smp_murni: {
    apiView: 'rka_murni',
    level: 'SMP',
    title: 'REKAP RKA MURNI SMP',
    breadcrumb: 'RKA SMP / RKA Murni',
  },
  rka_smp_perubahan: {
    apiView: 'rka_perubahan',
    level: 'SMP',
    title: 'REKAP RKA PERUBAHAN SMP',
    breadcrumb: 'RKA SMP / RKA Perubahan',
  },
  rka_smp_kinerja: {
    apiView: 'rka_kinerja',
    level: 'SMP',
    title: 'REKAP RKA KINERJA SMP',
    breadcrumb: 'RKA SMP / RKA Kinerja',
  },
  lra_sd_total: {
    apiView: 'lra_total',
    level: 'SD',
    title: 'REKAP KESELURUHAN LRA SD (SEMESTER 1 + SEMESTER 2 + LRA KINERJA)',
    breadcrumb: 'LRA SD / Rekap LRA SD (Sem 1 + Sem 2 + Kinerja)',
  },
  lra_sd_sem1: {
    apiView: 'lra_sem1',
    level: 'SD',
    title: 'REKAP LRA SEMESTER 1 SD',
    breadcrumb: 'LRA SD / LRA Semester 1',
  },
  lra_sd_sem2: {
    apiView: 'lra_sem2',
    level: 'SD',
    title: 'REKAP LRA SEMESTER 2 SD',
    breadcrumb: 'LRA SD / LRA Semester 2',
  },
  lra_sd_kinerja: {
    apiView: 'lra_kinerja',
    level: 'SD',
    title: 'REKAP LRA KINERJA SD',
    breadcrumb: 'LRA SD / LRA Kinerja',
  },
  lra_smp_total: {
    apiView: 'lra_total',
    level: 'SMP',
    title: 'REKAP KESELURUHAN LRA SMP (SEMESTER 1 + SEMESTER 2 + LRA KINERJA)',
    breadcrumb: 'LRA SMP / Rekap LRA SMP (Sem 1 + Sem 2 + Kinerja)',
  },
  lra_smp_sem1: {
    apiView: 'lra_sem1',
    level: 'SMP',
    title: 'REKAP LRA SEMESTER 1 SMP',
    breadcrumb: 'LRA SMP / LRA Semester 1',
  },
  lra_smp_sem2: {
    apiView: 'lra_sem2',
    level: 'SMP',
    title: 'REKAP LRA SEMESTER 2 SMP',
    breadcrumb: 'LRA SMP / LRA Semester 2',
  },
  lra_smp_kinerja: {
    apiView: 'lra_kinerja',
    level: 'SMP',
    title: 'REKAP LRA KINERJA SMP',
    breadcrumb: 'LRA SMP / LRA Kinerja',
  },
};

interface DinasAppProps {
  token: string;
  user: AuthUser;
  onLogout: () => void;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const CATEGORIES: SchoolCategory[] = ['SD_NEGERI', 'SD_SWASTA', 'SMP_NEGERI', 'SMP_SWASTA'];
const SD_CATEGORIES: SchoolCategory[] = ['SD_NEGERI', 'SD_SWASTA'];
const SMP_CATEGORIES: SchoolCategory[] = ['SMP_NEGERI', 'SMP_SWASTA'];

export const DinasApp: React.FC<DinasAppProps> = ({ token, user, onLogout, onNotify }) => {
  const [activeMenu, setActiveMenu] = useState<DinasMenuKey>('dashboard');
  const [rkaSdOpen, setRkaSdOpen] = useState(true);
  const [rkaSmpOpen, setRkaSmpOpen] = useState(true);
  const [lraSdOpen, setLraSdOpen] = useState(true);
  const [lraSmpOpen, setLraSmpOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dashboard state
  const [summary, setSummary] = useState<DinasSummaryResponse | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Rekap Matrix state
  const [rekapCategory, setRekapCategory] = useState<SchoolCategory>('SD_NEGERI');
  const [rekapData, setRekapData] = useState<RekapResponse | null>(null);
  const [rekapLoading, setRekapLoading] = useState(false);
  const [rekapSearch, setRekapSearch] = useState('');
  const [onlySyncedCols, setOnlySyncedCols] = useState(false);
  const [onlyNonZeroRows, setOnlyNonZeroRows] = useState(false);
  const [exportingRekap, setExportingRekap] = useState(false);

  // School Management state
  const [schools, setSchools] = useState<DinasSchoolItem[]>([]);
  const [schoolsLoading, setSchoolsLoading] = useState(false);
  const [schoolCategoryFilter, setSchoolCategoryFilter] = useState<'ALL' | SchoolCategory>('ALL');
  const [schoolStatusFilter, setSchoolStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [schoolSearch, setSchoolSearch] = useState('');
  const [activatingAll, setActivatingAll] = useState(false);
  const [exportingSchools, setExportingSchools] = useState(false);

  // Edit / Create School Modal
  const [editingSchool, setEditingSchool] = useState<DinasSchoolItem | null>(null);
  const [editForm, setEditForm] = useState({ name: '', username: '', password: '', isActive: true });
  const [savingSchool, setSavingSchool] = useState(false);

  const [creatingSchool, setCreatingSchool] = useState(false);
  const [newSchoolForm, setNewSchoolForm] = useState({
    name: '',
    level: 'SD' as SchoolLevel,
    status: 'NEGERI' as SchoolStatus,
    username: '',
    password: '',
    isActive: true,
  });

  // Dinas password settings
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);

  const activeRekapConfig = REKAP_MENU_CONFIG[activeMenu];
  const isRekapMenu = Boolean(activeRekapConfig);

  const loadSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const data = await apiFetch<DinasSummaryResponse>('/api/dinas/summary', token);
      setSummary(data);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat ringkasan Dinas.');
    } finally {
      setSummaryLoading(false);
    }
  }, [token, onNotify]);

  const loadSchools = useCallback(async () => {
    setSchoolsLoading(true);
    try {
      const data = await apiFetch<{ schools: DinasSchoolItem[] }>('/api/dinas/schools', token);
      setSchools(data.schools);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat daftar sekolah.');
    } finally {
      setSchoolsLoading(false);
    }
  }, [token, onNotify]);

  const loadRekap = useCallback(
    async (view: string, category: SchoolCategory) => {
      setRekapLoading(true);
      try {
        const data = await apiFetch<RekapResponse>(
          `/api/dinas/rekap?view=${encodeURIComponent(view)}&category=${encodeURIComponent(category)}`,
          token,
        );
        setRekapData(data);
      } catch (err) {
        onNotify('error', err instanceof Error ? err.message : 'Gagal memuat data rekap.');
      } finally {
        setRekapLoading(false);
      }
    },
    [token, onNotify],
  );

  useEffect(() => {
    if (activeMenu === 'dashboard') {
      loadSummary();
    } else if (activeMenu === 'schools') {
      loadSchools();
    } else if (activeRekapConfig) {
      const targetCategory =
        activeRekapConfig.level === 'SD' && !rekapCategory.startsWith('SD_')
          ? 'SD_NEGERI'
          : activeRekapConfig.level === 'SMP' && !rekapCategory.startsWith('SMP_')
            ? 'SMP_NEGERI'
            : rekapCategory;
      if (targetCategory !== rekapCategory) {
        setRekapCategory(targetCategory);
        return;
      }
      loadRekap(activeRekapConfig.apiView, targetCategory);
    }
  }, [activeMenu, activeRekapConfig, rekapCategory, loadSummary, loadSchools, loadRekap]);

  const handleToggleSchoolActive = async (school: DinasSchoolItem) => {
    try {
      await apiFetch(`/api/dinas/schools/${school.id}`, token, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !school.isActive }),
      });
      setSchools((prev) =>
        prev.map((s) => (s.id === school.id ? { ...s, isActive: !school.isActive } : s)),
      );
      onNotify(
        'success',
        `Login ${school.name} ${!school.isActive ? 'diaktifkan' : 'dinonaktifkan'}.`,
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memperbarui status sekolah.');
    }
  };

  const handleActivateAll = async (targetActive: boolean) => {
    setActivatingAll(true);
    try {
      const res = await apiFetch<{ ok: boolean; activeCount: number; totalCount: number }>(
        '/api/dinas/schools/activate-all',
        token,
        {
          method: 'POST',
          body: JSON.stringify({ active: targetActive }),
        },
      );
      setSchools((prev) => prev.map((s) => ({ ...s, isActive: targetActive })));
      onNotify(
        'success',
        targetActive
          ? `Semua login sekolah (${res.activeCount}/${res.totalCount}) berhasil diaktifkan.`
          : `Semua login sekolah (${res.totalCount}) dinonaktifkan.`,
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memperbarui semua status login.');
    } finally {
      setActivatingAll(false);
    }
  };

  const handleExportSchoolsExcel = async () => {
    setExportingSchools(true);
    try {
      await downloadAuthorizedExcel(
        `/api/dinas/schools/export-excel?category=${encodeURIComponent(schoolCategoryFilter)}`,
        token,
        'Login_Sekolah_SIAK_BOSP_DISDIKBUD_ATAM.xlsx',
      );
      onNotify('success', 'Daftar login sekolah berhasil diunduh ke Excel.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengunduh Excel.');
    } finally {
      setExportingSchools(false);
    }
  };

  const handleExportRekapExcel = async () => {
    if (!activeRekapConfig) return;
    setExportingRekap(true);
    try {
      await downloadAuthorizedExcel(
        `/api/dinas/rekap/export-excel?view=${encodeURIComponent(activeRekapConfig.apiView)}&category=${encodeURIComponent(rekapCategory)}`,
        token,
        `Rekap_${activeRekapConfig.apiView}_${rekapCategory}.xlsx`,
      );
      onNotify('success', 'Rekap Excel berborder berhasil diunduh.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengunduh rekap Excel.');
    } finally {
      setExportingRekap(false);
    }
  };

  const openEditSchool = (school: DinasSchoolItem) => {
    setEditingSchool(school);
    setEditForm({
      name: school.name,
      username: school.username,
      password: school.password,
      isActive: school.isActive,
    });
  };

  const handleSaveEditSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSchool) return;
    setSavingSchool(true);
    try {
      await apiFetch(`/api/dinas/schools/${editingSchool.id}`, token, {
        method: 'PATCH',
        body: JSON.stringify(editForm),
      });
      setEditingSchool(null);
      await loadSchools();
      onNotify('success', 'Data akun sekolah berhasil diperbarui.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan akun sekolah.');
    } finally {
      setSavingSchool(false);
    }
  };

  const handleCreateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSchool(true);
    try {
      await apiFetch('/api/dinas/schools', token, {
        method: 'POST',
        body: JSON.stringify(newSchoolForm),
      });
      setCreatingSchool(false);
      setNewSchoolForm({
        name: '',
        level: 'SD',
        status: 'NEGERI',
        username: '',
        password: '',
        isActive: true,
      });
      await loadSchools();
      onNotify('success', 'Sekolah baru berhasil ditambahkan.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menambah sekolah.');
    } finally {
      setSavingSchool(false);
    }
  };

  const handleChangeDinasPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      onNotify('error', 'Konfirmasi password baru tidak cocok.');
      return;
    }
    setSavingPw(true);
    try {
      await apiFetch('/api/dinas/change-password', token, {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      onNotify('success', 'Password akun Dinas berhasil diperbarui.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengganti password.');
    } finally {
      setSavingPw(false);
    }
  };

  const filteredSchoolsList = useMemo(() => {
    const q = schoolSearch.trim().toLowerCase();
    return schools.filter((s) => {
      if (schoolCategoryFilter !== 'ALL' && s.category !== schoolCategoryFilter) return false;
      if (schoolStatusFilter === 'ACTIVE' && !s.isActive) return false;
      if (schoolStatusFilter === 'INACTIVE' && s.isActive) return false;
      if (q && !s.name.toLowerCase().includes(q) && !s.username.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [schools, schoolCategoryFilter, schoolStatusFilter, schoolSearch]);

  const filteredRekapColumns = useMemo(() => {
    if (!rekapData) return [];
    const q = rekapSearch.trim().toLowerCase();
    return rekapData.schools.filter((col) => {
      if (onlySyncedCols && !col.synced) return false;
      if (q && !col.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rekapData, rekapSearch, onlySyncedCols]);

  const filteredAccountRows = useMemo(() => {
    if (!onlyNonZeroRows || !rekapData) return ACCOUNT_ROWS;
    return ACCOUNT_ROWS.filter(
      (acc) => acc.type === 'summary' || (rekapData.grandRowTotals[acc.key] || 0) !== 0,
    );
  }, [onlyNonZeroRows, rekapData]);

  const currentBreadcrumb =
    activeMenu === 'dashboard'
      ? 'Dashboard Dinas'
      : activeMenu === 'schools'
        ? 'Manajemen Login Sekolah'
        : activeMenu === 'settings'
          ? 'Pengaturan Akun Dinas'
          : activeRekapConfig?.breadcrumb || 'Rekap BOSP';

  const selectMenu = (menu: DinasMenuKey, explicitCategory?: SchoolCategory) => {
    const cfg = REKAP_MENU_CONFIG[menu];
    if (explicitCategory) {
      setRekapCategory(explicitCategory);
    } else if (cfg) {
      if (cfg.level === 'SD' && !rekapCategory.startsWith('SD_')) {
        setRekapCategory('SD_NEGERI');
      } else if (cfg.level === 'SMP' && !rekapCategory.startsWith('SMP_')) {
        setRekapCategory('SMP_NEGERI');
      }
    }
    setActiveMenu(menu);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0b2149] text-slate-100">
      <div className="h-14 px-5 flex items-center gap-3 border-b border-white/10 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
          <Building2 className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-extrabold tracking-wide text-white truncate">SIAK BOSP</div>
          <div className="text-[11px] text-sky-200/75 truncate">SERVER DISDIKBUD ATAM</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 text-sm">
        <button
          type="button"
          onClick={() => selectMenu('dashboard')}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left font-medium transition cursor-pointer ${
            activeMenu === 'dashboard'
              ? 'bg-sky-500/20 text-white border border-sky-400/30'
              : 'text-slate-300 hover:bg-white/10 hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span className="truncate">Dashboard</span>
        </button>

        {/* Menu RKA SD */}
        <div className="pt-2">
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => selectMenu('rka_sd_total')}
              className={`flex-1 flex items-center gap-2.5 px-3 py-2 rounded-l-lg text-left font-semibold transition cursor-pointer ${
                activeMenu === 'rka_sd_total'
                  ? 'bg-sky-500/20 text-white'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0 text-sky-300" />
              <span className="truncate">RKA SD</span>
            </button>
            <button
              type="button"
              onClick={() => setRkaSdOpen((o) => !o)}
              className="px-2 py-2 rounded-r-lg text-slate-300 hover:bg-white/10 cursor-pointer"
              aria-label="Toggle sub menu RKA SD"
            >
              {rkaSdOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
          {rkaSdOpen && (
            <div className="mt-1 ml-4 pl-3 border-l border-white/15 space-y-1">
              {(
                [
                  ['rka_sd_murni', 'RKA Murni'],
                  ['rka_sd_perubahan', 'RKA Perubahan'],
                  ['rka_sd_kinerja', 'RKA Kinerja'],
                ] as Array<[DinasMenuKey, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectMenu(key)}
                  className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                    activeMenu === key
                      ? 'bg-sky-400/25 text-white font-semibold'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Menu RKA SMP */}
        <div className="pt-1.5">
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => selectMenu('rka_smp_total')}
              className={`flex-1 flex items-center gap-2.5 px-3 py-2 rounded-l-lg text-left font-semibold transition cursor-pointer ${
                activeMenu === 'rka_smp_total'
                  ? 'bg-sky-500/20 text-white'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0 text-indigo-300" />
              <span className="truncate">RKA SMP</span>
            </button>
            <button
              type="button"
              onClick={() => setRkaSmpOpen((o) => !o)}
              className="px-2 py-2 rounded-r-lg text-slate-300 hover:bg-white/10 cursor-pointer"
              aria-label="Toggle sub menu RKA SMP"
            >
              {rkaSmpOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
          {rkaSmpOpen && (
            <div className="mt-1 ml-4 pl-3 border-l border-white/15 space-y-1">
              {(
                [
                  ['rka_smp_murni', 'RKA Murni'],
                  ['rka_smp_perubahan', 'RKA Perubahan'],
                  ['rka_smp_kinerja', 'RKA Kinerja'],
                ] as Array<[DinasMenuKey, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectMenu(key)}
                  className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                    activeMenu === key
                      ? 'bg-sky-400/25 text-white font-semibold'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Menu LRA SD */}
        <div className="pt-2">
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => selectMenu('lra_sd_total')}
              className={`flex-1 flex items-center gap-2.5 px-3 py-2 rounded-l-lg text-left font-semibold transition cursor-pointer ${
                activeMenu === 'lra_sd_total'
                  ? 'bg-sky-500/20 text-white'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0 text-emerald-300" />
              <span className="truncate">LRA SD</span>
            </button>
            <button
              type="button"
              onClick={() => setLraSdOpen((o) => !o)}
              className="px-2 py-2 rounded-r-lg text-slate-300 hover:bg-white/10 cursor-pointer"
              aria-label="Toggle sub menu LRA SD"
            >
              {lraSdOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
          {lraSdOpen && (
            <div className="mt-1 ml-4 pl-3 border-l border-white/15 space-y-1">
              {(
                [
                  ['lra_sd_sem1', 'LRA Semester 1'],
                  ['lra_sd_sem2', 'LRA Semester 2'],
                  ['lra_sd_kinerja', 'LRA Kinerja'],
                ] as Array<[DinasMenuKey, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectMenu(key)}
                  className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                    activeMenu === key
                      ? 'bg-sky-400/25 text-white font-semibold'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Menu LRA SMP */}
        <div className="pt-1.5">
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => selectMenu('lra_smp_total')}
              className={`flex-1 flex items-center gap-2.5 px-3 py-2 rounded-l-lg text-left font-semibold transition cursor-pointer ${
                activeMenu === 'lra_smp_total'
                  ? 'bg-sky-500/20 text-white'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0 text-teal-300" />
              <span className="truncate">LRA SMP</span>
            </button>
            <button
              type="button"
              onClick={() => setLraSmpOpen((o) => !o)}
              className="px-2 py-2 rounded-r-lg text-slate-300 hover:bg-white/10 cursor-pointer"
              aria-label="Toggle sub menu LRA SMP"
            >
              {lraSmpOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
          {lraSmpOpen && (
            <div className="mt-1 ml-4 pl-3 border-l border-white/15 space-y-1">
              {(
                [
                  ['lra_smp_sem1', 'LRA Semester 1'],
                  ['lra_smp_sem2', 'LRA Semester 2'],
                  ['lra_smp_kinerja', 'LRA Kinerja'],
                ] as Array<[DinasMenuKey, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectMenu(key)}
                  className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                    activeMenu === key
                      ? 'bg-sky-400/25 text-white font-semibold'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* School Login Management */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => selectMenu('schools')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left font-medium transition cursor-pointer ${
              activeMenu === 'schools'
                ? 'bg-sky-500/20 text-white border border-sky-400/30'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span className="truncate">Login Sekolah (Client)</span>
          </button>
        </div>

        <div>
          <button
            type="button"
            onClick={() => selectMenu('settings')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left font-medium transition cursor-pointer ${
              activeMenu === 'settings'
                ? 'bg-sky-500/20 text-white border border-sky-400/30'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <KeyRound className="w-4 h-4 shrink-0" />
            <span className="truncate">Akun Server Dinas</span>
          </button>
        </div>
      </nav>

      <div className="p-4 border-t border-white/10 text-xs">
        <div className="text-slate-300 font-semibold truncate">{user.username}</div>
        <div className="text-sky-200/70 truncate mt-0.5">Administrator Dinas</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              aria-label="Buka menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-xs text-slate-500 font-medium truncate">
                SIAK BOSP DISDIKBUD ATAM · Server Dinas
              </div>
              <div className="text-sm font-bold text-slate-900 truncate">
                {currentBreadcrumb}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-6">
          {/* DASHBOARD VIEW */}
          {activeMenu === 'dashboard' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Dashboard Rekapitulasi Dinas</h1>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Ringkasan dana BOSP SD Negeri, SD Swasta, SMP Negeri, dan SMP Swasta hasil sinkronisasi client sekolah.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadSummary}
                  disabled={summaryLoading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${summaryLoading ? 'animate-spin' : ''}`} />
                  Muat Ulang
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs font-semibold text-slate-500">Total DAK Non Fisik (RKA)</div>
                  <div className="mt-2 text-xl font-bold text-slate-900 font-mono-num">
                    {formatCurrencyIDR(summary?.totalDakRka || 0)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">RKA Murni + RKA Kinerja</div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs font-semibold text-slate-500">Total Belanja RKA</div>
                  <div className="mt-2 text-xl font-bold text-[#0b2149] font-mono-num">
                    {formatCurrencyIDR(summary?.totalBelanjaRka || 0)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">Akumulasi RKA Murni + Kinerja</div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs font-semibold text-slate-500">Total Realisasi LRA</div>
                  <div className="mt-2 text-xl font-bold text-emerald-700 font-mono-num">
                    {formatCurrencyIDR(summary?.totalBelanjaLra || 0)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">Sem 1 + Sem 2 + LRA Kinerja</div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs font-semibold text-slate-500">Sekolah Aktif &amp; Tersinkron</div>
                  <div className="mt-2 text-xl font-bold text-slate-900 font-mono-num">
                    {summary?.syncedSchools ?? 0} / {summary?.totalSchools ?? 0}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {summary?.activeSchools ?? 0} login sekolah aktif
                  </div>
                </div>
              </div>

              {/* Category Summary Table */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900">Rekapitulasi Per Jenjang &amp; Status Sekolah</h2>
                  <button
                    type="button"
                    onClick={() => selectMenu('schools')}
                    className="text-xs font-semibold text-[#0b2149] hover:underline cursor-pointer"
                  >
                    Kelola Login Sekolah →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-700">
                        <th className="text-left px-4 py-3 font-bold">Jenjang</th>
                        <th className="text-right px-4 py-3 font-bold">Jml Sekolah</th>
                        <th className="text-right px-4 py-3 font-bold">Login Aktif</th>
                        <th className="text-right px-4 py-3 font-bold">Sudah Sinkron</th>
                        <th className="text-right px-4 py-3 font-bold">DAK Non Fisik (RKA)</th>
                        <th className="text-right px-4 py-3 font-bold">Barang &amp; Jasa</th>
                        <th className="text-right px-4 py-3 font-bold">Modal Peralatan</th>
                        <th className="text-right px-4 py-3 font-bold">Modal Aset Lainnya</th>
                        <th className="text-right px-4 py-3 font-bold">Total RKA</th>
                        <th className="text-right px-4 py-3 font-bold">Total LRA</th>
                        <th className="text-center px-4 py-3 font-bold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {(summary?.byCategory || []).map((row) => (
                        <tr key={row.category} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-bold text-slate-900">{row.label}</td>
                          <td className="px-4 py-3 text-right font-mono-num">{row.totalSchools}</td>
                          <td className="px-4 py-3 text-right font-mono-num">{row.activeSchools}</td>
                          <td className="px-4 py-3 text-right font-mono-num">{row.syncedSchools}</td>
                          <td className="px-4 py-3 text-right font-mono-num">{formatRupiah(row.rkaDak)}</td>
                          <td className="px-4 py-3 text-right font-mono-num">{formatRupiah(row.rkaBarjas)}</td>
                          <td className="px-4 py-3 text-right font-mono-num">{formatRupiah(row.rkaModalMesin)}</td>
                          <td className="px-4 py-3 text-right font-mono-num">{formatRupiah(row.rkaModalAset)}</td>
                          <td className="px-4 py-3 text-right font-mono-num font-bold text-[#0b2149]">
                            {formatRupiah(row.rkaBelanja)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono-num font-bold text-emerald-700">
                            {formatRupiah(row.lraBelanja)}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                selectMenu(
                                  row.category.startsWith('SD_') ? 'rka_sd_total' : 'rka_smp_total',
                                  row.category,
                                )
                              }
                              className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 font-semibold text-slate-700 whitespace-nowrap cursor-pointer"
                            >
                              Buka Rekap
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* REKAP MATRIX VIEW (RKA / LRA & SUB-MENUS) */}
          {isRekapMenu && activeRekapConfig && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-lg font-bold text-slate-900">
                    {activeRekapConfig.title}
                  </h1>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Nilai diambil secara langsung dari data yang disinkronkan oleh masing-masing client sekolah jenjang {activeRekapConfig.level}.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => loadRekap(activeRekapConfig.apiView, rekapCategory)}
                    disabled={rekapLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${rekapLoading ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={handleExportRekapExcel}
                    disabled={exportingRekap}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0b2149] hover:bg-[#102d5e] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {exportingRekap ? 'Menyiapkan...' : 'Unduh Rekap Excel'}
                  </button>
                </div>
              </div>

              {/* Category Tabs & Filters */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(activeRekapConfig.level === 'SD' ? SD_CATEGORIES : SMP_CATEGORIES).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setRekapCategory(cat)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
                          rekapCategory === cat
                            ? 'bg-[#0b2149] text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {CATEGORY_LABELS[cat]}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={rekapSearch}
                        onChange={(e) => setRekapSearch(e.target.value)}
                        placeholder="Cari nama sekolah..."
                        className="h-9 pl-8 pr-3 rounded-lg border border-slate-300 text-xs w-56 focus:outline-none focus:ring-2 focus:ring-sky-600"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={onlySyncedCols}
                        onChange={(e) => setOnlySyncedCols(e.target.checked)}
                        className="rounded border-slate-300"
                      />
                      Sekolah tersinkron saja
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={onlyNonZeroRows}
                        onChange={(e) => setOnlyNonZeroRows(e.target.checked)}
                        className="rounded border-slate-300"
                      />
                      Sembunyikan baris 0,00
                    </label>
                  </div>
                </div>

                {/* Category Grand Totals Strip */}
                {rekapData && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-200">
                    <div>
                      <div className="text-[11px] text-slate-500">DAK Non Fisik</div>
                      <div className="text-sm font-bold text-slate-900 font-mono-num">
                        {formatCurrencyIDR(rekapData.summary.dakNonFisik)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">BARJAS (5.1.2)</div>
                      <div className="text-sm font-bold text-slate-900 font-mono-num">
                        {formatCurrencyIDR(rekapData.summary.barjas)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">Modal Peralatan Mesin</div>
                      <div className="text-sm font-bold text-slate-900 font-mono-num">
                        {formatCurrencyIDR(rekapData.summary.modalPeralatanMesin)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">Modal Aset Tetap Lainnya</div>
                      <div className="text-sm font-bold text-slate-900 font-mono-num">
                        {formatCurrencyIDR(rekapData.summary.modalAsetLainnya)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">Total Belanja</div>
                      <div className="text-sm font-bold text-[#0b2149] font-mono-num">
                        {formatCurrencyIDR(rekapData.summary.totalBelanja)}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* PDF-Mirror Matrix Table */}
              <div className="bg-white rounded-xl border border-slate-300 overflow-hidden">
                {rekapLoading ? (
                  <div className="p-10 text-center text-xs text-slate-500">
                    Memuat matriks rekapitulasi sekolah...
                  </div>
                ) : !rekapData ? (
                  <div className="p-10 text-center text-xs text-slate-500">Data belum tersedia.</div>
                ) : (
                  <div className="overflow-auto max-h-[68vh] bosp-scroll">
                    <table className="border-collapse text-[11px] min-w-max w-full">
                      <thead className="sticky top-0 z-20">
                        <tr>
                          <th
                            rowSpan={2}
                            className="sticky left-0 z-30 w-[145px] min-w-[145px] bg-[#00B0F0] text-slate-950 font-bold border border-slate-700 px-2.5 py-2 text-center"
                          >
                            KODE REKENING
                          </th>
                          <th
                            rowSpan={2}
                            className="sticky left-[145px] z-30 w-[330px] min-w-[330px] bg-[#00B0F0] text-slate-950 font-bold border border-slate-700 px-2.5 py-2 text-center"
                          >
                            URAIAN
                          </th>
                          {filteredRekapColumns.map((col) => (
                            <th
                              key={col.id}
                              className={`w-[135px] min-w-[135px] border border-slate-700 px-2 py-2 text-center font-bold text-slate-950 leading-tight ${
                                rekapCategory.endsWith('SWASTA') ? 'bg-[#FEF08A]' : 'bg-white'
                              }`}
                            >
                              {col.name}
                            </th>
                          ))}
                          <th className="sticky right-0 z-30 w-[150px] min-w-[150px] bg-[#FEF08A] border border-slate-700 px-2.5 py-2 text-center font-bold text-slate-950">
                            JUMLAH TOTAL
                          </th>
                        </tr>
                        <tr>
                          {filteredRekapColumns.map((col) => (
                            <th
                              key={`${col.id}-no`}
                              className="bg-[#FACC15] border border-slate-700 px-2 py-1 text-center font-bold text-slate-950 font-mono-num"
                            >
                              {col.orderNo}
                            </th>
                          ))}
                          <th className="sticky right-0 z-30 bg-[#FACC15] border border-slate-700 px-2 py-1 text-center font-bold text-slate-950 font-mono-num">
                            {rekapData.schools.length}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAccountRows.map((acc) => {
                          const isGroup = acc.type === 'group' || acc.type === 'subgroup';
                          const isSummary = acc.type === 'summary';
                          const rowBg = isSummary
                            ? 'bg-slate-300 font-bold'
                            : isGroup
                              ? 'bg-slate-200 font-bold'
                              : 'bg-white hover:bg-sky-50/40';
                          const paddingLeft =
                            acc.type === 'item'
                              ? 'pl-6'
                              : acc.type === 'subgroup'
                                ? 'pl-4'
                                : acc.level === 2
                                  ? 'pl-3'
                                  : 'pl-2';

                          return (
                            <tr key={acc.key} className={rowBg}>
                              <td
                                className={`sticky left-0 z-10 border border-slate-400 px-2.5 py-1.5 font-mono-num whitespace-nowrap ${
                                  isSummary ? 'bg-slate-300' : isGroup ? 'bg-slate-200' : 'bg-white'
                                }`}
                              >
                                {acc.code}
                              </td>
                              <td
                                className={`sticky left-[145px] z-10 border border-slate-400 pr-2.5 py-1.5 ${paddingLeft} ${
                                  isSummary ? 'bg-slate-300 text-center' : isGroup ? 'bg-slate-200' : 'bg-white'
                                }`}
                              >
                                {acc.name}
                              </td>
                              {filteredRekapColumns.map((col) => {
                                const val = rekapData.perSchoolRowMaps[col.id]?.[acc.key] || 0;
                                return (
                                  <td
                                    key={`${acc.key}-${col.id}`}
                                    className="border border-slate-400 px-2 py-1.5 text-right font-mono-num"
                                  >
                                    {formatRupiah(val)}
                                  </td>
                                );
                              })}
                              <td
                                className={`sticky right-0 z-10 border border-slate-500 px-2.5 py-1.5 text-right font-mono-num font-bold ${
                                  isSummary ? 'bg-slate-300' : isGroup ? 'bg-slate-200' : 'bg-amber-50'
                                }`}
                              >
                                {formatRupiah(rekapData.grandRowTotals[acc.key] || 0)}
                              </td>
                            </tr>
                          );
                        })}

                        {/* Bottom Recap Rows matching PDF footer */}
                        {(
                          [
                            ['BARJAS', (c) => c.barjas, rekapData.summary.barjas],
                            ['MODAL PERALATAN MESIN', (c) => c.modalPeralatanMesin, rekapData.summary.modalPeralatanMesin],
                            ['MODAL JALAN, IRIGASI DAN JARINGAN', (c) => c.modalJalanIrigasi, rekapData.summary.modalJalanIrigasi],
                            ['MODAL ASET TETAP LAINNYA', (c) => c.modalAsetLainnya, rekapData.summary.modalAsetLainnya],
                            ['TOTAL', (c) => c.totalBelanja, rekapData.summary.totalBelanja],
                          ] as Array<[string, (c: RekapResponse['schools'][number]) => number, number]>
                        ).map(([label, getter, grandVal], idx) => {
                          const isTotal = idx === 4;
                          return (
                            <tr
                              key={label}
                              className={isTotal ? 'bg-amber-100 font-bold' : 'bg-slate-100 font-bold'}
                            >
                              <td
                                className={`sticky left-0 z-10 border border-slate-500 px-2.5 py-1.5 ${
                                  isTotal ? 'bg-amber-100' : 'bg-slate-100'
                                }`}
                              />
                              <td
                                className={`sticky left-[145px] z-10 border border-slate-500 px-2.5 py-1.5 ${
                                  isTotal ? 'bg-amber-100' : 'bg-slate-100'
                                }`}
                              >
                                {label}
                              </td>
                              {filteredRekapColumns.map((col) => (
                                <td
                                  key={`${label}-${col.id}`}
                                  className="border border-slate-500 px-2 py-1.5 text-right font-mono-num"
                                >
                                  {formatRupiah(getter(col))}
                                </td>
                              ))}
                              <td
                                className={`sticky right-0 z-10 border border-slate-600 px-2.5 py-1.5 text-right font-mono-num ${
                                  isTotal ? 'bg-amber-200' : 'bg-slate-200'
                                }`}
                              >
                                {formatRupiah(grandVal)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MANAJEMEN LOGIN SEKOLAH */}
          {activeMenu === 'schools' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Manajemen Login Sekolah (Client)</h1>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Atur username, password, dan aktifkan akun login SD &amp; SMP sebelum sekolah melakukan entry dan sinkronisasi data.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleActivateAll(true)}
                    disabled={activatingAll}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activatingAll ? 'Memproses...' : 'Aktifkan Semua Login Sekolah'}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportSchoolsExcel}
                    disabled={exportingSchools}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0b2149] hover:bg-[#102d5e] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {exportingSchools ? 'Mengunduh...' : 'Unduh Excel Login Sekolah'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreatingSchool(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah Sekolah
                  </button>
                </div>
              </div>

              {/* Filter Bar */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['ALL', ...CATEGORIES] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSchoolCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                        schoolCategoryFilter === cat
                          ? 'bg-[#0b2149] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {cat === 'ALL' ? 'Semua' : CATEGORY_LABELS[cat]}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={schoolStatusFilter}
                    onChange={(e) => setSchoolStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE')}
                    className="h-9 px-3 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="ALL">Semua Status Login</option>
                    <option value="ACTIVE">Login Aktif</option>
                    <option value="INACTIVE">Belum Aktif</option>
                  </select>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={schoolSearch}
                      onChange={(e) => setSchoolSearch(e.target.value)}
                      placeholder="Cari sekolah atau username..."
                      className="h-9 pl-8 pr-3 rounded-lg border border-slate-300 text-xs w-60 focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-700">
                        <th className="text-center px-3 py-3 font-bold border-r border-slate-200 w-12">No</th>
                        <th className="text-left px-4 py-3 font-bold border-r border-slate-200">Nama Sekolah</th>
                        <th className="text-center px-3 py-3 font-bold border-r border-slate-200">Jenjang</th>
                        <th className="text-left px-3 py-3 font-bold border-r border-slate-200">Username</th>
                        <th className="text-left px-3 py-3 font-bold border-r border-slate-200">Password</th>
                        <th className="text-center px-3 py-3 font-bold border-r border-slate-200">Status Login</th>
                        <th className="text-right px-3 py-3 font-bold border-r border-slate-200">RKA Tersinkron</th>
                        <th className="text-center px-3 py-3 font-bold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {schoolsLoading ? (
                        <tr>
                          <td colSpan={8} className="py-10 text-center text-slate-500">
                            Memuat daftar akun sekolah...
                          </td>
                        </tr>
                      ) : filteredSchoolsList.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-10 text-center text-slate-500">
                            Tidak ada sekolah yang cocok dengan filter pencarian.
                          </td>
                        </tr>
                      ) : (
                        filteredSchoolsList.map((s, idx) => (
                          <tr key={s.id} className="hover:bg-slate-50">
                            <td className="px-3 py-2.5 text-center font-mono-num border-r border-slate-200">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-2.5 font-semibold text-slate-900 border-r border-slate-200">
                              {s.name}
                            </td>
                            <td className="px-3 py-2.5 text-center border-r border-slate-200">
                              {s.level} {s.status}
                            </td>
                            <td className="px-3 py-2.5 font-mono-num text-slate-800 border-r border-slate-200">
                              {s.username}
                            </td>
                            <td className="px-3 py-2.5 font-mono-num text-slate-700 border-r border-slate-200">
                              {s.password}
                            </td>
                            <td className="px-3 py-2.5 text-center border-r border-slate-200">
                              <button
                                type="button"
                                onClick={() => handleToggleSchoolActive(s)}
                                className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                                  s.isActive
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                                }`}
                              >
                                {s.isActive ? 'AKTIF' : 'NONAKTIF'}
                              </button>
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono-num border-r border-slate-200">
                              {formatRupiah(s.rkaBelanja)}
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => openEditSchool(s)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" />
                                Ubah
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PENGATURAN AKUN DINAS */}
          {activeMenu === 'settings' && (
            <div className="max-w-lg bg-white rounded-xl border border-slate-200 p-6">
              <div className="flex items-center gap-2.5 mb-4">
                <ShieldCheck className="w-5 h-5 text-[#0b2149]" />
                <h1 className="text-lg font-bold text-slate-900">Keamanan Akun Server Dinas</h1>
              </div>
              <p className="text-xs text-slate-600 mb-5">
                Username Server Dinas saat ini: <strong className="font-mono-num">{user.username}</strong>
              </p>

              <form onSubmit={handleChangeDinasPassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password Lama</label>
                  <input
                    type="password"
                    required
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password Baru</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Konfirmasi Password Baru</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={pwForm.confirmPassword}
                    onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingPw}
                  className="px-4 py-2.5 rounded-lg bg-[#0b2149] hover:bg-[#102d5e] text-white text-xs font-semibold cursor-pointer"
                >
                  {savingPw ? 'Menyimpan...' : 'Simpan Password Baru'}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Edit School Modal */}
      {editingSchool && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">Atur Akun Login Sekolah</h3>
              <button
                type="button"
                onClick={() => setEditingSchool(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEditSchool} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Sekolah</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                <input
                  type="text"
                  required
                  value={editForm.username}
                  onChange={(e) => setEditForm((f) => ({ ...f, username: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={editForm.password}
                  onChange={(e) => setEditForm((f) => ({ ...f, password: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono-num"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={editForm.isActive}
                  onChange={(e) => setEditForm((f) => ({ ...f, isActive: e.target.checked }))}
                />
                Akun login sekolah aktif
              </label>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingSchool(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingSchool}
                  className="px-4 py-2 rounded-lg bg-[#0b2149] hover:bg-[#102d5e] text-white text-xs font-semibold cursor-pointer"
                >
                  {savingSchool ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create School Modal */}
      {creatingSchool && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">Tambah Sekolah Baru</h3>
              <button
                type="button"
                onClick={() => setCreatingSchool(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSchool} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Sekolah</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: SD NEGERI ..."
                  value={newSchoolForm.name}
                  onChange={(e) => setNewSchoolForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Jenjang</label>
                  <select
                    value={newSchoolForm.level}
                    onChange={(e) =>
                      setNewSchoolForm((f) => ({ ...f, level: e.target.value as SchoolLevel }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="SD">SD</option>
                    <option value="SMP">SMP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={newSchoolForm.status}
                    onChange={(e) =>
                      setNewSchoolForm((f) => ({ ...f, status: e.target.value as SchoolStatus }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="NEGERI">NEGERI</option>
                    <option value="SWASTA">SWASTA</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                <input
                  type="text"
                  required
                  value={newSchoolForm.username}
                  onChange={(e) => setNewSchoolForm((f) => ({ ...f, username: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={newSchoolForm.password}
                  onChange={(e) => setNewSchoolForm((f) => ({ ...f, password: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono-num"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={newSchoolForm.isActive}
                  onChange={(e) => setNewSchoolForm((f) => ({ ...f, isActive: e.target.checked }))}
                />
                Langsung aktifkan login sekolah
              </label>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setCreatingSchool(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingSchool}
                  className="px-4 py-2 rounded-lg bg-[#0b2149] hover:bg-[#102d5e] text-white text-xs font-semibold cursor-pointer"
                >
                  {savingSchool ? 'Menyimpan...' : 'Tambah Sekolah'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
