export type SchoolLevel = 'SD' | 'SMP';
export type SchoolStatus = 'NEGERI' | 'SWASTA';
export type SchoolCategory = 'SD_NEGERI' | 'SD_SWASTA' | 'SMP_NEGERI' | 'SMP_SWASTA';

export type ReportPeriodKey =
  | 'rka_murni'
  | 'rka_perubahan'
  | 'rka_kinerja'
  | 'lra_sem1'
  | 'lra_sem2'
  | 'lra_kinerja';

export interface ReportPeriodMeta {
  key: ReportPeriodKey;
  group: 'RKA' | 'LRA';
  label: string;
  shortLabel: string;
}

export const REPORT_PERIODS: ReportPeriodMeta[] = [
  { key: 'rka_murni', group: 'RKA', label: 'RKA Murni', shortLabel: 'Murni' },
  { key: 'rka_perubahan', group: 'RKA', label: 'RKA Perubahan', shortLabel: 'Perubahan' },
  { key: 'rka_kinerja', group: 'RKA', label: 'RKA Kinerja', shortLabel: 'Kinerja' },
  { key: 'lra_sem1', group: 'LRA', label: 'LRA Semester 1', shortLabel: 'Sem 1' },
  { key: 'lra_sem2', group: 'LRA', label: 'LRA Semester 2', shortLabel: 'Sem 2' },
  { key: 'lra_kinerja', group: 'LRA', label: 'LRA Kinerja', shortLabel: 'Kinerja' },
];

export type AccountRowType = 'group' | 'subgroup' | 'item' | 'summary';

export interface AccountRow {
  key: string;
  code: string;
  name: string;
  type: AccountRowType;
  level: number;
  parentKey?: string;
}

type RawRowTuple = [key: string, code: string, name: string, type: AccountRowType, level: number, parentKey?: string];

