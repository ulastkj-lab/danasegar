import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { KoperasiData, SavingType, LoanStatus } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDots(value: string | number): string {
  const number = typeof value === 'number' ? value : parseInt(value.toString().replace(/\D/g, ''), 10);
  if (isNaN(number) || number === 0) return '';
  return new Intl.NumberFormat('id-ID').format(number);
}

export function parseDots(value: string): number {
  return parseInt(value.replace(/\D/g, ''), 10) || 0;
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString));
}

export function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

const STORAGE_KEY = 'koperasi_dana_segar_data';

export const dummyData: KoperasiData = {
  members: [
    { id: '1', memberNumber: 'M001', name: 'Budi Santoso', address: 'Jl. Merdeka No. 10', phone: '081234567890', joinDate: '2024-01-12' },
    { id: '2', memberNumber: 'M002', name: 'Siti Aminah', address: 'Jl. Mawar No. 5', phone: '081234567891', joinDate: '2024-01-15' },
    { id: '3', memberNumber: 'M003', name: 'Andi Wijaya', address: 'Jl. Anggrek No. 12', phone: '081234567892', joinDate: '2024-01-18' },
    { id: '4', memberNumber: 'M004', name: 'Dewi Lestari', address: 'Jl. Melati No. 8', phone: '081234567893', joinDate: '2024-01-20' },
    { id: '5', memberNumber: 'M005', name: 'Eko Prasetyo', address: 'Jl. Dahlia No. 3', phone: '081234567894', joinDate: '2024-01-22' },
  ],
  savings: [],
  loans: [],
  installments: [],
  cashTransactions: [],
  users: [
    { id: 'u1', username: 'admin', password: 'password123', name: 'Admin Koperasi', role: 'admin' },
    { id: 'u2', username: 'anggota', password: 'password123', name: 'Anggota Koperasi', role: 'anggota' }
  ]
};

export async function fetchKoperasiData(): Promise<KoperasiData> {
  try {
    const response = await fetch('/api/data');
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Failed to fetch data from API, falling back to localStorage', error);
  }
  
  // Fallback to localStorage
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse localStorage data', e);
    }
  }
  return dummyData;
}

export async function persistKoperasiData(data: KoperasiData) {
  // Always save to localStorage as extra backup
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  
  try {
    await fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch (error) {
    console.error('Failed to persist data to API', error);
  }
}

export function loadData(): KoperasiData {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      // Ensure all required fields exist by merging with dummyData structure
      return {
        members: parsed.members || [],
        savings: parsed.savings || [],
        loans: parsed.loans || [],
        installments: parsed.installments || [],
        cashTransactions: parsed.cashTransactions || [],
        users: parsed.users || dummyData.users, // Fallback to dummy admin if no users
      };
    } catch (e) {
      console.error('Failed to parse saved data', e);
    }
  }
  return dummyData;
}

export function saveData(data: KoperasiData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function exportToExcel(htmlContent: string, fileName: string) {
  const meta = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <!--[if gte mso 9]>
    <xml>
      <x:ExcelWorkbook>
        <x:ExcelWorksheets>
          <x:ExcelWorksheet>
            <x:Name>Laporan</x:Name>
            <x:WorksheetOptions>
              <x:DisplayGridlines/>
            </x:WorksheetOptions>
          </x:ExcelWorksheet>
        </x:ExcelWorksheets>
      </x:ExcelWorkbook>
    </xml>
    <![endif]-->
    <style>
      table { border-collapse: collapse; min-width: 600px; font-family: Arial, sans-serif; }
      th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; font-size: 12px; }
      th { background-color: #f1f5f9; font-weight: bold; border-bottom: 2px solid #94a3b8; }
      .num { mso-number-format:"\\#\\,\\#\\#0"; text-align: right; }
      .text-center { text-align: center; }
      .text-right { text-align: right; }
      .title { font-size: 16px; font-weight: bold; text-align: center; margin-bottom: 4px; }
      .subtitle { font-size: 11px; color: #64748b; text-align: center; margin-bottom: 20px; font-weight: bold; }
    </style>
  </head>
  <body>
    ${htmlContent}
  </body>
  </html>`;

  const blob = new Blob(['\\ufeff' + meta], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${fileName}.xls`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
