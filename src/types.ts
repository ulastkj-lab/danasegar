export enum SavingType {
  POKOK = 'Simpanan Pokok',
  WAJIB = 'Simpanan Wajib',
  SUKARELA = 'Simpanan Sukarela',
}

export enum LoanStatus {
  LANCAR = 'Lancar',
  MACET = 'Macet',
  LUNAS = 'Lunas',
}

export interface Member {
  id: string;
  memberNumber: string;
  name: string;
  address: string;
  phone: string;
  joinDate: string;
}

export interface Saving {
  id: string;
  memberId: string;
  type: SavingType;
  amount: number;
  date: string;
  time: string;
  keterangan?: string;
}

export interface Loan {
  id: string;
  memberId: string;
  principal: number;
  provisionAmount: number;
  tenor: number; // in months
  interestRate: number; // flat per month (percentage)
  date: string;
  time: string;
  status: LoanStatus;
  keterangan?: string;
}

export interface Installment {
  id: string;
  loanId: string;
  amount: number;
  principalPaid: number;
  interestPaid: number;
  installmentNumber: number;
  date: string;
  time: string;
  keterangan?: string;
}

export interface KoperasiData {
  members: Member[];
  savings: Saving[];
  loans: Loan[];
  installments: Installment[];
  cashTransactions: CashTransaction[];
  users: User[];
}

export enum CashTransactionType {
  IN = 'Masuk',
  OUT = 'Keluar',
}

export enum CashCategory {
  // Masuk
  PENDAPATAN_BUNGA_PINJAMAN = 'Pendapatan Bunga Pinjaman',
  PENDAPATAN_JASA_ADMINISTRASI = 'Pendapatan Jasa Administrasi',
  PENDAPATAN_HASIL_USAHA_WARUNG = 'Pendapatan Hasil Usaha Warung',
  PENDAPATAN_LAIN_LAIN = 'Pendapatan Lain-lain',
  
  // Keluar
  GAJI_PENGURUS = 'Gaji Pengurus',
  GAJI_KARYAWAN = 'Gaji Karyawan',
  BIAYA_OPERASIONAL_KANTOR = 'Biaya Operasional Kantor',
  BIAYA_ATK = 'Biaya ATK',
  BIAYA_PROMOSI = 'Biaya Promosi',
  BIAYA_LAIN_LAIN = 'Biaya Lain-lain',
}

export interface CashTransaction {
  id: string;
  type: CashTransactionType;
  category: CashCategory;
  amount: number;
  description: string;
  date: string;
  time: string;
}

export type UserRole = 'admin' | 'anggota';

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  role: UserRole;
}