const RAW_ACCOUNTS: RawRowTuple[] = [
  // PENERIMAAN
  ['4', '4', 'PENERIMAAN', 'group', 0],
  ['4.1', '4.1', 'PENERIMAAN TRIWULAN …..', 'group', 1, '4'],
  ['4.1.4', '4.1.4', 'Lain-lain PAD Yang Sah', 'group', 2, '4.1'],
  ['4.1.4.03', '4.1.4.03', 'Penerimaan Jasa Giro', 'subgroup', 3, '4.1.4'],
  ['4.1.4.03.02', '4.1.4.03.02', 'Jasa Giro Bendahara bos', 'item', 4, '4.1.4.03'],
  ['4.1.4.03.03__prev', '4.1.4.03.03', 'Jasa Giro Bendahara bos tahun sebelumnya', 'item', 4, '4.1.4.03'],
  ['4.1.4.03.03__bank', '4.1.4.03.03', 'Saldo Awal Tahun 2026 Bank', 'item', 4, '4.1.4.03'],
  ['4.1.4.03.03__tunai', '4.1.4.03.03', 'Saldo Awal Tahun 2026 Tunai', 'item', 4, '4.1.4.03'],
  ['4.1.4.19', '4.1.4.19', 'DAK Non Fisik', 'subgroup', 3, '4.1.4'],
  ['4.1.4.19.01', '4.1.4.19.01', 'DAK Non Fisik', 'item', 4, '4.1.4.19'],

  // BELANJA
  ['5', '5', 'BELANJA', 'group', 0],
  ['5.1', '5.1', 'BELANJA OPERASI', 'group', 1, '5'],
  ['5.1.2', '5.1.2', 'Belanja Barang dan Jasa', 'group', 2, '5.1'],

  // 5.1.02.01.01 - Belanja Bahan
  ['5.1.02.01.01__bahan', '5.1.02.01.01', 'Belanja Bahan', 'subgroup', 3, '5.1.2'],
  ['5.1.02.01.01.0001', '5.1.02.01.01.0001', 'Belanja Bahan-Bahan Bangunan dan Konstruksi', 'item', 4, '5.1.02.01.01__bahan'],
  ['5.1.02.01.01.0002', '5.1.02.01.01.0002', 'Belanja Bahan-Bahan Kimia', 'item', 4, '5.1.02.01.01__bahan'],
  ['5.1.02.01.01.0004', '5.1.02.01.01.0004', 'Belanja Bahan-Bahan Bakar dan Pelumas', 'item', 4, '5.1.02.01.01__bahan'],
  ['5.1.02.01.01.0005', '5.1.02.01.01.0005', 'Belanja Bahan-Bahan Baku Praktek KBM', 'item', 4, '5.1.02.01.01__bahan'],
  ['5.1.02.01.01.0008', '5.1.02.01.01.0008', 'Belanja Bahan-Bahan/Bibit Tanaman', 'item', 4, '5.1.02.01.01__bahan'],
  ['5.1.02.01.01.0009', '5.1.02.01.01.0009', 'Belanja Bahan-Isi Tabung Pemadam Kebakaran', 'item', 4, '5.1.02.01.01__bahan'],
  ['5.1.02.01.01.0010', '5.1.02.01.01.0010', 'Belanja Bahan-Isi Tabung Gas', 'item', 4, '5.1.02.01.01__bahan'],
  ['5.1.02.01.01.0011', '5.1.02.01.01.0011', 'Belanja Bahan-Bahan/Bibit Ternak/Bibit Ikan', 'item', 4, '5.1.02.01.01__bahan'],
  ['5.1.02.01.01.0012', '5.1.02.01.01.0012', 'Belanja Bahan-Bahan Lainnya', 'item', 4, '5.1.02.01.01__bahan'],

  // 5.1.02.01.01 - Belanja Suku Cadang
  ['5.1.02.01.01__suku_cadang', '5.1.02.01.01', 'Belanja Suku Cadang', 'subgroup', 3, '5.1.2'],
  ['5.1.02.01.01.0013', '5.1.02.01.01.0013', 'Belanja Suku Cadang-Suku Cadang Alat Angkutan', 'item', 4, '5.1.02.01.01__suku_cadang'],
  ['5.1.02.01.01.0016', '5.1.02.01.01.0016', 'Belanja Suku Cadang-Suku Cadang Alat Laboratorium', 'item', 4, '5.1.02.01.01__suku_cadang'],
  ['5.1.02.01.01.0017', '5.1.02.01.01.0017', 'Belanja Suku Cadang-Suku Cadang Alat Pemancar', 'item', 4, '5.1.02.01.01__suku_cadang'],
  ['5.1.02.01.01.0018', '5.1.02.01.01.0018', 'Belanja Suku Cadang-Suku Cadang Alat Studio dan Komunikasi', 'item', 4, '5.1.02.01.01__suku_cadang'],
  ['5.1.02.01.01.0019', '5.1.02.01.01.0019', 'Belanja Suku Cadang-Suku Cadang Alat Pertanian', 'item', 4, '5.1.02.01.01__suku_cadang'],
  ['5.1.02.01.01.0020', '5.1.02.01.01.0020', 'Belanja Suku Cadang-Suku Cadang Alat Bengkel', 'item', 4, '5.1.02.01.01__suku_cadang'],

  // 5.1.02.01.01 - Belanja Alat/Bahan untuk Kegiatan Kantor
  ['5.1.02.01.01__kantor', '5.1.02.01.01', 'Belanja Alat/Bahan untuk Kegiatan Kantor', 'subgroup', 3, '5.1.2'],
  ['5.1.02.01.01.0024', '5.1.02.01.01.0024', 'Belanja Alat/Bahan untuk Kegiatan Kantor-Alat Tulis Kantor', 'item', 4, '5.1.02.01.01__kantor'],
  ['5.1.02.01.01.0025', '5.1.02.01.01.0025', 'Belanja Alat/Bahan untuk Kegiatan Kantor- Kertas dan Cover', 'item', 4, '5.1.02.01.01__kantor'],
  ['5.1.02.01.01.0026', '5.1.02.01.01.0026', 'Belanja Alat/Bahan untuk Kegiatan Kantor- Bahan Cetak dan Penggandaan', 'item', 4, '5.1.02.01.01__kantor'],
  ['5.1.02.01.01.0027', '5.1.02.01.01.0027', 'Belanja Alat/Bahan untuk Kegiatan Kantor-Benda Pos', 'item', 4, '5.1.02.01.01__kantor'],
  ['5.1.02.01.01.0029', '5.1.02.01.01.0029', 'Belanja Alat/Bahan untuk Kegiatan Kantor-Bahan Komputer', 'item', 4, '5.1.02.01.01__kantor'],
  ['5.1.02.01.01.0030', '5.1.02.01.01.0030', 'Belanja Alat/Bahan untuk Kegiatan Kantor-Perabot Kantor', 'item', 4, '5.1.02.01.01__kantor'],
  ['5.1.02.01.01.0031', '5.1.02.01.01.0031', 'Belanja Alat/Bahan untuk Kegiatan Kantor-Alat Listrik', 'item', 4, '5.1.02.01.01__kantor'],
  ['5.1.02.01.01.0032', '5.1.02.01.01.0032', 'Belanja Alat/Bahan untuk Kegiatan Kantor-Perlengkapan Dinas', 'item', 4, '5.1.02.01.01__kantor'],
  ['5.1.02.01.01.0034', '5.1.02.01.01.0034', 'Belanja Alat/Bahan untuk Kegiatan Kantor- Perlengkapan Pendukung Olahraga', 'item', 4, '5.1.02.01.01__kantor'],
  ['5.1.02.01.01.0035', '5.1.02.01.01.0035', 'Belanja Alat/Bahan untuk Kegiatan Kantor- Suvenir/Cendera Mata', 'item', 4, '5.1.02.01.01__kantor'],
  ['5.1.02.01.01.0036', '5.1.02.01.01.0036', 'Belanja Alat/Bahan untuk Kegiatan Kantor-Alat/Bahan untuk Kegiatan Kantor Lainnya', 'item', 4, '5.1.02.01.01__kantor'],

  // 5.1.02.01.01 - Belanja Obat/ natura dan pakan
  ['5.1.02.01.01__obat', '5.1.02.01.01', 'Belanja Obat/ natura dan pakan', 'subgroup', 3, '5.1.2'],
  ['5.1.02.01.01.0037', '5.1.02.01.01.0037', 'Belanja Obat-Obat-Obatan', 'item', 4, '5.1.02.01.01__obat'],
  ['5.1.02.01.01.0043', '5.1.02.01.01.0043', 'Belanja Natura dan Pakan-Natura', 'item', 4, '5.1.02.01.01__obat'],
  ['5.1.02.01.01.0045', '5.1.02.01.01.0045', 'Belanja Natura dan Pakan-Natura dan Pakan Lainnya', 'item', 4, '5.1.02.01.01__obat'],

  // 5.1.02.01.01 - Belanja Makanan dan Minuman
  ['5.1.02.01.01__mamin', '5.1.02.01.01', 'Belanja Makanan dan Minuman', 'subgroup', 3, '5.1.2'],
  ['5.1.02.01.01.0052', '5.1.02.01.01.0052', 'Belanja Makanan dan Minuman Rapat', 'item', 4, '5.1.02.01.01__mamin'],
  ['5.1.02.01.01.0053', '5.1.02.01.01.0053', 'Belanja Makanan dan Minuman Jamuan Tamu', 'item', 4, '5.1.02.01.01__mamin'],
  ['5.1.02.01.01.0055', '5.1.02.01.01.0055', 'Belanja Makanan dan Minuman pada Fasilitas Pelayanan Urusan Pendidikan', 'item', 4, '5.1.02.01.01__mamin'],

  // 5.1.02.01.01 - Belanja Pakaian
  ['5.1.02.01.01__pakaian', '5.1.02.01.01', 'Belanja Pakaian', 'subgroup', 3, '5.1.2'],
  ['5.1.02.01.01.0064', '5.1.02.01.01.0064', 'Belanja Pakaian Dinas Lapangan (PDL)', 'item', 4, '5.1.02.01.01__pakaian'],
  ['5.1.02.01.01.0066', '5.1.02.01.01.0066', 'Belanja Pakaian Dinas Upacara (PDU)', 'item', 4, '5.1.02.01.01__pakaian'],
  ['5.1.02.01.01.0067', '5.1.02.01.01.0067', 'Belanja Pakaian Penyelamatan', 'item', 4, '5.1.02.01.01__pakaian'],
  ['5.1.02.01.01.0069', '5.1.02.01.01.0069', 'Belanja Pakaian Teknik', 'item', 4, '5.1.02.01.01__pakaian'],
  ['5.1.02.01.01.0071', '5.1.02.01.01.0071', 'Belanja Pakaian Kerja Laboratorium', 'item', 4, '5.1.02.01.01__pakaian'],
  ['5.1.02.01.01.0072', '5.1.02.01.01.0072', 'Belanja Pakaian Kerja Bengkel', 'item', 4, '5.1.02.01.01__pakaian'],
  ['5.1.02.01.01.0074', '5.1.02.01.01.0074', 'Belanja Pakaian Adat Daerah', 'item', 4, '5.1.02.01.01__pakaian'],
  ['5.1.02.01.01.0075', '5.1.02.01.01.0075', 'Belanja Pakaian Batik Tradisional', 'item', 4, '5.1.02.01.01__pakaian'],
  ['5.1.02.01.01.0076', '5.1.02.01.01.0076', 'Belanja Pakaian Olahraga', 'item', 4, '5.1.02.01.01__pakaian'],
  ['5.1.02.01.01.0077', '5.1.02.01.01.0077', 'Belanja Pakaian Paskibraka', 'item', 4, '5.1.02.01.01__pakaian'],

  // 5.1.02.01.02 - Belanja Komponen
  ['5.1.02.01.02', '5.1.02.01.02', 'Belanja Komponen', 'subgroup', 3, '5.1.2'],
  ['5.1.02.01.02.0003', '5.1.02.01.02.0003', 'Belanja Komponen-Komponen Peralatan', 'item', 4, '5.1.02.01.02'],

  // 5.1.02.02.01 - Belanja Honorarium
  ['5.1.02.02.01__honor', '5.1.02.02.01', 'Belanja Honorarium', 'subgroup', 3, '5.1.2'],
  ['5.1.02.02.01.0003', '5.1.02.02.01.0003', 'Honorarium Narasumber atau Pembahas, Moderator, Pembawa Acara, dan Panitia', 'item', 4, '5.1.02.02.01__honor'],
  ['5.1.02.02.01.0004', '5.1.02.02.01.0004', 'Honorarium Tim Pelaksana Kegiatan dan Sekretariat Tim Pelaksana Kegiatan', 'item', 4, '5.1.02.02.01__honor'],
  ['5.1.02.02.01.0006', '5.1.02.02.01.0006', 'Honorarium Penyuluhan atau Pendampingan', 'item', 4, '5.1.02.02.01__honor'],
  ['5.1.02.02.01.0007', '5.1.02.02.01.0007', 'Honorarium Rohaniwan', 'item', 4, '5.1.02.02.01__honor'],
  ['5.1.02.02.01.0008', '5.1.02.02.01.0008', 'Honorarium Tim Penyusunan Jurnal, Buletin, Majalah, Pengelola Teknologi Informasi dan Pengelola Website', 'item', 4, '5.1.02.02.01__honor'],
  ['5.1.02.02.01.0009', '5.1.02.02.01.0009', 'Honorarium Penyelenggara Ujian', 'item', 4, '5.1.02.02.01__honor'],
  ['5.1.02.02.01.0011', '5.1.02.02.01.0011', 'Honorarium Penyelenggaraan Kegiatan Pendidikan dan Pelatihan', 'item', 4, '5.1.02.02.01__honor'],

  // 5.1.02.02.01 - Belanja Jasa/Honorarium
  ['5.1.02.02.01__jasa', '5.1.02.02.01', 'Belanja Jasa/Honorarium', 'subgroup', 3, '5.1.2'],
  ['5.1.02.02.01.0013', '5.1.02.02.01.0013', 'Belanja Jasa Tenaga Pendidikan / Honorarium Guru', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0015', '5.1.02.02.01.0015', 'Belanja Jasa Tenaga Laboratorium', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0016', '5.1.02.02.01.0016', 'Belanja Jasa Tenaga Penanganan Prasarana dan Sarana Umum / Upah Tukang', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0025', '5.1.02.02.01.0025', 'Belanja Jasa Tenaga Kesenian dan Kebudayaan', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0026', '5.1.02.02.01.0026', 'Belanja Jasa Tenaga Administrasi', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0027', '5.1.02.02.01.0027', 'Belanja Jasa Tenaga Operator Komputer', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0029', '5.1.02.02.01.0029', 'Belanja Jasa Tenaga Ahli', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0030', '5.1.02.02.01.0030', 'Belanja Jasa Tenaga Kebersihan', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0031', '5.1.02.02.01.0031', 'Belanja Jasa Tenaga Keamanan', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0035', '5.1.02.02.01.0035', 'Belanja Jasa Tenaga Teknisi Mekanik dan Listrik', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0036', '5.1.02.02.01.0036', 'Belanja Jasa Audit/Surveillance ISO', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0037', '5.1.02.02.01.0037', 'Belanja Jasa Juri Perlombaan/Pertandingan', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0038', '5.1.02.02.01.0038', 'Belanja Jasa Tata Rias', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0041', '5.1.02.02.01.0041', 'Belanja Jasa Pemasangan Instalasi Telepon, Air, dan Listrik', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0042', '5.1.02.02.01.0042', 'Belanja Jasa Pelaksanaan Transaksi Keuangan', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0049', '5.1.02.02.01.0049', 'Belanja Jasa Pencucian Pakaian, Alat Kesenian dan Kebudayaan, serta Alat Rumah Tangga', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0050', '5.1.02.02.01.0050', 'Belanja Jasa Kalibrasi', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0051', '5.1.02.02.01.0051', 'Belanja Jasa Pengolahan Sampah', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0052', '5.1.02.02.01.0052', 'Belanja Jasa Pembersihan, Pengendalian Hama, dan Fumigasi', 'item', 4, '5.1.02.02.01__jasa'],
  ['5.1.02.02.01.0057', '5.1.02.02.01.0057', 'Belanja Jasa Operator Kapal', 'item', 4, '5.1.02.02.01__jasa'],

  // 5.1.02.02.01 - Belanja Jasa Kantor
  ['5.1.02.02.01__kantor', '5.1.02.02.01', 'Belanja Jasa Kantor', 'subgroup', 3, '5.1.2'],
  ['5.1.02.02.01.0059', '5.1.02.02.01.0059', 'Belanja Tagihan Telepon', 'item', 4, '5.1.02.02.01__kantor'],
  ['5.1.02.02.01.0060', '5.1.02.02.01.0060', 'Belanja Tagihan Air', 'item', 4, '5.1.02.02.01__kantor'],
  ['5.1.02.02.01.0061', '5.1.02.02.01.0061', 'Belanja Tagihan Listrik', 'item', 4, '5.1.02.02.01__kantor'],
  ['5.1.02.02.01.0062', '5.1.02.02.01.0062', 'Belanja Langganan Jurnal/Surat Kabar/Majalah', 'item', 4, '5.1.02.02.01__kantor'],
  ['5.1.02.02.01.0063', '5.1.02.02.01.0063', 'Belanja Kawat/Faksimili/Internet/TV Berlangganan', 'item', 4, '5.1.02.02.01__kantor'],
  ['5.1.02.02.01.0064', '5.1.02.02.01.0064', 'Belanja Paket/Pengiriman', 'item', 4, '5.1.02.02.01__kantor'],
  ['5.1.02.02.01.0065', '5.1.02.02.01.0065', 'Belanja Penambahan Daya', 'item', 4, '5.1.02.02.01__kantor'],
  ['5.1.02.02.01.0066', '5.1.02.02.01.0066', 'Belanja Registrasi/Keanggotaan', 'item', 4, '5.1.02.02.01__kantor'],
  ['5.1.02.02.01.0067', '5.1.02.02.01.0067', 'Belanja Pembayaran Bea, dan Perizinan', 'item', 4, '5.1.02.02.01__kantor'],
  ['5.1.02.02.01.0071', '5.1.02.02.01.0071', 'Belanja Lembur', 'item', 4, '5.1.02.02.01__kantor'],

  // 5.1.02.02.02 - Belanja Asuransi
  ['5.1.02.02.02', '5.1.02.02.02', 'Belanja Asuransi', 'subgroup', 3, '5.1.2'],
  ['5.1.02.02.02.0008', '5.1.02.02.02.0008', 'Belanja Asuransi Barang Milik Daerah', 'item', 4, '5.1.02.02.02'],

  // 5.1.02.02.03 - Belanja Sewa Tanah
  ['5.1.02.02.03', '5.1.02.02.03', 'Belanja Sewa Tanah', 'subgroup', 3, '5.1.2'],
  ['5.1.02.02.03.0002', '5.1.02.02.03.0002', 'Belanja Sewa Tanah untuk Bangunan Gedung Perdagangan/Perusahaan/Pendidikan', 'item', 4, '5.1.02.02.03'],

  // 5.1.02.02.04 - Belanja Sewa Peralatan dan Mesin
  ['5.1.02.02.04', '5.1.02.02.04', 'Belanja Sewa Peralatan dan Mesin', 'subgroup', 3, '5.1.2'],
  ['5.1.02.02.04.0001', '5.1.02.02.04.0001', 'Belanja Sewa Tractor', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0010', '5.1.02.02.04.0010', 'Belanja Sewa Alat Pengangkat', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0012', '5.1.02.02.04.0012', 'Belanja Sewa Alat Besar Darat Lainnya', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0022', '5.1.02.02.04.0022', 'Belanja Sewa Electric Generating Set', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0023', '5.1.02.02.04.0023', 'Belanja Sewa Pompa', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0031', '5.1.02.02.04.0031', 'Belanja Sewa Peralatan Selam', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0036', '5.1.02.02.04.0036', 'Belanja Sewa Kendaraan Bermotor Penumpang', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0037', '5.1.02.02.04.0037', 'Belanja Sewa Kendaraan Bermotor Angkutan Barang', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0038', '5.1.02.02.04.0038', 'Belanja Sewa Kendaraan Bermotor Beroda Dua', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0039', '5.1.02.02.04.0039', 'Belanja Sewa Kendaraan Bermotor Beroda Tiga', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0117', '5.1.02.02.04.0117', 'Belanja Sewa Alat Kantor Lainnya', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0118', '5.1.02.02.04.0118', 'Belanja Sewa Mebel', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0123', '5.1.02.02.04.0123', 'Belanja Sewa Alat Rumah Tangga Lainnya (Home Use)', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0132', '5.1.02.02.04.0132', 'Belanja Sewa Peralatan Studio Audio', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0133', '5.1.02.02.04.0133', 'Belanja Sewa Peralatan Studio Video dan Film', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0134', '5.1.02.02.04.0134', 'Belanja Sewa Peralatan Studio Gambar', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0137', '5.1.02.02.04.0137', 'Belanja Sewa Alat Studio Lainnya', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0140', '5.1.02.02.04.0140', 'Belanja Sewa Alat Komunikasi Radio HF/FM', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0308', '5.1.02.02.04.0308', 'Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:Bahasa Indonesia', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0309', '5.1.02.02.04.0309', 'Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:Matematika', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0310', '5.1.02.02.04.0310', 'Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:IPA Dasar', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0311', '5.1.02.02.04.0311', 'Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:IPA Lanjutan', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0312', '5.1.02.02.04.0312', 'Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:IPA Menengah', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0313', '5.1.02.02.04.0313', 'Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:IPA Atas', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0314', '5.1.02.02.04.0314', 'Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:IPS', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0315', '5.1.02.02.04.0315', 'Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:Agama', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0316', '5.1.02.02.04.0316', 'Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:Keterampilan', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0317', '5.1.02.02.04.0317', 'Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:Kesenian', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0318', '5.1.02.02.04.0318', 'Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:Olahraga', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0319', '5.1.02.02.04.0319', 'Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:PKN', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0320', '5.1.02.02.04.0320', 'Belanja Sewa Alat Peraga Luar Biasa (Tuna Netra, Terapi Fisik, Tuna Daksa, dan Tuna Rungu)', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0321', '5.1.02.02.04.0321', 'Belanja Sewa Alat Peraga Kejuruan', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0322', '5.1.02.02.04.0322', 'Belanja Sewa Alat Peraga PAUD/TK', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0355', '5.1.02.02.04.0355', 'Belanja Sewa Peralatan Umum', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0406', '5.1.02.02.04.0406', 'Belanja Sewa Komputer Unit Lainnya', 'item', 4, '5.1.02.02.04'],
  ['5.1.02.02.04.0411', '5.1.02.02.04.0411', 'Belanja Sewa Peralatan Komputer Lainnya', 'item', 4, '5.1.02.02.04'],

  // 5.1.02.02.05 - Belanja Sewa Bangunan Gedung
  ['5.1.02.02.05', '5.1.02.02.05', 'Belanja Sewa Bangunan Gedung', 'subgroup', 3, '5.1.2'],
  ['5.1.02.02.05.0009', '5.1.02.02.05.0009', 'Belanja Sewa Bangunan Gedung Tempat Pertemuan', 'item', 4, '5.1.02.02.05'],
  ['5.1.02.02.05.0011', '5.1.02.02.05.0011', 'Belanja Sewa Bangunan Gedung Tempat Olahraga', 'item', 4, '5.1.02.02.05'],
  ['5.1.02.02.05.0030', '5.1.02.02.05.0030', 'Belanja Sewa Bangunan Gedung Tempat Kerja Lainnya', 'item', 4, '5.1.02.02.05'],

  // 5.1.02.02.12 - Belanja Kursus Singkat/Pelatihan
  ['5.1.02.02.12', '5.1.02.02.12', 'Belanja Kursus Singkat/Pelatihan', 'subgroup', 3, '5.1.2'],
  ['5.1.02.02.12.0001', '5.1.02.02.12.0001', 'Belanja Kursus Singkat/Pelatihan', 'item', 4, '5.1.02.02.12'],

  // 5.1.02.03.02 - Belanja Pemeliharaan Peralatan dan mesin
  ['5.1.02.03.02', '5.1.02.03.02', 'Belanja Pemeliharaan Peralatan dan mesin', 'subgroup', 3, '5.1.2'],
  ['5.1.02.03.02.0036', '5.1.02.03.02.0036', 'Belanja Pemeliharaan Alat Angkutan-Alat Angkutan Darat Bermotor-Kendaraan Bermotor Penumpang', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0113', '5.1.02.03.02.0113', 'Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Kantor-Mesin Ketik', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0115', '5.1.02.03.02.0115', 'Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Kantor-Alat Reproduksi (Penggandaan) / Pemeliharaan Printer', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0116', '5.1.02.03.02.0116', 'Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Kantor-Alat Penyimpan Perlengkapan Kantor', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0117', '5.1.02.03.02.0117', 'Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Kantor-Alat Kantor Lainnya', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0118', '5.1.02.03.02.0118', 'Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Rumah Tangga-Mebel', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0120', '5.1.02.03.02.0120', 'Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Rumah Tangga-Alat Pembersih', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0121', '5.1.02.03.02.0121', 'Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Rumah Tangga-Alat Pendingin', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0123', '5.1.02.03.02.0123', 'Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Rumah Tangga-Alat Rumah Tangga Lainnya (Home Use)', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0124', '5.1.02.03.02.0124', 'Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Rumah Tangga-Alat Pemadam Kebakaran', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0308', '5.1.02.03.02.0308', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah Bidang Studi:Bahasa Indonesia', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0309', '5.1.02.03.02.0309', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah Bidang Studi:Matematika', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0310', '5.1.02.03.02.0310', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah Bidang Studi:IPA Dasar', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0311', '5.1.02.03.02.0311', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah Bidang Studi:IPA Lanjutan', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0312', '5.1.02.03.02.0312', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah Bidang Studi:IPA Menengah', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0313', '5.1.02.03.02.0313', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah Bidang Studi:IPA Atas', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0314', '5.1.02.03.02.0314', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah Bidang Studi:IPS', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0315', '5.1.02.03.02.0315', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah Bidang Studi:Agama', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0316', '5.1.02.03.02.0316', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah Bidang Studi:Keterampilan', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0317', '5.1.02.03.02.0317', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah Bidang Studi:Kesenian', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0318', '5.1.02.03.02.0318', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah Bidang Studi:Olahraga', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0319', '5.1.02.03.02.0319', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah Bidang Studi:PKN', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0320', '5.1.02.03.02.0320', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Luar Biasa (Tuna Netra, Terapi Fisik, Tuna Daksa, dan Tuna Rungu)', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0321', '5.1.02.03.02.0321', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Kejuruan', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0322', '5.1.02.03.02.0322', 'Belanja Pemeliharaan Alat Laboratorium-Alat Peraga PAUD/TK', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0404', '5.1.02.03.02.0404', 'Belanja Pemeliharaan Komputer-Komputer Unit-Komputer Jaringan', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0405', '5.1.02.03.02.0405', 'Belanja Pemeliharaan Komputer-Komputer Unit-Personal Computer', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0407', '5.1.02.03.02.0407', 'Belanja Pemeliharaan Komputer-Peralatan Komputer-Peralatan Mainframe', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0408', '5.1.02.03.02.0408', 'Belanja Pemeliharaan Komputer-Peralatan Komputer-Peralatan Mini Computer', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0409', '5.1.02.03.02.0409', 'Belanja Pemeliharaan Komputer-Peralatan Komputer-Peralatan Personal Computer', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0410', '5.1.02.03.02.0410', 'Belanja Pemeliharaan Komputer-Peralatan Komputer-Peralatan Jaringan', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0411', '5.1.02.03.02.0411', 'Belanja Pemeliharaan Komputer-Peralatan Komputer-Peralatan Komputer Lainnya', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0463', '5.1.02.03.02.0463', 'Belanja Pemeliharaan Alat Peraga-Alat Peraga Pelatihan dan Percontohan-Alat Peraga Pelatihan', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0504', '5.1.02.03.02.0504', 'Belanja Pemeliharaan Peralatan Olahraga-Peralatan Olahraga-Peralatan Olahraga Atletik', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0505', '5.1.02.03.02.0505', 'Belanja Pemeliharaan Peralatan Olahraga-Peralatan Olahraga-Peralatan Permainan', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0506', '5.1.02.03.02.0506', 'Belanja Pemeliharaan Peralatan Olahraga-Peralatan Olahraga-Peralatan Senam', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0507', '5.1.02.03.02.0507', 'Belanja Pemeliharaan Peralatan Olahraga-Peralatan Olahraga-Peralatan Olahraga Air', 'item', 4, '5.1.02.03.02'],
  ['5.1.02.03.02.0508', '5.1.02.03.02.0508', 'Belanja Pemeliharaan Peralatan Olahraga-Peralatan Olahraga-Peralatan Olahraga Udara', 'item', 4, '5.1.02.03.02'],

  // 5.1.02.03.03 - Belanja Pemeliharaan Bangunan Gedung
  ['5.1.02.03.03', '5.1.02.03.03', 'Belanja Pemeliharaan Bangunan Gedung', 'subgroup', 3, '5.1.2'],
  ['5.1.02.03.03.0001', '5.1.02.03.03.0001', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Kantor', 'item', 4, '5.1.02.03.03'],
  ['5.1.02.03.03.0002', '5.1.02.03.03.0002', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gudang', 'item', 4, '5.1.02.03.03'],
  ['5.1.02.03.03.0005', '5.1.02.03.03.0005', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Laboratorium', 'item', 4, '5.1.02.03.03'],
  ['5.1.02.03.03.0006', '5.1.02.03.03.0006', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Kesehatan', 'item', 4, '5.1.02.03.03'],
  ['5.1.02.03.03.0008', '5.1.02.03.03.0008', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Tempat Ibadah', 'item', 4, '5.1.02.03.03'],
  ['5.1.02.03.03.0009', '5.1.02.03.03.0009', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Tempat Pertemuan', 'item', 4, '5.1.02.03.03'],
  ['5.1.02.03.03.0010', '5.1.02.03.03.0010', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Tempat Pendidikan', 'item', 4, '5.1.02.03.03'],
  ['5.1.02.03.03.0011', '5.1.02.03.03.0011', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Tempat Olahraga', 'item', 4, '5.1.02.03.03'],
  ['5.1.02.03.03.0013', '5.1.02.03.03.0013', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung untuk Pos Jaga', 'item', 4, '5.1.02.03.03'],
  ['5.1.02.03.03.0016', '5.1.02.03.03.0016', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Perpustakaan', 'item', 4, '5.1.02.03.03'],
  ['5.1.02.03.03.0030', '5.1.02.03.03.0030', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Tempat Kerja Lainnya', 'item', 4, '5.1.02.03.03'],
  ['5.1.02.03.03.0033', '5.1.02.03.03.0033', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Parkir', 'item', 4, '5.1.02.03.03'],
  ['5.1.02.03.03.0036', '5.1.02.03.03.0036', 'Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Taman', 'item', 4, '5.1.02.03.03'],

  // 5.1.02.03.04 - Belanja Pemeliharan Jalan, Irigasi, dan Jaringan
  ['5.1.02.03.04', '5.1.02.03.04', 'Belanja Pemeliharan Jalan, Irigasi, dan Jaringan', 'subgroup', 3, '5.1.2'],
  ['5.1.02.03.04.0075', '5.1.02.03.04.0075', 'Belanja Pemeliharaan Instalasi-Instalasi Air Bersih/Air Baku-Instalasi Air Permukaan', 'item', 4, '5.1.02.03.04'],
  ['5.1.02.03.04.0076', '5.1.02.03.04.0076', 'Belanja Pemeliharaan Instalasi-Instalasi Air Bersih/Air Baku-Instalasi Air Sumber/Mata Air', 'item', 4, '5.1.02.03.04'],

  // 5.1.02.03.05 - Belanja Pemeliharaan Aset Tetap Lainnya
  ['5.1.02.03.05', '5.1.02.03.05', 'Belanja Pemeliharaan Aset Tetap Lainnya', 'subgroup', 3, '5.1.2'],
  ['5.1.02.03.05.0001', '5.1.02.03.05.0001', 'Belanja Pemeliharaan Bahan Perpustakaan-Bahan Perpustakaan Tercetak-Buku Umum', 'item', 4, '5.1.02.03.05'],
  ['5.1.02.03.05.0021', '5.1.02.03.05.0021', 'Belanja Pemeliharaan Bahan Perpustakaan-Musik-Musik Lainnya', 'item', 4, '5.1.02.03.05'],
  ['5.1.02.03.05.0028', '5.1.02.03.05.0028', 'Belanja Pemeliharaan Barang Bercorak Kesenian/Kebudayaan/Olahraga-Barang Bercorak Kesenian-Alat Musik', 'item', 4, '5.1.02.03.05'],
  ['5.1.02.03.05.0030', '5.1.02.03.05.0030', 'Belanja Pemeliharaan Barang Bercorak Kesenian/Kebudayaan/Olahraga-Barang Bercorak Kesenian-Alat Peraga Kesenian', 'item', 4, '5.1.02.03.05'],

  // 5.1.02.04.01 - Belanja Perjalanan Dinas
  ['5.1.02.04.01', '5.1.02.04.01', 'Belanja Perjalanan Dinas', 'subgroup', 3, '5.1.2'],
  ['5.1.02.04.01.0001', '5.1.02.04.01.0001', 'Belanja Perjalanan Dinas Biasa / Luar Daerah', 'item', 4, '5.1.02.04.01'],
  ['5.1.02.04.01.0003', '5.1.02.04.01.0003', 'Belanja Perjalanan Dinas Dalam Kota / Dalam Daerah', 'item', 4, '5.1.02.04.01'],
  ['5.1.02.04.01.0004', '5.1.02.04.01.0004', 'Belanja Perjalanan Dinas Paket Meeting Dalam Kota', 'item', 4, '5.1.02.04.01'],
  ['5.1.02.04.01.0005', '5.1.02.04.01.0005', 'Belanja Perjalanan Dinas Paket Meeting Luar Kota', 'item', 4, '5.1.02.04.01'],

  // 5.2 BELANJA MODAL
  ['5.2', '5.2', 'BELANJA MODAL', 'group', 1, '5'],

  // 5.2.02 Belanja Modal Peralatan dan Mesin
  ['5.2.02', '5.2.02', 'Belanja Modal Peralatan dan Mesin', 'group', 2, '5.2'],
  ['5.2.02.01.03', '5.2.02.01.03', 'Belanja Modal Peralatan dan Mesin - Pengadaan Alat-alat Bantu', 'subgroup', 3, '5.2.02'],
  ['5.2.02.01.03.0003', '5.2.02.01.03.0003', 'Belanja Modal Compressor', 'item', 4, '5.2.02.01.03'],
  ['5.2.02.01.03.0004', '5.2.02.01.03.0004', 'Belanja Modal Electric Generating Set', 'item', 4, '5.2.02.01.03'],
  ['5.2.02.01.03.0005', '5.2.02.01.03.0005', 'Belanja Modal Pompa', 'item', 4, '5.2.02.01.03'],

  ['5.2.02.03.03', '5.2.02.03.03', 'Belanja Modal Peralatan dan Mesin - Pengadaan Alat Timbangan/Biara', 'subgroup', 3, '5.2.02'],
  ['5.2.02.03.03.0010', '5.2.02.03.03.0010', 'Belanja Modal Alat Timbangan/Biara', 'item', 4, '5.2.02.03.03'],

  ['5.2.02.05.01', '5.2.02.05.01', 'Belanja Modal Peralatan dan Mesin - Pengadaan Mesin dan Alat Penyimpanan', 'subgroup', 3, '5.2.02'],
  ['5.2.02.05.01.0001', '5.2.02.05.01.0001', 'Belanja Modal Mesin Ketik', 'item', 4, '5.2.02.05.01'],
  ['5.2.02.05.01.0002', '5.2.02.05.01.0002', 'Belanja Modal Mesin Hitung/Mesin Jumlah', 'item', 4, '5.2.02.05.01'],
  ['5.2.02.05.01.0003', '5.2.02.05.01.0003', 'Belanja Modal Alat Reproduksi (Penggandaan)', 'item', 4, '5.2.02.05.01'],
  ['5.2.02.05.01.0004', '5.2.02.05.01.0004', 'Belanja Modal Alat Penyimpan Perlengkapan Kantor', 'item', 4, '5.2.02.05.01'],
  ['5.2.02.05.01.0005', '5.2.02.05.01.0005', 'Belanja Modal Alat Kantor Lainnya', 'item', 4, '5.2.02.05.01'],

  ['5.2.02.05.02', '5.2.02.05.02', 'Belanja Modal Peralatan dan Mesin - Pengadaan Alat Rumah Tangga', 'subgroup', 3, '5.2.02'],
  ['5.2.02.05.02.0001', '5.2.02.05.02.0001', 'Belanja Modal Mebel', 'item', 4, '5.2.02.05.02'],
  ['5.2.02.05.02.0002', '5.2.02.05.02.0002', 'Belanja Modal Alat Pengukur Waktu', 'item', 4, '5.2.02.05.02'],
  ['5.2.02.05.02.0003', '5.2.02.05.02.0003', 'Belanja Modal Alat Pembersih', 'item', 4, '5.2.02.05.02'],
  ['5.2.02.05.02.0004', '5.2.02.05.02.0004', 'Belanja Modal Alat Pendingin', 'item', 4, '5.2.02.05.02'],
  ['5.2.02.05.02.0005', '5.2.02.05.02.0005', 'Belanja Modal Alat Dapur', 'item', 4, '5.2.02.05.02'],
  ['5.2.02.05.02.0006', '5.2.02.05.02.0006', 'Belanja Modal Alat Rumah Tangga Lainnya (Home Use)', 'item', 4, '5.2.02.05.02'],
  ['5.2.02.05.02.0007', '5.2.02.05.02.0007', 'Belanja Modal Alat Pemadam Kebakaran', 'item', 4, '5.2.02.05.02'],

  ['5.2.02.06.01', '5.2.02.06.01', 'Belanja Modal Peralatan dan Mesin - Pengadaan Alat Studio', 'subgroup', 3, '5.2.02'],
  ['5.2.02.06.01.0001', '5.2.02.06.01.0001', 'Belanja Modal Peralatan Studio Audio', 'item', 4, '5.2.02.06.01'],
  ['5.2.02.06.01.0002', '5.2.02.06.01.0002', 'Belanja Modal Peralatan Studio Video dan Film', 'item', 4, '5.2.02.06.01'],
  ['5.2.02.06.01.0003', '5.2.02.06.01.0003', 'Belanja Modal Peralatan Studio Gambar', 'item', 4, '5.2.02.06.01'],
  ['5.2.02.06.01.0004', '5.2.02.06.01.0004', 'Belanja Modal Peralatan Cetak', 'item', 4, '5.2.02.06.01'],

  ['5.2.02.06.02', '5.2.02.06.02', 'Belanja Modal Peralatan dan Mesin - Pengadaan alat Komunikasi', 'subgroup', 3, '5.2.02'],
  ['5.2.02.06.02.0001', '5.2.02.06.02.0001', 'Belanja Modal Alat Komunikasi Telephone', 'item', 4, '5.2.02.06.02'],
  ['5.2.02.06.02.0002', '5.2.02.06.02.0002', 'Belanja Modal Alat Komunikasi Radio SSB', 'item', 4, '5.2.02.06.02'],
  ['5.2.02.06.02.0003', '5.2.02.06.02.0003', 'Belanja Modal Alat Komunikasi Radio HF/FM', 'item', 4, '5.2.02.06.02'],

  ['5.2.02.06.03', '5.2.02.06.03', 'Belanja Modal Peralatan dan Mesin - Pengadaan Antena Pemancar', 'subgroup', 3, '5.2.02'],
  ['5.2.02.06.03.0003', '5.2.02.06.03.0003', 'Belanja Modal Peralatan Pemancar VHF/FM', 'item', 4, '5.2.02.06.03'],
  ['5.2.02.06.03.0008', '5.2.02.06.03.0008', 'Belanja Modal Peralatan Antena VHF/FM', 'item', 4, '5.2.02.06.03'],
  ['5.2.02.06.03.0010', '5.2.02.06.03.0010', 'Belanja Modal Peralatan Antena SHF/Parabola', 'item', 4, '5.2.02.06.03'],
  ['5.2.02.06.03.0019', '5.2.02.06.03.0019', 'Belanja Modal Switcher Antena', 'item', 4, '5.2.02.06.03'],

  ['5.2.02.08.01', '5.2.02.08.01', 'Belanja Modal Peralatan dan Mesin - Pengadaan Alat Laboratorium', 'subgroup', 3, '5.2.02'],
  ['5.2.02.08.01.0006', '5.2.02.08.01.0006', 'Belanja Modal Alat Laboratorium Bahan Bangunan Konstruksi', 'item', 4, '5.2.02.08.01'],
  ['5.2.02.08.01.0011', '5.2.02.08.01.0011', 'Belanja Modal Alat Laboratorium Umum', 'item', 4, '5.2.02.08.01'],
  ['5.2.02.08.01.0012', '5.2.02.08.01.0012', 'Belanja Modal Alat Laboratorium Mikrobiologi', 'item', 4, '5.2.02.08.01'],
  ['5.2.02.08.01.0013', '5.2.02.08.01.0013', 'Belanja Modal Alat Laboratorium Kimia', 'item', 4, '5.2.02.08.01'],
  ['5.2.02.08.01.0020', '5.2.02.08.01.0020', 'Belanja Modal Alat Laboratorium Fisika', 'item', 4, '5.2.02.08.01'],
  ['5.2.02.08.01.0041', '5.2.02.08.01.0041', 'Belanja Modal Alat Laboratorium Pertanian', 'item', 4, '5.2.02.08.01'],
  ['5.2.02.08.01.0042', '5.2.02.08.01.0042', 'Belanja Modal Alat Laboratorium Elektronika dan Daya', 'item', 4, '5.2.02.08.01'],
  ['5.2.02.08.01.0048', '5.2.02.08.01.0048', 'Belanja Modal Alat Laboratorium Biologi', 'item', 4, '5.2.02.08.01'],

  ['5.2.02.08.03', '5.2.02.08.03', 'Belanja Modal Peralatan dan Mesin - Pengadaan Alat Praktik sekolah', 'subgroup', 3, '5.2.02'],
  ['5.2.02.08.03.0001', '5.2.02.08.03.0001', 'Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:Bahasa Indonesia', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0002', '5.2.02.08.03.0002', 'Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:Matematika', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0003', '5.2.02.08.03.0003', 'Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:IPA Dasar', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0004', '5.2.02.08.03.0004', 'Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:IPA Lanjutan', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0005', '5.2.02.08.03.0005', 'Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:IPA Menengah', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0006', '5.2.02.08.03.0006', 'Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:IPA Atas', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0007', '5.2.02.08.03.0007', 'Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:IPS', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0008', '5.2.02.08.03.0008', 'Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:Agama', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0009', '5.2.02.08.03.0009', 'Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:Keterampilan', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0010', '5.2.02.08.03.0010', 'Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:Kesenian', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0011', '5.2.02.08.03.0011', 'Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:Olahraga', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0012', '5.2.02.08.03.0012', 'Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:PKN', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0013', '5.2.02.08.03.0013', 'Belanja Modal Alat Peraga Luar Biasa (Tuna Netra, Terapi Fisik, Tuna Daksa, dan Tuna Rungu)', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0014', '5.2.02.08.03.0014', 'Belanja Modal Alat Peraga Kejuruan', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0015', '5.2.02.08.03.0015', 'Belanja Modal Alat Peraga PAUD/TK', 'item', 4, '5.2.02.08.03'],
  ['5.2.02.08.03.0016', '5.2.02.08.03.0016', 'Belanja Modal Alat Peraga Praktik Sekolah Lainnya', 'item', 4, '5.2.02.08.03'],

  ['5.2.02.10.01', '5.2.02.10.01', 'Belanja Modal Peralatan dan Mesin - Pengadaan Komputer/Laptop', 'subgroup', 3, '5.2.02'],
  ['5.2.02.10.01.0001', '5.2.02.10.01.0001', 'Belanja Modal Komputer Jaringan', 'item', 4, '5.2.02.10.01'],
  ['5.2.02.10.01.0002', '5.2.02.10.01.0002', 'Belanja Modal Personal Computer', 'item', 4, '5.2.02.10.01'],
  ['5.2.02.10.02.0001', '5.2.02.10.02.0001', 'Belanja Modal Peralatan Mainframe', 'item', 4, '5.2.02.10.01'],
  ['5.2.02.10.02.0002', '5.2.02.10.02.0002', 'Belanja Modal Peralatan Mini Computer', 'item', 4, '5.2.02.10.01'],
  ['5.2.02.10.02.0003', '5.2.02.10.02.0003', 'Belanja Modal Peralatan Personal Computer', 'item', 4, '5.2.02.10.01'],
  ['5.2.02.10.02.0004', '5.2.02.10.02.0004', 'Belanja Modal Peralatan Jaringan', 'item', 4, '5.2.02.10.01'],
  ['5.2.02.10.02.0005', '5.2.02.10.02.0005', 'Belanja Modal Peralatan Komputer Lainnya', 'item', 4, '5.2.02.10.01'],

  ['5.2.02.16.01', '5.2.02.16.01', 'Belanja Modal Peralatan dan Mesin - Pengadaan Alat Peraga', 'subgroup', 3, '5.2.02'],
  ['5.2.02.16.01.0001', '5.2.02.16.01.0001', 'Belanja Modal Alat Peraga Pelatihan', 'item', 4, '5.2.02.16.01'],
  ['5.2.02.16.01.0002', '5.2.02.16.01.0002', 'Belanja Modal Alat Peraga Percontohan', 'item', 4, '5.2.02.16.01'],

  ['5.2.02.18.01', '5.2.02.18.01', 'Belanja Modal Peralatan dan Mesin - Pengadaan Rambu-rambu', 'subgroup', 3, '5.2.02'],
  ['5.2.02.18.01.0001', '5.2.02.18.01.0001', 'Belanja Modal Rambu Bersuar', 'item', 4, '5.2.02.18.01'],
  ['5.2.02.18.01.0002', '5.2.02.18.01.0002', 'Belanja Modal Rambu Tidak Bersuar', 'item', 4, '5.2.02.18.01'],

  ['5.2.02.19.01', '5.2.02.19.01', 'Belanja Modal Peralatan dan Mesin - Pengadaan alat olahraga', 'subgroup', 3, '5.2.02'],
  ['5.2.02.19.01.0001', '5.2.02.19.01.0001', 'Belanja Modal Peralatan Olahraga Atletik', 'item', 4, '5.2.02.19.01'],
  ['5.2.02.19.01.0002', '5.2.02.19.01.0002', 'Belanja Modal Peralatan Permainan', 'item', 4, '5.2.02.19.01'],
  ['5.2.02.19.01.0003', '5.2.02.19.01.0003', 'Belanja Modal Peralatan Senam', 'item', 4, '5.2.02.19.01'],
  ['5.2.02.19.01.0004', '5.2.02.19.01.0004', 'Belanja Modal Peralatan Olahraga Air', 'item', 4, '5.2.02.19.01'],
  ['5.2.02.19.01.0005', '5.2.02.19.01.0005', 'Belanja Modal Peralatan Olahraga Udara', 'item', 4, '5.2.02.19.01'],

  // 5.2.04 Belanja Modal Jalan, Irigasi dan Jaringan
  ['5.2.04', '5.2.04', 'Belanja Modal Jalan, Irigasi dan Jaringan', 'group', 2, '5.2'],
  ['5.2.04.02.06', '5.2.04.02.06', 'Belanja Modal Jalan, Irigasi dan Jaringan - Pengadaan Bangunan Pelengkap Air Bersih/Air Baku', 'subgroup', 3, '5.2.04'],
  ['5.2.04.02.06.0005', '5.2.04.02.06.0005', 'Belanja Modal Bangunan Pelengkap Air Bersih/Air Baku', 'item', 4, '5.2.04.02.06'],
  ['5.2.04.03.01', '5.2.04.03.01', 'Belanja Modal Jalan, Irigasi dan Jaringan - Pengadaan Instalasi Air Bersih/Air Baku Lainnya', 'subgroup', 3, '5.2.04'],
  ['5.2.04.03.01.0005', '5.2.04.03.01.0005', 'Belanja Modal Instalasi Air Bersih/Air Baku Lainnya', 'item', 4, '5.2.04.03.01'],
  ['5.2.04.03.05', '5.2.04.03.05', 'Belanja Modal Jalan, Irigasi dan Jaringan - Pengadaan Instalasi Pembangkit Listrik Tenaga Diesel (PLTD)', 'subgroup', 3, '5.2.04'],
  ['5.2.04.03.05.0002', '5.2.04.03.05.0002', 'Belanja Modal Instalasi Pembangkit Listrik Tenaga Diesel (PLTD)', 'item', 4, '5.2.04.03.05'],
  ['5.2.04.04.02', '5.2.04.04.02', 'Belanja Modal Jalan, Irigasi dan Jaringan - Pengadaan Jaringan', 'subgroup', 3, '5.2.04'],
  ['5.2.04.04.02.0002', '5.2.04.04.02.0002', 'Belanja Modal Jaringan Distribusi', 'item', 4, '5.2.04.04.02'],
  ['5.2.04.04.02.0003', '5.2.04.04.02.0003', 'Belanja Modal Jaringan Listrik Lainnya', 'item', 4, '5.2.04.04.02'],
  ['5.2.04.04.03', '5.2.04.04.03', 'Belanja Modal Jalan, Irigasi dan Jaringan - Pengadaan Jaringan Telepon Lainnya', 'subgroup', 3, '5.2.04'],
  ['5.2.04.04.03.0005', '5.2.04.04.03.0005', 'Belanja Modal Jaringan Telepon Lainnya', 'item', 4, '5.2.04.04.03'],

  // 5.2.05 Belanja Modal Aset Tetap Lainnya
  ['5.2.05', '5.2.05', 'Belanja Modal Aset Tetap Lainnya', 'group', 2, '5.2'],
  ['5.2.05.01.01', '5.2.05.01.01', 'Belanja Modal Aset Tetap Lainnya - Pengadaan Buku', 'subgroup', 3, '5.2.05'],
  ['5.2.05.01.01.0001', '5.2.05.01.01.0001', 'Belanja Modal Buku Umum', 'item', 4, '5.2.05.01.01'],
  ['5.2.05.01.01.0002', '5.2.05.01.01.0002', 'Belanja Modal Buku Filsafat', 'item', 4, '5.2.05.01.01'],
  ['5.2.05.01.01.0003', '5.2.05.01.01.0003', 'Belanja Modal Buku Agama', 'item', 4, '5.2.05.01.01'],
  ['5.2.05.01.01.0004', '5.2.05.01.01.0004', 'Belanja Modal Buku Ilmu Sosial', 'item', 4, '5.2.05.01.01'],
  ['5.2.05.01.01.0005', '5.2.05.01.01.0005', 'Belanja Modal Buku Ilmu Bahasa', 'item', 4, '5.2.05.01.01'],
  ['5.2.05.01.01.0006', '5.2.05.01.01.0006', 'Belanja Modal Buku Matematika dan Pengetahuan Alam', 'item', 4, '5.2.05.01.01'],
  ['5.2.05.01.01.0007', '5.2.05.01.01.0007', 'Belanja Modal Buku Ilmu Pengetahuan Praktis', 'item', 4, '5.2.05.01.01'],
  ['5.2.05.01.01.0008', '5.2.05.01.01.0008', 'Belanja Modal Buku Arsitektur, Kesenian, dan Olahraga', 'item', 4, '5.2.05.01.01'],
  ['5.2.05.01.01.0009', '5.2.05.01.01.0009', 'Belanja Modal Buku Geografi, Biografi, dan Sejarah', 'item', 4, '5.2.05.01.01'],
  ['5.2.05.01.01.0010', '5.2.05.01.01.0010', 'Belanja Modal Serial', 'item', 4, '5.2.05.01.01'],

  ['5.2.05.01.02', '5.2.05.01.02', 'Belanja Modal Aset Tetap Lainnya - Pengadaan Bentuk Mikro (Microform)', 'subgroup', 3, '5.2.05'],
  ['5.2.05.01.02.0001', '5.2.05.01.02.0001', 'Belanja Modal Audio Visual', 'item', 4, '5.2.05.01.02'],
  ['5.2.05.01.02.0002', '5.2.05.01.02.0002', 'Belanja Modal Bentuk Mikro (Microform)', 'item', 4, '5.2.05.01.02'],

  ['5.2.05.01.03', '5.2.05.01.03', 'Belanja Modal Aset Tetap Lainnya - Pengadaan Lukisan / ukiran', 'subgroup', 3, '5.2.05'],
  ['5.2.05.01.03.0001', '5.2.05.01.03.0001', 'Belanja Modal Bahan Kartografi', 'item', 4, '5.2.05.01.03'],
  ['5.2.05.01.03.0002', '5.2.05.01.03.0002', 'Belanja Modal Naskah (Manuskrip)/Asli', 'item', 4, '5.2.05.01.03'],
  ['5.2.05.01.03.0003', '5.2.05.01.03.0003', 'Belanja Modal Lukisan dan Ukiran', 'item', 4, '5.2.05.01.03'],

  ['5.2.05.01.04', '5.2.05.01.04', 'Belanja Modal Aset Tetap Lainnya - Pengadaan Karya Musik', 'subgroup', 3, '5.2.05'],
  ['5.2.05.01.04.0001', '5.2.05.01.04.0001', 'Belanja Modal Karya Musik', 'item', 4, '5.2.05.01.04'],

  ['5.2.05.02.01', '5.2.05.02.01', 'Belanja Modal Aset Tetap Lainnya - Pengadaan Alat Kesenian', 'subgroup', 3, '5.2.05'],
  ['5.2.05.02.01.0001', '5.2.05.02.01.0001', 'Belanja Modal Alat Musik', 'item', 4, '5.2.05.02.01'],
  ['5.2.05.02.01.0002', '5.2.05.02.01.0002', 'Belanja Modal Lukisan', 'item', 4, '5.2.05.02.01'],
  ['5.2.05.02.01.0003', '5.2.05.02.01.0003', 'Belanja Modal Alat Peraga Kesenian', 'item', 4, '5.2.05.02.01'],

  ['5.2.05.02.02', '5.2.05.02.02', 'Belanja Modal Aset Tetap Lainnya - Pengadaan Kerajinan Tangan', 'subgroup', 3, '5.2.05'],
  ['5.2.05.02.02.0001', '5.2.05.02.02.0001', 'Belanja Modal Pahatan', 'item', 4, '5.2.05.02.02'],
  ['5.2.05.02.02.0002', '5.2.05.02.02.0002', 'Belanja Modal Maket, Miniatur, Replika, Foto Dokumen, dan Benda Bersejarah', 'item', 4, '5.2.05.02.02'],
  ['5.2.05.02.02.0003', '5.2.05.02.02.0003', 'Belanja Modal Barang Kerajinan', 'item', 4, '5.2.05.02.02'],

  ['5.2.05.08.01', '5.2.05.08.01', 'Belanja Modal Aset Tetap Lainnya - Pengadaan Software', 'subgroup', 3, '5.2.05'],
  ['5.2.05.08.01.0005', '5.2.05.08.01.0005', 'Belanja Modal Software', 'item', 4, '5.2.05.08.01'],

  // SUMMARY ROWS
  ['SURPLUS_DEFISIT', '', 'SURPLUS / DEFISIT', 'summary', 0],
  ['SISA_PEMBIAYAAN', '', 'SISA LEBIH/KURANG PEMBIAYAAN TAHUN BERKENAAN', 'summary', 0],
];

export const ACCOUNT_ROWS: AccountRow[] = RAW_ACCOUNTS.map(([key, code, name, type, level, parentKey]) => ({
  key,
  code,
  name,
  type,
  level,
  parentKey,
}));

export const ITEM_KEYS = ACCOUNT_ROWS.filter((r) => r.type === 'item').map((r) => r.key);

export interface ComputedTotals {
  rowValues: Record<string, number>;
  dakNonFisik: number;
  totalPenerimaan: number;
  barjas: number;
  modalPeralatanMesin: number;
  modalJalanIrigasi: number;
  modalAsetLainnya: number;
  totalBelanja: number;
  surplusDefisit: number;
}

export function computeAccountTotals(rawItems: Record<string, number> | undefined | null): ComputedTotals {
  const rowValues: Record<string, number> = {};
  const input = rawItems || {};

  // Initialize leaf items
  for (const row of ACCOUNT_ROWS) {
    if (row.type === 'item') {
      const val = Number(input[row.key] ?? 0);
      rowValues[row.key] = Number.isFinite(val) ? val : 0;
    } else {
      rowValues[row.key] = 0;
    }
  }

  // Bottom-up roll-up (reverse order works cleanly since parents precede children)
  for (let i = ACCOUNT_ROWS.length - 1; i >= 0; i--) {
    const row = ACCOUNT_ROWS[i];
    if (row.parentKey && rowValues[row.parentKey] !== undefined) {
      rowValues[row.parentKey] += rowValues[row.key] || 0;
    }
  }

  const totalPenerimaan = rowValues['4'] || 0;
  const totalBelanja = rowValues['5'] || 0;
  const surplusDefisit = totalPenerimaan - totalBelanja;

  rowValues['SURPLUS_DEFISIT'] = surplusDefisit;
  rowValues['SISA_PEMBIAYAAN'] = surplusDefisit;

  return {
    rowValues,
    dakNonFisik: rowValues['4.1.4.19.01'] || 0,
    totalPenerimaan,
    barjas: rowValues['5.1.2'] || 0,
    modalPeralatanMesin: rowValues['5.2.02'] || 0,
    modalJalanIrigasi: rowValues['5.2.04'] || 0,
    modalAsetLainnya: rowValues['5.2.05'] || 0,
    totalBelanja,
    surplusDefisit,
  };
}

export function mergeItemMaps(maps: Array<Record<string, number> | undefined | null>): Record<string, number> {
  const merged: Record<string, number> = {};
  for (const m of maps) {
    if (!m) continue;
    for (const key of ITEM_KEYS) {
      const v = Number(m[key] ?? 0);
      if (Number.isFinite(v) && v !== 0) {
        merged[key] = (merged[key] || 0) + v;
      }
    }
  }
  return merged;
}

export function formatRupiah(amount: number): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatCurrencyIDR(amount: number): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return 'Rp ' + new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export interface MasterSchoolSeed {
  id: string;
  orderNo: number;
  name: string;
  level: SchoolLevel;
  status: SchoolStatus;
  category: SchoolCategory;
  username: string;
  defaultPassword: string;
}

const SD_NEGERI_NAMES: string[] = [
  'SD NEGERI 2 PULAU TIGA',
  'SD NEGERI 3 PULAU TIGA',
  'SD NEGERI HARUM SARI',
  'SD NEGERI ALUR TANI',
  'SD NEGERI KALOY',
  'SD NEGERI BANDAR KHALIFAH',
  'SD NEGERI ALUE PUNTI KALOY',
  'SD NEGERI BANDAR BARU',
  'SD NEGERI 1 PULAU TIGA',
  'SD NEGERI RONGOH',
  'SD NEGERI WONO SARI',
  'SD NEGERI BENGKELANG',
  'SD NEGERI BANGUN SARI',
  'SD NEGERI ALUR JAMBU',
  'SD NEGERI SUNTING',
  'SD NEGERI BABO',
  'SD NEGERI JAMBO RAMBONG',
  'SD NEGERI BATU BEDULANG',
  'SD NEGERI BLANG KANDIS',
  'SD NEGERI PENGIDAM',
  'SD NEGERI PERUPUK',
  'SD NEGERI RANTAU BINTANG',
  'SD NEGERI ARAS SEMBILAN',
  'SD NEGERI BLOK 5',
  'SD NEGERI ALUR TANI 2',
  'SD NEGERI 2 SUNGAI LIPUT',
  'SD NEGERI SUNGAI LIPUT',
  'SD NEGERI KAMPUNG JAWA',
  'SD NEGERI BUKIT RATA',
  'SD NEGERI 1 ALUR SELEBU',
  'SD NEGERI AIR MANCUR',
  'SD NEGERI KARANG JADI',
  'SD NEGERI SIDODADI',
  'SD NEGERI GERENGGAM',
  'SD NEGERI ALUR MENTAWAK',
  'SD NEGERI TANJUNG MANCANG',
  'SD NEGERI TANJUNG GENTENG',
  'SD NEGERI 2 ALUR SELEBU',
  'SD NEGERI SUKA MAKMUR',
  'SD NEGERI 1 SUNGAI LIPUT',
  'SD NEGERI SUKA MAKMUR II',
  'SD NEGERI TENGGULUN',
  'SD NEGERI SIMPANG KIRI',
  'SD NEGERI KAMPUNG SELAMAT',
  'SD NEGERI RIMBA SAWANG',
  'SD NEGERI ADIL MAKMUR',
  'SD NEGERI SUMBER REJO',
  'SD NEGERI TUALANG NIAT',
  'SD NEGERI PINTU KUARI',
  'SD NEGERI RENGAS',
  'SD NEGERI 2 ALUR MENTAWAK',
  'SD NEGERI GUNUNG PANDAN',
  'SD NEGERI 1 KUALASIMPANG',
  'SD NEGERI 2 KUALASIMPANG',
  'SD NEGERI 4 KUALASIMPANG',
  'SD NEGERI 6 KUALASIMPANG',
  'SD NEGERI 7 KUALASIMPANG',
  'SD NEGERI 1 BUKIT TEMPURUNG',
  'SD NEGERI 1 SRIWIJAYA',
  'SD NEGERI KOTA LINTANG',
  'SD NEGERI PERDAMAIAN',
  'SD NEGERI TANJUNG RAMBUT',
  'SD NEGERI 1 RANTAU',
  'SD NEGERI SUKA MULIA',
  'SD NEGERI PAYA BEDI',
  'SD NEGERI KAMPUNG DURIAN',
  'SD NEGERI 1 RANTAU PAUH',
  'SD NEGERI ALUR MANIS',
  'SD NEGERI BUKIT BATU TIGA',
  'SD NEGERI INGIN JAYA',
  'SD NEGERI JAMUR LABU',
  'SD NEGERI SUKA RAKYAT',
  'SD NEGERI 2 RANTAU PAUH',
  'SD NEGERI JAMUR JELATANG',
  'SD NEGERI SUKA JADI',
  'SD NEGERI BENUA RAJA',
  'SD NEGERI MEDANG ARA',
  'SD NEGERI RANTAU PANJANG',
  'SD NEGERI 1 KARANG BARU',
  'SD NEGERI KAMPUNG DALAM',
  'SD NEGERI PAHLAWAN',
  'SD NEGERI ALUE LHOK',
  'SD NEGERI PAYA KULBI',
  'SD NEGERI AIR TENANG',
  'SD NEGERI ALUR SALI',
  'SD NEGERI 2 KARANG BUNDAR',
  'SD NEGERI ALUR BEMBAN',
  'SD NEGERI TANJUNG SEUMANTOH',
  'SD NEGERI BRATA',
  'SD NEGERI ALUR BAUNG',
  'SD NEGERI PAYA META',
  'SD NEGERI TUPAH',
  'SD NEGERI KESEHATAN',
  'SD NEGERI ALUE PUNTI',
  'SD NEGERI 1 KARANG BUNDAR',
  'SD NEGERI 1 PERCONTOHAN',
  'SD NEGERI 2 PERCONTOHAN',
  'SD NEGERI ALUR SELALAS',
  'SD NEGERI PANTAI TINJAU',
  'SD NEGERI SULUM',
  'SD NEGERI SEKUMUR',
  'SD NEGERI TANJUNG GELUMPANG',
  'SD NEGERI PANTAI PERLAK',
  'SD NEGERI PEMATANG DURIAN',
  'SD NEGERI BALING KARANG',
  'SD NEGERI 2 TUALANG CUT',
  'SD NEGERI RAJA TUHA',
  'SD NEGERI GELANGGANG MERAK',
  'SD NEGERI MEUNASAH PAYA',
  'SD NEGERI SAPTA MARGA',
  'SD NEGERI LHOK MEDANG ARA',
  'SD NEGERI ALUE SENTANG',
  'SD NEGERI LUNG MANYO',
  'SD NEGERI SIMPANG TIGA',
  'SD NEGERI BUKIT PANJANG II',
  'SD NEGERI PANDAN SARI',
  'SD NEGERI SEUNEUBOK CANTEK',
  'SD NEGERI 1 TUALANG CUT',
  'SD NEGERI MATANG ARA JAWA',
  'SD NEGERI PAYA RAHAT',
  'SD NEGERI KAMPUNG BESAR',
  'SD NEGERI ALUR NUNANG',
  'SD NEGERI PAYA RAJA',
  'SD NEGERI SUKA JADI (B)',
  'SD NEGERI MATANG SEPING',
  'SD NEGERI SUKA MULIA PAYA RAJA',
  'SD NEGERI DESA RAJA',
  'SD NEGERI LUBUK BATIL',
  'SD NEGERI MARLEMPANG',
  'SD NEGERI MATANG TEPAH',
  'SD NEGERI UPAH',
  'SD NEGERI TUGU UPAH',
  'SD NEGERI RANTAU PAKAM',
  'SD NEGERI SUNGAI IYU',
  'SD NEGERI BANDAR KHALIFAH (B)',
  'SD NEGERI TENGKU TINGGI',
  'SD NEGERI KAMPUNG MESJID',
  'SD NEGERI KUALA PENAGA',
  'SD NEGERI CINTA RAJA',
  'SD NEGERI TANJUNG MULIA',
  'SD NEGERI TANJUNG BINJAI',
  'SD NEGERI TANAH MERAH',
  'SD NEGERI TANGSI LAMA',
  'SD NEGERI SIDODADI (B)',
  'SD NEGERI TUALANG',
  'SD NEGERI MUKA SUNGAI KURUK',
  'SD NEGERI MABAR',
  'SD NEGERI SUNGAI KURUK II',
  'SD NEGERI GELUNG',
  'SD NEGERI PAYA UDANG',
  'SD NEGERI 1 SUKA RAMAI',
  'SD NEGERI LUBUK DAMAR',
  'SD NEGERI PUSUNG KAPAL',
  'SD NEGERI SUNGAI KURUK III',
  'SD NEGERI 2 SUKA RAMAI',
  'SD NEGERI PAYA RAMBE',
  'SD NEGERI SERUWAY',
  'SD NEGERI SUKARAMAI II',
];

const SD_SWASTA_NAMES: string[] = [
  'SD SWASTA AL-WASHLIYAH SEUMADAM',
  'SD SWASTA SEKUNDUR',
  'SD SWASTA ALWASHLIYAH RANTAU',
  'SD SWASTA DHARMA PATRA',
  'SD ISLAM TERPADU DARUL MUKHLISIN',
  'SD IT AINUL MARDHIAH',
  'SD ISLAM TERPADU HANIFUL FIKRI',
  'SD SWASTA SELELEH',
  'SD SWASTA ISLAM TERPADU IBNU HASAN',
  'SD SWASTA UNGGUL MUHAMMADIYAH RANTAU',
  'SD SWASTA BUKIT PANJANG 1',
  'SD SWASTA LEMBAH JAYA',
  'SD INTERNASIONAL THAFIZH QURAN',
];

const SMP_NEGERI_NAMES: string[] = [
  'SMP NEGERI 1 KUALASIMPANG',
  'SMP NEGERI 2 KUALASIMPANG',
  'SMP NEGERI 4 RANTAU',
  'SMP NEGERI 5 RANTAU',
  'SMP NEGERI 1 KEJURUAN MUDA',
  'SMP NEGERI 2 KEJURUAN MUDA',
  'SMP NEGERI 3 KEJURUAN MUDA',
  'SMP NEGERI 4 KEJURUAN MUDA',
  'SMP NEGERI 5 KEJURUAN MUDA',
  'SMP NEGERI 6 KEJURUAN MUDA',
  'SMP NEGERI 7 KEJURUAN MUDA',
  'SMP NEGERI 8 KEJURUAN MUDA',
  'SMP NEGERI 10 KEJURUAN MUDA',
  'SMPN 3 TENGGULUN',
  'SMPN 4 TENGGULUN',
  'SMP NEGERI 1 BENDAHARA',
  'SMP NEGERI 2 BENDAHARA',
  'SMP NEGERI 3 BENDAHARA',
  'SMP NEGERI 4 BENDAHARA',
  'SMP NEGERI 5 BENDAHARA',
  'SMP NEGERI 6 BENDAHARA',
  'SMP NEGERI 1 SERUWAY',
  'SMP NEGERI 2 SERUWAY',
  'SMP NEGERI 3 SERUWAY',
  'SMP NEGERI 4 SERUWAY',
  'SMP NEGERI 5 SERUWAY',
  'SMP NEGERI 1 KARANG BARU',
  'SMP NEGERI 2 KARANG BARU',
  'SMP NEGERI 3 KARANG BARU',
  'SMP NEGERI 4 KARANG BARU',
  'SMP NEGERI 5 KARANG BARU',
  'SMP NEGERI 6 KARANG BARU',
  'SMP NEGERI 7 KARANG BARU',
  'SMP NEGERI 8 KARANG BARU',
  'SMP NEGERI 9 KARANG BARU',
  'SMP NEGERI 1 MANYAK PAYED',
  'SMP NEGERI 2 MANYAK PAYED',
  'SMP NEGERI 3 MANYAK PAYED',
  'SMP NEGERI 4 MANYAK PAYED',
  'SMP NEGERI 5 MANYAK PAYED',
  'SMP NEGERI 1 TAMIANG HULU',
  'SMP NEGERI 2 TAMIANG HULU',
  'SMP NEGERI 3 TAMIANG HULU',
  'SMP NEGERI 4 TAMIANG HULU',
  'SMP NEGERI 5 TAMIANG HULU',
  'SMP NEGERI 6 TAMIANG HULU',
  'SMP NEGERI 7 TAMIANG HULU',
  'SMP NEGERI 8 TAMIANG HULU',
];

const SMP_SWASTA_NAMES: string[] = [
  'SMPS MUHAMMADIYAH KSP',
  'SMPS AL-HIDAYAH',
  'SMPS DARUL MUKHLISHIN',
  'SMPS AW SEUMADAM',
  'SMPS DHARMA BAKTI',
  'SMPS HARUM SARI',
  'SMPS ISLAM KUALASIMPANG',
  'SMP TAHFIDZ MISBAHUR RASYAD AL-AZIZIYAH',
  'SMPS SUKA MAKMUR',
  'SMPS DHARMA PATRA',
  'SMPS IT BINAUL UMMAH',
  'SMPS IT SYUHADA',
  'SMP INTERNATIONAL TAHFIDZ QURAN',
  'SMP SWASTA DARUL FALAH',
];

function buildSeeds(
  names: string[],
  level: SchoolLevel,
  status: SchoolStatus,
  category: SchoolCategory,
  prefix: string,
): MasterSchoolSeed[] {
  return names.map((name, idx) => {
    const num = idx + 1;
    const padded = String(num).padStart(3, '0');
    return {
      id: `${prefix}-${padded}`,
      orderNo: num,
      name,
      level,
      status,
      category,
      username: `${prefix}${padded}`,
      defaultPassword: `bosp${prefix}${padded}`,
    };
  });
}

export const MASTER_SCHOOLS: MasterSchoolSeed[] = [
  ...buildSeeds(SD_NEGERI_NAMES, 'SD', 'NEGERI', 'SD_NEGERI', 'sdn'),
  ...buildSeeds(SD_SWASTA_NAMES, 'SD', 'SWASTA', 'SD_SWASTA', 'sds'),
  ...buildSeeds(SMP_NEGERI_NAMES, 'SMP', 'NEGERI', 'SMP_NEGERI', 'smpn'),
  ...buildSeeds(SMP_SWASTA_NAMES, 'SMP', 'SWASTA', 'SMP_SWASTA', 'smps'),
];

export const CATEGORY_LABELS: Record<SchoolCategory, string> = {
  SD_NEGERI: 'SD Negeri',
  SD_SWASTA: 'SD Swasta',
  SMP_NEGERI: 'SMP Negeri',
  SMP_SWASTA: 'SMP Swasta',
};
