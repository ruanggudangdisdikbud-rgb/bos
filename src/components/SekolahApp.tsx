import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  CloudUpload,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  Save,
  Search,
  Upload,
} from 'lucide-react';
import {
  ACCOUNT_ROWS,
  REPORT_PERIODS,
  computeAccountTotals,
  formatCurrencyIDR,
  formatRupiah,
  mergeItemMaps,
} from '../data/bospMaster';
import type { ReportPeriodKey } from '../data/bospMaster';
import { apiFetch, downloadAuthorizedExcel } from '../types/api';
import type { AuthUser, ClientDataResponse, Signatories } from '../types/api';

interface SekolahAppProps {
  token: string;
  user: AuthUser;
  onLogout: () => void;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

type ClientTab = 'dashboard' | 'entry';
type DashboardScope = ReportPeriodKey | 'rka_total' | 'lra_total';

export const SekolahApp: React.FC<SekolahAppProps> = ({ token, user, onLogout, onNotify }) => {
  const [activeTab, setActiveTab] = useState<ClientTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [clientData, setClientData] = useState<ClientDataResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [dashboardScope, setDashboardScope] = useState<DashboardScope>('rka_total');
  const [entryPeriod, setEntryPeriod] = useState<ReportPeriodKey>('rka_murni');
  const [entryItems, setEntryItems] = useState<Record<string, number>>({});
  const [signatories, setSignatories] = useState<Signatories>({
    pengawas: '',
    komite: '',
    kepalaSekolah: '',
    nipKepala: '',
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFilled, setOnlyFilled] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [downloadingReport, setDownloadingReport] = useState(false);
  const [importing, setImporting] = useState(false);
  const [dirty, setDirty] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadClientData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<ClientDataResponse>('/api/client/data', token);
      setClientData(data);
      setSignatories(data.school.signatories);
      setEntryItems({ ...(data.draftReports[entryPeriod] || data.syncedReports[entryPeriod] || {}) });
      setDirty(false);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat data sekolah.');
    } finally {
      setLoading(false);
    }
  }, [token, entryPeriod, onNotify]);

  useEffect(() => {
    loadClientData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleSelectEntryPeriod = (nextPeriod: ReportPeriodKey) => {
    setEntryPeriod(nextPeriod);
    if (clientData) {
      setEntryItems({
        ...(clientData.draftReports[nextPeriod] || clientData.syncedReports[nextPeriod] || {}),
      });
      setDirty(false);
    }
  };

  // Dashboard metrics calculated from current drafts (or synced if no draft yet)
  const dashboardTotals = useMemo(() => {
    if (!clientData) return computeAccountTotals({});
    const getBest = (p: ReportPeriodKey) =>
      clientData.draftReports[p] || clientData.syncedReports[p] || {};

    if (dashboardScope === 'rka_total') {
      return computeAccountTotals(mergeItemMaps([getBest('rka_murni'), getBest('rka_kinerja')]));
    }
    if (dashboardScope === 'lra_total') {
      return computeAccountTotals(
        mergeItemMaps([getBest('lra_sem1'), getBest('lra_sem2'), getBest('lra_kinerja')]),
      );
    }
    return computeAccountTotals(getBest(dashboardScope));
  }, [clientData, dashboardScope]);

  const liveEntryTotals = useMemo(() => computeAccountTotals(entryItems), [entryItems]);

  const filteredEntryRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ACCOUNT_ROWS.filter((acc) => {
      if (onlyFilled && acc.type === 'item' && (entryItems[acc.key] || 0) === 0) {
        return false;
      }
      if (!q) return true;
      return (
        acc.type === 'summary' ||
        acc.code.toLowerCase().includes(q) ||
        acc.name.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, onlyFilled, entryItems]);

  const handleItemChange = (key: string, rawText: string) => {
    const numeric = Number(rawText.replace(/[^\d.]/g, ''));
    const safeVal = Number.isFinite(numeric) && numeric >= 0 ? numeric : 0;
    setEntryItems((prev) => {
      const next = { ...prev };
      if (safeVal === 0) {
        delete next[key];
      } else {
        next[key] = safeVal;
      }
      return next;
    });
    setDirty(true);
  };

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    try {
      const res = await apiFetch<{
        ok: boolean;
        draftUpdatedAt: string;
        items: Record<string, number>;
      }>(`/api/client/reports/${entryPeriod}`, token, {
        method: 'PUT',
        body: JSON.stringify({ items: entryItems }),
      });

      await apiFetch('/api/client/signatories', token, {
        method: 'PUT',
        body: JSON.stringify(signatories),
      });

      setClientData((prev) =>
        prev
          ? {
              ...prev,
              school: { ...prev.school, signatories },
              draftReports: { ...prev.draftReports, [entryPeriod]: res.items },
              draftUpdatedAt: { ...prev.draftUpdatedAt, [entryPeriod]: res.draftUpdatedAt },
            }
          : prev,
      );
      setDirty(false);
      onNotify('success', 'Draft laporan sekolah berhasil disimpan.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan draft.');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSyncPeriodToServer = async (periodToSync?: ReportPeriodKey) => {
    setSyncing(true);
    try {
      if (periodToSync) {
        await apiFetch('/api/client/signatories', token, {
          method: 'PUT',
          body: JSON.stringify(signatories),
        });
      }
      const res = await apiFetch<{
        ok: boolean;
        syncedAt: Partial<Record<ReportPeriodKey, string>>;
        syncedReports: Partial<Record<ReportPeriodKey, Record<string, number>>>;
        message: string;
      }>('/api/client/sync', token, {
        method: 'POST',
        body: JSON.stringify(
          periodToSync ? { period: periodToSync, items: entryItems } : {},
        ),
      });

      setClientData((prev) =>
        prev
          ? {
              ...prev,
              school: { ...prev.school, signatories },
              draftReports: periodToSync
                ? { ...prev.draftReports, [periodToSync]: { ...entryItems } }
                : prev.draftReports,
              syncedReports: res.syncedReports,
              syncedAt: res.syncedAt,
            }
          : prev,
      );
      setDirty(false);
      onNotify('success', res.message);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal sinkronisasi ke server.');
    } finally {
      setSyncing(false);
    }
  };

  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    try {
      await downloadAuthorizedExcel(
        `/api/client/template-excel?period=${encodeURIComponent(entryPeriod)}`,
        token,
        `Template_Entry_${user.displayName.replace(/\s+/g, '_')}.xlsx`,
      );
      onNotify('success', 'Template entry sekolah (berborder) berhasil diunduh.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengunduh template.');
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleDownloadReport = async () => {
    setDownloadingReport(true);
    try {
      // Save latest draft first if dirty so downloaded report reflects screen
      if (dirty) {
        await apiFetch(`/api/client/reports/${entryPeriod}`, token, {
          method: 'PUT',
          body: JSON.stringify({ items: entryItems }),
        });
        setDirty(false);
      }
      await downloadAuthorizedExcel(
        `/api/client/export-excel?period=${encodeURIComponent(entryPeriod)}&source=draft`,
        token,
        `Laporan_${entryPeriod}_${user.displayName.replace(/\s+/g, '_')}.xlsx`,
      );
      onNotify('success', 'Laporan Excel berborder berhasil diunduh.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengunduh laporan.');
    } finally {
      setDownloadingReport(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImporting(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Gagal membaca file.'));
        reader.readAsDataURL(file);
      });

      const res = await apiFetch<{
        ok: boolean;
        matchedRows: number;
        items: Record<string, number>;
      }>('/api/client/import-excel', token, {
        method: 'POST',
        body: JSON.stringify({ base64 }),
      });

      setEntryItems(res.items);
      setDirty(true);
      onNotify(
        'success',
        `Import berhasil (${res.matchedRows} baris rekening terbaca). Klik Simpan Draft atau Sinkron ke Server.`,
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengimpor file Excel.');
    } finally {
      setImporting(false);
    }
  };

  const schoolName = clientData?.school.name || user.displayName;
  const activePeriodMeta = REPORT_PERIODS.find((p) => p.key === entryPeriod) || REPORT_PERIODS[0];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0b2149] text-slate-100">
      <div className="h-14 px-5 flex items-center gap-3 border-b border-white/10 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
          <Building2 className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-extrabold tracking-wide text-white truncate">SIAK BOSP</div>
          <div className="text-[11px] text-sky-200/75 truncate">CLIENT SEKOLAH</div>
        </div>
      </div>

      <div className="px-4 py-3 border-b border-white/10 bg-white/5">
        <div className="text-[11px] uppercase tracking-wider text-sky-200/70 font-semibold">
          {user.level} {user.status}
        </div>
        <div className="text-xs font-bold text-white mt-0.5 leading-snug">{schoolName}</div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 text-sm">
        <button
          type="button"
          onClick={() => {
            setActiveTab('dashboard');
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left font-medium transition cursor-pointer ${
            activeTab === 'dashboard'
              ? 'bg-sky-500/20 text-white border border-sky-400/30'
              : 'text-slate-300 hover:bg-white/10 hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span className="truncate">Dashboard Sekolah</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('entry');
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left font-medium transition cursor-pointer ${
            activeTab === 'entry'
              ? 'bg-sky-500/20 text-white border border-sky-400/30'
              : 'text-slate-300 hover:bg-white/10 hover:text-white'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4 shrink-0" />
          <span className="truncate">Entry, Template &amp; Sinkron</span>
        </button>
      </nav>

      <div className="p-4 border-t border-white/10 text-xs">
        <div className="text-slate-300 font-semibold truncate">{user.username}</div>
        <div className="text-sky-200/70 truncate mt-0.5">Operator Sekolah</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{sidebarContent}</div>
          <div className="flex-1 bg-slate-950/50" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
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
                SIAK BOSP DISDIKBUD ATAM · {schoolName}
              </div>
              <div className="text-sm font-bold text-slate-900 truncate">
                {activeTab === 'dashboard'
                  ? 'Dashboard Ringkasan Anggaran & Realisasi Sekolah'
                  : `Entry Data ${activePeriodMeta.label}`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-6">
          {loading ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              Memuat data sekolah...
            </div>
          ) : activeTab === 'dashboard' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">{schoolName}</h1>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Rekapitulasi Dana DAK Non Fisik, Belanja Barang &amp; Jasa, Modal, dan Total Belanja.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={dashboardScope}
                    onChange={(e) => setDashboardScope(e.target.value as DashboardScope)}
                    className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700"
                  >
                    <option value="rka_total">Keseluruhan RKA (Murni + Kinerja)</option>
                    <option value="rka_murni">RKA Murni</option>
                    <option value="rka_perubahan">RKA Perubahan</option>
                    <option value="rka_kinerja">RKA Kinerja</option>
                    <option value="lra_total">Keseluruhan LRA (Sem 1 + Sem 2 + Kinerja)</option>
                    <option value="lra_sem1">LRA Semester 1</option>
                    <option value="lra_sem2">LRA Semester 2</option>
                    <option value="lra_kinerja">LRA Kinerja</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setActiveTab('entry')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0b2149] hover:bg-[#102d5e] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    Buka Entry Data
                  </button>
                </div>
              </div>

              {/* 5 Required Dashboard Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs font-semibold text-slate-500">Jumlah Dana DAK Non Fisik</div>
                  <div className="mt-2 text-lg font-bold text-sky-800 font-mono-num">
                    {formatCurrencyIDR(dashboardTotals.dakNonFisik)}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 font-mono-num">Rek. 4.1.4.19.01</div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs font-semibold text-slate-500">Jumlah Barang dan Jasa</div>
                  <div className="mt-2 text-lg font-bold text-slate-900 font-mono-num">
                    {formatCurrencyIDR(dashboardTotals.barjas)}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 font-mono-num">Rek. 5.1.2 (BARJAS)</div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs font-semibold text-slate-500">Modal Peralatan dan Mesin</div>
                  <div className="mt-2 text-lg font-bold text-slate-900 font-mono-num">
                    {formatCurrencyIDR(dashboardTotals.modalPeralatanMesin)}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 font-mono-num">Rek. 5.2.02</div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs font-semibold text-slate-500">Modal Aset Lainnya</div>
                  <div className="mt-2 text-lg font-bold text-slate-900 font-mono-num">
                    {formatCurrencyIDR(dashboardTotals.modalAsetLainnya)}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 font-mono-num">Rek. 5.2.05</div>
                </div>

                <div className="bg-[#0b2149] rounded-xl border border-[#0b2149] p-4 text-white">
                  <div className="text-xs font-semibold text-sky-200">Jumlah Total Belanja</div>
                  <div className="mt-2 text-lg font-bold text-white font-mono-num">
                    {formatCurrencyIDR(dashboardTotals.totalBelanja)}
                  </div>
                  <div className="mt-1 text-[11px] text-sky-200/80 font-mono-num">Rek. 5 (Total Belanja)</div>
                </div>
              </div>

              {/* Status Per Periode & Sinkronisasi ke Server */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">Status Entry &amp; Sinkronisasi ke Server Dinas</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Data yang disinkronkan akan langsung masuk ke Rekap RKA dan Rekap LRA di aplikasi Dinas.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSyncPeriodToServer()}
                    disabled={syncing}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <CloudUpload className="w-3.5 h-3.5" />
                    {syncing ? 'Menyinkronkan...' : 'Sinkron Semua Draft ke Server'}
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-700">
                        <th className="text-left px-4 py-3 font-bold">Jenis Laporan</th>
                        <th className="text-right px-4 py-3 font-bold">DAK Non Fisik</th>
                        <th className="text-right px-4 py-3 font-bold">Barang &amp; Jasa</th>
                        <th className="text-right px-4 py-3 font-bold">Modal Peralatan</th>
                        <th className="text-right px-4 py-3 font-bold">Modal Aset Lainnya</th>
                        <th className="text-right px-4 py-3 font-bold">Total Belanja</th>
                        <th className="text-center px-4 py-3 font-bold">Status Sinkron</th>
                        <th className="text-center px-4 py-3 font-bold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {REPORT_PERIODS.map((p) => {
                        const draft = clientData?.draftReports[p.key];
                        const synced = clientData?.syncedReports[p.key];
                        const totals = computeAccountTotals(draft || synced || {});
                        const syncedAt = clientData?.syncedAt[p.key];
                        return (
                          <tr key={p.key} className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-bold text-slate-900">{p.label}</td>
                            <td className="px-4 py-3 text-right font-mono-num">{formatRupiah(totals.dakNonFisik)}</td>
                            <td className="px-4 py-3 text-right font-mono-num">{formatRupiah(totals.barjas)}</td>
                            <td className="px-4 py-3 text-right font-mono-num">{formatRupiah(totals.modalPeralatanMesin)}</td>
                            <td className="px-4 py-3 text-right font-mono-num">{formatRupiah(totals.modalAsetLainnya)}</td>
                            <td className="px-4 py-3 text-right font-mono-num font-bold text-slate-900">
                              {formatRupiah(totals.totalBelanja)}
                            </td>
                            <td className="px-4 py-3 text-center">
                              {syncedAt ? (
                                <span className="text-emerald-700 font-semibold">
                                  Tersinkron ({new Date(syncedAt).toLocaleDateString('id-ID')})
                                </span>
                              ) : (
                                <span className="text-amber-700 font-semibold">Belum Sinkron</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  handleSelectEntryPeriod(p.key);
                                  setActiveTab('entry');
                                }}
                                className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer"
                              >
                                Entry Data
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            /* ENTRY DATA, TEMPLATE, IMPORT, UNDUH, & SINKRON */
            <div className="space-y-4">
              {/* Period Tabs + Action Buttons */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {REPORT_PERIODS.map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => handleSelectEntryPeriod(p.key)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                          entryPeriod === p.key
                            ? 'bg-[#0b2149] text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  {/* Toolbar: Template, Import, Unduh, Simpan, Sinkron */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadTemplate}
                      disabled={downloadingTemplate}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-400 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-sky-700" />
                      {downloadingTemplate ? 'Menyiapkan...' : 'Template'}
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={importing}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-400 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-amber-700" />
                      {importing ? 'Mengimpor...' : 'Import'}
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadReport}
                      disabled={downloadingReport}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-400 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-indigo-700" />
                      {downloadingReport ? 'Mengunduh...' : 'Unduh'}
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveDraft}
                      disabled={savingDraft}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-400 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {savingDraft ? 'Menyimpan...' : dirty ? 'Simpan Draft *' : 'Simpan Draft'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSyncPeriodToServer(entryPeriod)}
                      disabled={syncing}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <CloudUpload className="w-3.5 h-3.5" />
                      {syncing ? 'Menyinkronkan...' : 'Sinkron ke Server'}
                    </button>
                  </div>
                </div>

                {/* Live Totals + Search */}
                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                    <div>
                      <span className="text-slate-500">DAK Non Fisik: </span>
                      <strong className="font-mono-num text-sky-800">{formatCurrencyIDR(liveEntryTotals.dakNonFisik)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">BARJAS: </span>
                      <strong className="font-mono-num text-slate-900">{formatCurrencyIDR(liveEntryTotals.barjas)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Modal Peralatan: </span>
                      <strong className="font-mono-num text-slate-900">
                        {formatCurrencyIDR(liveEntryTotals.modalPeralatanMesin)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Modal Aset Lainnya: </span>
                      <strong className="font-mono-num text-slate-900">
                        {formatCurrencyIDR(liveEntryTotals.modalAsetLainnya)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Total Belanja: </span>
                      <strong className="font-mono-num text-[#0b2149]">
                        {formatCurrencyIDR(liveEntryTotals.totalBelanja)}
                      </strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari kode rekening atau uraian..."
                        className="h-9 pl-8 pr-3 rounded-lg border border-slate-300 text-xs w-60 focus:outline-none focus:ring-2 focus:ring-sky-600"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={onlyFilled}
                        onChange={(e) => setOnlyFilled(e.target.checked)}
                      />
                      Hanya baris terisi
                    </label>
                  </div>
                </div>
              </div>

              {/* Bordered Entry Table matching enty_sekolah_0831d8e7.pdf */}
              <div className="bg-white rounded-xl border border-slate-400 overflow-hidden">
                <div className="overflow-auto max-h-[66vh] bosp-scroll">
                  <table className="w-full border-collapse text-xs">
                    <thead className="sticky top-0 z-20">
                      <tr>
                        <th
                          rowSpan={2}
                          className="w-[160px] bg-[#00B0F0] text-slate-950 font-bold border border-slate-800 px-3 py-2 text-center"
                        >
                          KODE REKENING
                        </th>
                        <th
                          rowSpan={2}
                          className="bg-[#00B0F0] text-slate-950 font-bold border border-slate-800 px-3 py-2 text-center min-w-[340px]"
                        >
                          URAIAN
                        </th>
                        <th className="w-[200px] bg-white text-slate-950 font-bold border border-slate-800 px-3 py-2 text-center">
                          {schoolName}
                        </th>
                        <th className="w-[160px] bg-white text-slate-950 font-bold border border-slate-800 px-3 py-2 text-center">
                          JUMLAH TOTAL
                        </th>
                      </tr>
                      <tr>
                        <th className="bg-slate-100 text-slate-900 font-bold border border-slate-800 px-3 py-1 text-center font-mono-num">
                          {clientData?.school.orderNo || 1}
                        </th>
                        <th className="bg-slate-100 text-slate-900 font-bold border border-slate-800 px-3 py-1 text-center font-mono-num">
                          1
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEntryRows.map((acc) => {
                        const isItem = acc.type === 'item';
                        const isSummary = acc.type === 'summary';
                        const isGroup = acc.type === 'group' || acc.type === 'subgroup';
                        const val = liveEntryTotals.rowValues[acc.key] || 0;

                        const padClass =
                          acc.type === 'item'
                            ? 'pl-7'
                            : acc.type === 'subgroup'
                              ? 'pl-5'
                              : acc.level === 2
                                ? 'pl-3'
                                : 'pl-2.5';

                        return (
                          <tr
                            key={acc.key}
                            className={
                              isSummary
                                ? 'bg-slate-300 font-bold'
                                : isGroup
                                  ? 'bg-slate-200 font-bold'
                                  : 'bg-white hover:bg-sky-50/40'
                            }
                          >
                            <td className="border border-slate-400 px-3 py-1.5 font-mono-num whitespace-nowrap">
                              {acc.code}
                            </td>
                            <td
                              className={`border border-slate-400 pr-3 py-1.5 ${padClass} ${
                                isSummary ? 'text-center' : ''
                              }`}
                            >
                              {acc.name}
                            </td>
                            <td className="border border-slate-400 px-2 py-1 text-right">
                              {isItem ? (
                                <input
                                  type="number"
                                  min={0}
                                  step={100}
                                  value={entryItems[acc.key] ?? ''}
                                  placeholder="0"
                                  onChange={(e) => handleItemChange(acc.key, e.target.value)}
                                  className="w-full h-7 px-2 text-right font-mono-num rounded border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                                />
                              ) : (
                                <span className="font-mono-num pr-1">{formatRupiah(val)}</span>
                              )}
                            </td>
                            <td className="border border-slate-400 px-3 py-1.5 text-right font-mono-num font-semibold">
                              {formatRupiah(val)}
                            </td>
                          </tr>
                        );
                      })}

                      {/* Summary footer matching enty_sekolah_0831d8e7.pdf */}
                      {(
                        [
                          ['BARJAS', liveEntryTotals.barjas, false],
                          ['MODAL PERALATAN MESIN', liveEntryTotals.modalPeralatanMesin, false],
                          ['MODAL JALAN, IRIGASI DAN JARINGAN', liveEntryTotals.modalJalanIrigasi, false],
                          ['MODAL ASET TETAP LAINNYA', liveEntryTotals.modalAsetLainnya, false],
                          ['TOTAL', liveEntryTotals.totalBelanja, true],
                        ] as Array<[string, number, boolean]>
                      ).map(([label, amount, isTotal]) => (
                        <tr
                          key={label}
                          className={isTotal ? 'bg-amber-100 font-bold' : 'bg-slate-100 font-bold'}
                        >
                          <td className="border border-slate-500 px-3 py-1.5" />
                          <td className="border border-slate-500 px-3 py-1.5">{label}</td>
                          <td className="border border-slate-500 px-3 py-1.5 text-right font-mono-num">
                            {formatRupiah(amount)}
                          </td>
                          <td className="border border-slate-500 px-3 py-1.5 text-right font-mono-num">
                            {formatRupiah(amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Signatories Block (for Excel Export matching PDF page 10) */}
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  Data Penandatangan Laporan (Tercetak di Unduhan Excel)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Pengawas</label>
                    <input
                      type="text"
                      value={signatories.pengawas}
                      onChange={(e) => {
                        setSignatories((s) => ({ ...s, pengawas: e.target.value }));
                        setDirty(true);
                      }}
                      placeholder="Nama Pengawas"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Komite Sekolah</label>
                    <input
                      type="text"
                      value={signatories.komite}
                      onChange={(e) => {
                        setSignatories((s) => ({ ...s, komite: e.target.value }));
                        setDirty(true);
                      }}
                      placeholder="Nama Ketua Komite"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Kepala Sekolah</label>
                    <input
                      type="text"
                      value={signatories.kepalaSekolah}
                      onChange={(e) => {
                        setSignatories((s) => ({ ...s, kepalaSekolah: e.target.value }));
                        setDirty(true);
                      }}
                      placeholder="Nama Kepala Sekolah"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">NIP Kepala Sekolah</label>
                    <input
                      type="text"
                      value={signatories.nipKepala}
                      onChange={(e) => {
                        setSignatories((s) => ({ ...s, nipKepala: e.target.value }));
                        setDirty(true);
                      }}
                      placeholder="NIP"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono-num"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
