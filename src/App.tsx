/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Wallet, 
  HandCoins, 
  FileText, 
  Search, 
  Plus, 
  Moon, 
  Sun, 
  Trash2, 
  Edit, 
  ArrowUpRight, 
  ArrowDownRight, 
  Download, 
  RefreshCcw,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Calendar,
  TrendingUp,
  TrendingDown,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  LogOut,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  Bell,
  Printer,
  FileStack,
  Briefcase,
  Building2,
  Landmark,
  Calculator,
  AlertTriangle,
  FileSpreadsheet,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { cn, formatRupiah, formatDots, formatDate, formatTime, loadData, saveData, fetchKoperasiData, persistKoperasiData, exportToExcel } from './utils';
import { KoperasiData, Member, Saving, Loan, Installment, SavingType, LoanStatus, User, UserRole, CashTransaction, CashTransactionType, CashCategory } from './types';

// --- Components ---

const Badge = ({ children, variant = 'default' }: { children: React.ReactNode, variant?: 'default' | 'success' | 'danger' | 'warning' }) => {
  const variants = {
    default: 'bg-slate-100 text-slate-600',
    success: 'bg-green-100 text-green-700',
    danger: 'bg-red-100 text-red-700',
    warning: 'bg-amber-100 text-amber-700',
  };
  return (
    <span className={cn('px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider', variants[variant])}>
      {children}
    </span>
  );
};

const SortHeader = ({ 
  label, 
  sortKey, 
  currentSortKey, 
  direction, 
  onSort, 
  className,
  align = 'left'
}: { 
  label: string, 
  sortKey: string, 
  currentSortKey: string, 
  direction: 'asc' | 'desc', 
  onSort: (key: any) => void,
  className?: string,
  align?: 'left' | 'right' | 'center'
}) => {
  const isActive = sortKey === currentSortKey;
  
  return (
    <th 
      className={cn(
        "py-4 px-2 cursor-pointer hover:bg-slate-50 transition-colors group select-none", 
        align === 'right' && "text-right",
        align === 'center' && "text-center",
        className
      )}
      onClick={() => onSort(sortKey)}
    >
      <div className={cn("flex items-center gap-1", align === 'right' && "justify-end", align === 'center' && "justify-center")}>
        <span className={cn(
          "text-[10px] font-bold uppercase tracking-widest",
          isActive ? "text-primary" : "text-slate-400 group-hover:text-slate-600"
        )}>
          {label}
        </span>
        <div className="flex flex-col">
          {isActive ? (
            direction === 'asc' ? <ChevronUp size={12} className="text-primary" /> : <ChevronDown size={12} className="text-primary" />
          ) : (
            <ChevronsUpDown size={12} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
          )}
        </div>
      </div>
    </th>
  );
};

const Card = ({ children, className, title, action }: { children: React.ReactNode, className?: string, title?: string, action?: React.ReactNode }) => (
  <div className={cn('bg-white border border-slate-200 rounded-xl overflow-hidden card-shadow', className)}>
    {title && (
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <h3 className="font-bold text-slate-800 text-sm">{title}</h3>
        {action}
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
  </div>
);

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean, onClose: () => void, title: string, children: React.ReactNode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-slate-800">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <Plus className="w-5 h-5 rotate-45 text-slate-400" />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </motion.div>
    </div>
  );
};

const CurrencyInput = ({ 
  value, 
  onChange, 
  placeholder, 
  className, 
  error,
  label,
  disabled = false
}: { 
  value: number, 
  onChange: (val: number) => void, 
  placeholder?: string, 
  className?: string,
  error?: string,
  label?: string,
  disabled?: boolean
}) => {
  const [displayValue, setDisplayValue] = useState(formatDots(value));

  useEffect(() => {
    setDisplayValue(formatDots(value));
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\D/g, '');
    const numValue = parseInt(rawValue, 10) || 0;
    setDisplayValue(formatDots(numValue));
    onChange(numValue);
  };

  return (
    <div className="space-y-1">
      {label && <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-widest">{label}</label>}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">Rp</span>
        <input 
          type="text"
          inputMode="numeric"
          value={displayValue}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            "w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all",
            disabled && "opacity-50 cursor-not-allowed bg-slate-100 italic",
            className,
            error && "border-red-500 ring-red-100"
          )}
        />
      </div>
      {error && <p className="text-red-500 text-[10px] font-bold ml-1">{error}</p>}
    </div>
  );
};

const ReceiptModal = ({ 
  isOpen, 
  onClose, 
  data, 
  type, 
  memberName,
  onBackToMenu,
  onLogout
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  data: any, 
  type: 'saving' | 'loan' | 'installment' | 'member_recap' | 'cash_transaction', 
  memberName: string,
  onBackToMenu?: () => void,
  onLogout?: () => void
}) => {
  if (!isOpen || !data) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center p-4 bg-black/60 backdrop-blur-md overflow-y-auto md:items-center">
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        id="print-receipt"
        className={cn(
          "bg-white rounded-3xl overflow-hidden shadow-2xl relative my-auto",
          type === 'member_recap' ? "w-full max-w-2xl" : "w-full max-w-sm"
        )}
      >
        {/* Receipt Header Decoration */}
        <div className="h-2 bg-primary w-full no-print" />
        
        {/* Close Button UI */}
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition-all no-print z-10"
          title="Keluar"
        >
          <X size={18} />
        </button>
        
        <div className="p-8 space-y-6">
          <div className="text-center space-y-1">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-2 no-print">
              {type === 'member_recap' ? <FileText size={24} /> : <CheckCircle2 size={24} />}
            </div>
            <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight leading-tight">Koperasi Konsumen Dana Segar SMKN 10 Garut</h3>
            <p className="text-[11px] text-primary font-bold uppercase tracking-widest">SMKN 10 Garut</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
              {type === 'member_recap' ? 'Rekapitulasi Keanggotaan' : 'Bukti Transaksi Resmi'}
            </p>
          </div>

          <div className="border-y border-dashed border-slate-200 py-4 space-y-3">
             <div className="flex justify-between text-[11px] font-medium text-slate-500">
               <span>{type === 'member_recap' ? 'ID Anggota:' : 'ID Transaksi:'}</span>
               <span className="font-bold text-slate-800">
                 #{type === 'member_recap' ? data.memberNumber : (Array.isArray(data) ? data[0].id : data.id).toString().slice(-8)}
               </span>
             </div>
             <div className="flex justify-between text-[11px] font-medium text-slate-500">
               <span>Tanggal Cetak:</span>
               <span className="font-bold text-slate-800">{formatDate(new Date().toISOString())} {formatTime(new Date().toISOString())}</span>
             </div>
             <div className="flex justify-between text-[11px] font-medium text-slate-500">
               <span>{type === 'cash_transaction' ? 'Kategori:' : 'Nama Anggota:'}</span>
               <span className="font-bold text-slate-800">{type === 'cash_transaction' ? data.category : memberName}</span>
             </div>
          </div>

          {type === 'member_recap' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl text-center">
                  <p className="text-[9px] text-slate-400 font-bold uppercase mb-1">Simpanan Pokok</p>
                  <p className="text-sm font-black text-slate-800">{formatRupiah(data.pokok)}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl text-center">
                  <p className="text-[9px] text-slate-400 font-bold uppercase mb-1">Simpanan Wajib</p>
                  <p className="text-sm font-black text-slate-800">{formatRupiah(data.wajib)}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl text-center">
                  <p className="text-[9px] text-slate-400 font-bold uppercase mb-1">Simpanan Sukarela</p>
                  <p className="text-sm font-black text-slate-800">{formatRupiah(data.sukarela)}</p>
                </div>
              </div>
              
              <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10 flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-primary font-bold uppercase tracking-widest">Total Dana Disimpan</p>
                  <p className="text-2xl font-black text-primary">{formatRupiah(data.totalSavings)}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Sisa Pinjaman</p>
                  <p className={cn("text-xl font-black", data.loanBalance > 0 ? "text-red-500" : "text-slate-300")}>
                    {formatRupiah(data.loanBalance)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
               <div className="text-center">
                 <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">
                   {type === 'saving' ? 'Total Setoran' : type === 'loan' ? 'Plafond Pinjaman' : (type === 'installment' ? 'Total Angsuran' : (data.type === 'IN' ? 'Pendapatan' : 'Beban'))}
                 </p>
                 <p className="text-3xl font-black text-slate-900 tracking-tighter">
                   {formatRupiah(
                     type === 'saving' 
                      ? (Array.isArray(data) ? data.reduce((acc: number, curr: any) => acc + curr.amount, 0) : data.amount)
                      : type === 'loan' 
                        ? data.principal 
                        : data.amount
                    )}
                 </p>
                 {type === 'cash_transaction' && (
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                      [ {data.category} ]
                    </p>
                 )}
                 <p className="text-[10px] text-slate-400 font-bold mt-1">
                   {formatDate(Array.isArray(data) ? data[0].date : data.date)} &bull; {Array.isArray(data) ? data[0].time : data.time}
                 </p>
               </div>

               <div className="bg-slate-50 rounded-2xl p-4 space-y-2">
                  {type === 'saving' && (
                    <>
                      {Array.isArray(data) ? (
                        <div className="space-y-2">
                          <p className="text-[9px] text-slate-400 font-bold uppercase border-b border-slate-200 pb-1 mb-2">Rincian Simpanan</p>
                          {data.map((item: any) => (
                            <div key={item.id} className="flex justify-between text-xs">
                              <span className="text-slate-500">{item.type}:</span>
                              <span className="font-bold text-slate-800">{formatRupiah(item.amount)}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Jenis:</span>
                          <span className="font-bold text-slate-800">{data.type}</span>
                        </div>
                      )}
                    </>
                  )}
                  {type === 'loan' && (
                    <>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Tenor:</span>
                        <span className="font-bold text-slate-800">{data.tenor} Bulan</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Bunga:</span>
                        <span className="font-bold text-slate-800">{data.interestRate}% / Bln (Flat)</span>
                      </div>
                      <div className="flex justify-between text-xs pt-1 border-t border-slate-100">
                        <span className="text-slate-500">Provisi (1%):</span>
                        <span className="font-bold text-red-500">- {formatRupiah(data.provisionAmount)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Terima Bersih:</span>
                        <span className="font-black text-slate-800">{formatRupiah(data.principal - data.provisionAmount)}</span>
                      </div>
                    </>
                  )}
                  {type === 'installment' && (
                    <>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Angsuran Ke:</span>
                        <span className="font-bold text-slate-800">{data.installmentNumber}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Alokasi Pokok:</span>
                        <span className="font-bold text-slate-800">{formatRupiah(data.principalPaid)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Alokasi Jasa:</span>
                        <span className="font-bold text-slate-800">{formatRupiah(data.interestPaid)}</span>
                      </div>
                    </>
                  )}
                  {(() => {
                    const sampleItem = Array.isArray(data) ? data[0] : data;
                    if (sampleItem && sampleItem.keterangan) {
                      return (
                        <div className="flex justify-between text-xs pt-2 border-t border-slate-100">
                          <span className="text-slate-500">Keterangan:</span>
                          <span className="font-semibold text-slate-700 max-w-[170px] text-right break-words">{sampleItem.keterangan}</span>
                        </div>
                      );
                    }
                    return null;
                  })()}
               </div>
            </div>
          )}

          <div className="pt-4 text-center space-y-8">
            <div className="inline-block px-4 py-1.5 border-2 border-primary/30 rounded-lg transform -rotate-6">
               <p className="text-[10px] font-black text-primary uppercase">Valid & Verified</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-8 mt-8">
              <div className="flex flex-col items-center gap-1">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Ketua Koperasi</p>
                <div className="h-16 flex items-center justify-center italic font-serif text-slate-300 pointer-events-none select-none text-[10px] text-center">
                  ( Tanda Tangan )
                </div>
                <p className="text-xs font-black text-slate-800 text-center leading-tight">Fahmi Taufiq Zain</p>
              </div>

              <div className="flex flex-col items-center gap-1">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Bendahara Koperasi</p>
                <div className="h-16 flex items-center justify-center italic font-serif text-slate-300 pointer-events-none select-none text-[10px] text-center">
                  ( Tanda Tangan )
                </div>
                <p className="text-xs font-black text-slate-800 text-center leading-tight">Anggi Angraini</p>
              </div>
            </div>

            <p className="text-[9px] text-slate-400 max-w-[200px] mx-auto italic">
              Laporan ini sah dikeluarkan oleh sistem Koperasi Konsumen Dana Segar SMKN 10 Garut dan diakui sebagai alat bukti yang valid.
            </p>
          </div>

          <div className="space-y-3 no-print">
            <button 
              onClick={handlePrint}
              className="w-full py-4 bg-primary text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg shadow-green-200 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Printer size={20} />
              CETAK / SIMPAN PDF
            </button>
          </div>
        </div>
        
        {/* Footer Teeth Decoration */}
        <div className="flex justify-between px-2 pb-2 no-print">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="w-2 h-2 bg-slate-50 rounded-full" />
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'members' | 'savings' | 'loans' | 'installments' | 'cash_in' | 'cash_out' | 'reports' | 'users'>('dashboard');
  const [data, setData] = useState<KoperasiData>(loadData());
  const [isLoading, setIsLoading] = useState(true);

  // Load initial data from API
  useEffect(() => {
    async function init() {
      const serverData = await fetchKoperasiData();
      setData(serverData);
      setIsLoading(false);
    }
    init();
  }, []);

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<{ id: number, message: string, type: 'success' | 'error' }[]>([]);
  const [receipt, setReceipt] = useState<{ data: any, type: 'saving' | 'loan' | 'installment' | 'cash_transaction', memberName: string } | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('koperasi_current_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && !parsed.role) {
        parsed.role = parsed.username === 'anggota' ? 'anggota' : 'admin';
      }
      return parsed;
    }
    return null;
  });

  // Sync with API and Local Storage
  useEffect(() => {
    if (!isLoading) {
      persistKoperasiData(data);
    }
  }, [data, isLoading]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('koperasi_current_user', JSON.stringify(currentUser));
      if (currentUser.role === 'anggota') {
        setActiveTab('reports');
      }
    } else {
      localStorage.removeItem('koperasi_current_user');
    }
  }, [currentUser]);

  const addNotification = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };

  // --- Calculations ---
  const stats = useMemo(() => {
    const savings = data.savings || [];
    const loans = data.loans || [];
    const installments = data.installments || [];
    const members = data.members || [];
    const cashTransactions = data.cashTransactions || [];

    const totalSavings = savings.reduce((acc, curr) => acc + curr.amount, 0);
    const totalLoans = loans.reduce((acc, curr) => acc + curr.principal, 0);
    const totalProvision = loans.reduce((acc, curr) => acc + (curr.provisionAmount || 0), 0);
    const totalRepaidPrincipal = installments.reduce((acc, curr) => acc + curr.principalPaid, 0);
    const totalInterest = installments.reduce((acc, curr) => acc + curr.interestPaid, 0);
    const currentLoansBeredar = totalLoans - totalRepaidPrincipal;
    
    const totalCashIn = cashTransactions
      .filter(t => t.type === CashTransactionType.IN)
      .reduce((acc, curr) => acc + curr.amount, 0);
    
    const totalCashOut = cashTransactions
      .filter(t => t.type === CashTransactionType.OUT)
      .reduce((acc, curr) => acc + curr.amount, 0);

    const totalKas = totalSavings - currentLoansBeredar + totalInterest + totalProvision + totalCashIn - totalCashOut;

    return {
      kas: totalKas,
      savings: totalSavings,
      loans: currentLoansBeredar,
      members: members.length,
      provision: totalProvision,
      shu: (totalInterest + totalProvision + totalCashIn) - totalCashOut,
    };
  }, [data]);

  const filteredMembers = useMemo(() => {
    const members = data.members || [];
    return members.filter(m => 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      m.memberNumber.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [data.members, searchQuery]);

  // --- Actions ---
  const handleReset = () => {
    if (confirm('Apakah Anda yakin ingin mereset semua data transaksi? Data anggota akan tetap disimpan.')) {
      const resetData: KoperasiData = {
        ...data,
        savings: [],
        loans: [],
        installments: [],
      };
      setData(resetData);
      persistKoperasiData(resetData);
      addNotification('Data transaksi berhasil dikosongkan');
    }
  };

  const handleExportCSV = (type: 'savings' | 'loans' | 'installments') => {
    let items: any[] = [];
    if (type === 'savings') items = data.savings;
    if (type === 'loans') items = data.loans;
    if (type === 'installments') items = data.installments;

    if (items.length === 0) {
      addNotification('Tidak ada data untuk diekspor', 'error');
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    const headers = Object.keys(items[0]).join(",");
    csvContent += headers + "\r\n";
    
    items.forEach(item => {
      const row = Object.values(item).join(",");
      csvContent += row + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `laporan_${type}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addNotification(`Berhasil mengekspor ${type}`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('dashboard');
    addNotification('Berhasil logout');
  };

  const [deleteConfirm, setDeleteConfirm] = useState<{ type: string, id: string, message: string, items?: any[] } | null>(null);

  const handleDeleteData = () => {
    if (!deleteConfirm) return;
    
    if (deleteConfirm.type === 'member') {
      setData((prev: KoperasiData) => ({
        ...prev, 
        members: (prev.members || []).filter(m => m.id !== deleteConfirm.id),
        savings: (prev.savings || []).filter(s => s.memberId !== deleteConfirm.id),
        loans: (prev.loans || []).filter(l => l.memberId !== deleteConfirm.id),
        installments: (prev.installments || []).filter(i => {
          const loan = (prev.loans || []).find(l => l.id === i.loanId);
          return loan?.memberId !== deleteConfirm.id;
        })
      }));
      addNotification('Anggota dan data terkait dihapus', 'error');
    } else if (deleteConfirm.type === 'saving') {
      setData((prev: KoperasiData) => ({
        ...prev,
        savings: (prev.savings || []).filter(s => s.id !== deleteConfirm.id)
      }));
      addNotification('Simpanan dihapus', 'error');
    } else if (deleteConfirm.type === 'saving_group' && deleteConfirm.items) {
      const itemIds = deleteConfirm.items.map(item => item.id);
      setData((prev: KoperasiData) => ({
        ...prev,
        savings: (prev.savings || []).filter(s => !itemIds.includes(s.id))
      }));
      addNotification('Beberapa data simpanan dihapus', 'error');
    } else if (deleteConfirm.type === 'loan') {
      setData((prev: KoperasiData) => ({
        ...prev,
        loans: (prev.loans || []).filter(l => l.id !== deleteConfirm.id),
        installments: (prev.installments || []).filter(i => i.loanId !== deleteConfirm.id)
      }));
      addNotification('Pinjaman dihapus', 'error');
    } else if (deleteConfirm.type === 'installment') {
      setData((prev: KoperasiData) => {
        const newInstallments = (prev.installments || []).filter(i => i.id !== deleteConfirm.id);
        const instBeingDeleted = (prev.installments || []).find(i => i.id === deleteConfirm.id);
        const loanId = instBeingDeleted?.loanId;
        
        let newLoans = prev.loans || [];
        if (loanId) {
          const loan = (prev.loans || []).find(l => l.id === loanId);
          if (loan) {
            const totalPrincipalPaid = newInstallments
              .filter(i => i.loanId === loan.id)
              .reduce((acc, curr) => acc + curr.principalPaid, 0);
            
            if (totalPrincipalPaid < loan.principal - 100) {
              newLoans = (prev.loans || []).map(l => l.id === loan.id ? { ...l, status: LoanStatus.LANCAR } : l);
            }
          }
        }
        return { ...prev, installments: newInstallments, loans: newLoans };
      });
      addNotification('Angsuran dihapus', 'error');
    } else if (deleteConfirm.type === 'cash_transaction') {
      setData((prev: KoperasiData) => ({
        ...prev,
        cashTransactions: (prev.cashTransactions || []).filter(t => t.id !== deleteConfirm.id)
      }));
      addNotification('Transaksi kas dihapus', 'error');
    }
    
    setDeleteConfirm(null);
  };

  if (!currentUser) {
    return <LoginView onLogin={setCurrentUser} users={data.users} />;
  }

  return (
    <div className={cn("flex h-screen w-full bg-slate-50 transition-colors duration-300", isDarkMode && "dark")}>
      <Modal 
        isOpen={!!deleteConfirm} 
        onClose={() => setDeleteConfirm(null)} 
        title="Konfirmasi Hapus"
      >
        <div className="space-y-6">
          <div className="p-4 bg-red-50 rounded-2xl flex items-start gap-3">
             <AlertCircle className="text-red-500 shrink-0 mt-1" size={20} />
             <div>
               <p className="text-sm font-bold text-red-900">Apakah Anda yakin?</p>
               <p className="text-xs text-red-700/80 mt-1">{deleteConfirm?.message}</p>
             </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-xl font-bold">Batal</button>
            <button onClick={handleDeleteData} className="flex-1 py-4 bg-red-500 text-white rounded-xl font-bold shadow-lg shadow-red-200 hover:bg-red-600 transition-colors">Hapus</button>
          </div>
        </div>
      </Modal>
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col z-20 no-print">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-200">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-primary tracking-tight text-lg">Dana Segar</h1>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest leading-none">Koperasi Konsumen SMKN 10 Garut</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {currentUser?.role === 'anggota' ? (
            <SidebarLink icon={<FileText size={20} />} label="Laporan" active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} />
          ) : (
            <>
              <SidebarLink icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
              <SidebarLink icon={<Users size={20} />} label="Anggota" active={activeTab === 'members'} onClick={() => setActiveTab('members')} />
              <SidebarLink icon={<Wallet size={20} />} label="Simpanan" active={activeTab === 'savings'} onClick={() => setActiveTab('savings')} />
              <SidebarLink icon={<HandCoins size={20} />} label="Pinjaman" active={activeTab === 'loans'} onClick={() => setActiveTab('loans')} />
              <SidebarLink icon={<FileStack size={20} />} label="Angsuran" active={activeTab === 'installments'} onClick={() => setActiveTab('installments')} />
              <SidebarLink icon={<ArrowDownRight size={20} className="text-green-500" />} label="Pendapatan" active={activeTab === 'cash_in'} onClick={() => setActiveTab('cash_in')} />
              <SidebarLink icon={<ArrowUpRight size={20} className="text-red-500" />} label="Beban" active={activeTab === 'cash_out'} onClick={() => setActiveTab('cash_out')} />
              <SidebarLink icon={<FileText size={20} />} label="Laporan" active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} />
              <SidebarLink icon={<UserIcon size={20} />} label="Kelola Akun" active={activeTab === 'users'} onClick={() => setActiveTab('users')} />
            </>
          )}
        </nav>

        {currentUser?.role !== 'anggota' && (
          <div className="p-4 border-t border-slate-100">
            <button 
              onClick={handleReset}
              className="flex items-center gap-3 w-full p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200 font-medium text-sm"
            >
              <RefreshCcw className="w-5 h-5" />
              <span>Reset Transaksi</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-10 no-print">
          {currentUser?.role !== 'anggota' ? (
            <div className="flex-1 max-w-xl relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Cari anggota atau transaksi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
              />
            </div>
          ) : (
            <div className="flex-1">
              <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Akses Portal Anggota</span>
            </div>
          )}

          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2.5 hover:bg-slate-100 rounded-xl transition-all text-slate-500"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            
            <div className="h-8 w-[1px] bg-slate-200" />

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-800">{currentUser.name}</p>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">
                  {currentUser.role === 'anggota' ? 'Anggota' : 'Administrator'}
                </p>
              </div>
              <button 
                onClick={handleLogout}
                className="w-10 h-10 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all flex items-center justify-center p-0"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 bg-[#f8fafc]">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
              {currentUser?.role === 'anggota' ? (
                <ReportsView data={data} setData={setData} stats={stats} addNotification={addNotification} onExport={handleExportCSV} onShowReceipt={(data, mn, type) => setReceipt({ data, type: type as any, memberName: mn })} />
              ) : (
                <>
                  {activeTab === 'dashboard' && <DashboardView stats={stats} data={data} />}
                  {activeTab === 'members' && <MembersView data={data} setData={setData} filteredMembers={filteredMembers} addNotification={addNotification} setDeleteConfirm={setDeleteConfirm} />}
                  {activeTab === 'savings' && <SavingsView data={data} setData={setData} addNotification={addNotification} onShowReceipt={(data, mn) => setReceipt({ data, type: 'saving', memberName: mn })} setDeleteConfirm={setDeleteConfirm} />}
                  {activeTab === 'loans' && <LoansView data={data} setData={setData} addNotification={addNotification} onShowReceipt={(data, mn, type) => setReceipt({ data, type: type as any, memberName: mn })} setDeleteConfirm={setDeleteConfirm} />}
                  {activeTab === 'installments' && <InstallmentsView data={data} setData={setData} addNotification={addNotification} onShowReceipt={(data, mn) => setReceipt({ data, type: 'installment', memberName: mn })} setDeleteConfirm={setDeleteConfirm} />}
                  {activeTab === 'cash_in' && <CashTransactionsView type={CashTransactionType.IN} data={data} setData={setData} addNotification={addNotification} setDeleteConfirm={setDeleteConfirm} onShowReceipt={(data, mn) => setReceipt({ data, type: 'cash_transaction', memberName: mn })} />}
                  {activeTab === 'cash_out' && <CashTransactionsView type={CashTransactionType.OUT} data={data} setData={setData} addNotification={addNotification} setDeleteConfirm={setDeleteConfirm} onShowReceipt={(data, mn) => setReceipt({ data, type: 'cash_transaction', memberName: mn })} />}
                  {activeTab === 'reports' && <ReportsView data={data} setData={setData} stats={stats} addNotification={addNotification} onExport={handleExportCSV} onShowReceipt={(data, mn, type) => setReceipt({ data, type: type as any, memberName: mn })} />}
                  {activeTab === 'users' && <UsersView data={data} setData={setData} addNotification={addNotification} currentUser={currentUser} />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <ReceiptModal 
        isOpen={!!receipt} 
        onClose={() => setReceipt(null)} 
        onBackToMenu={() => setActiveTab('dashboard')}
        onLogout={handleLogout}
        data={receipt?.data} 
        type={receipt?.type || 'saving'} 
        memberName={receipt?.memberName || ''} 
      />

      {/* Notifications */}
      <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-3">
        {notifications.map(n => (
          <motion.div 
            key={n.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={cn(
              "flex items-center gap-3 px-6 py-4 rounded-2xl text-white shadow-lg",
              n.type === 'success' ? "bg-green-600" : "bg-red-600"
            )}
          >
            {n.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-semibold text-sm">{n.message}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// --- Cash Transactions View ---

function CashTransactionsView({ type, data, setData, addNotification, setDeleteConfirm, onShowReceipt }: { type: CashTransactionType, data: KoperasiData, setData: (d: any) => void, addNotification: any, setDeleteConfirm: any, onShowReceipt: (data: any, mn: string) => void }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<CashTransaction | null>(null);
  const [formData, setFormData] = useState({
    category: '' as CashCategory,
    amount: 0,
    description: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });

  const typeLabel = type === CashTransactionType.IN ? 'Pendapatan' : 'Beban';

  const categories = type === CashTransactionType.IN 
    ? [CashCategory.PENDAPATAN_HASIL_USAHA_WARUNG, CashCategory.PENDAPATAN_LAIN_LAIN]
    : [CashCategory.GAJI_PENGURUS, CashCategory.GAJI_KARYAWAN, CashCategory.BIAYA_OPERASIONAL_KANTOR, CashCategory.BIAYA_ATK, CashCategory.BIAYA_PROMOSI, CashCategory.BIAYA_LAIN_LAIN];

  const sortedTransactions = useMemo(() => {
    const list = (data.cashTransactions || []).filter(t => t.type === type);
    
    return list.sort((a, b) => {
      let aVal = (a as any)[sortConfig.key];
      let bVal = (b as any)[sortConfig.key];
      
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();

      if (sortConfig.direction === 'asc') {
        if (aVal === bVal) return b.time.localeCompare(a.time);
        return aVal > bVal ? 1 : -1;
      } else {
        if (aVal === bVal) return a.time.localeCompare(b.time);
        return aVal < bVal ? 1 : -1;
      }
    });
  }, [data.cashTransactions, type, sortConfig]);

  const handleSort = (key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.date) newErrors.date = 'Tanggal wajib diisi';
    if (!formData.category) newErrors.category = 'Kategori wajib dipilih';
    if (formData.amount <= 0) newErrors.amount = 'Nominal harus lebih dari 0';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    if (editingTransaction) {
      const newTransactions = data.cashTransactions.map(t => 
        t.id === editingTransaction.id 
          ? { ...t, ...formData, time } 
          : t
      );
      setData({ ...data, cashTransactions: newTransactions });
      addNotification(`Berhasil memperbarui ${typeLabel.toLowerCase()}`);
    } else {
      const newTransaction: CashTransaction = {
        id: `ct-${Date.now()}`,
        type,
        ...formData,
        time,
      };
      setData({ ...data, cashTransactions: [...(data.cashTransactions || []), newTransaction] });
      addNotification(`Berhasil menambah ${typeLabel.toLowerCase()}`);
    }

    setIsModalOpen(false);
    setEditingTransaction(null);
    setFormData({ 
      category: '' as CashCategory, 
      amount: 0, 
      description: '', 
      date: new Date().toISOString().split('T')[0] 
    });
    setErrors({});
  };

  const handleEdit = (t: CashTransaction) => {
    setEditingTransaction(t);
    setFormData({
      category: t.category,
      amount: t.amount,
      description: t.description || '',
      date: t.date,
    });
    setIsModalOpen(true);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight lowercase">{typeLabel}</h2>
          <p className="text-slate-400 font-medium lowercase">kelola data {typeLabel.toLowerCase()} koperasi</p>
        </div>
        <button 
          onClick={() => {
            setEditingTransaction(null);
            setFormData({ 
              category: '' as CashCategory, 
              amount: 0, 
              description: '', 
              date: new Date().toISOString().split('T')[0] 
            });
            setIsModalOpen(true);
          }}
          className="px-6 py-3 bg-primary text-white rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-green-100 hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          <Plus size={20} />
          <span>Tambah {typeLabel}</span>
        </button>
      </div>

      <Card title={`Daftar ${typeLabel}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 italic">
                <SortHeader label="Tanggal" sortKey="date" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="Kategori" sortKey="category" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="Keterangan" sortKey="description" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="Nominal" sortKey="amount" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} align="right" />
                <th className="py-4 text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sortedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 italic">
                    Belum ada data transaksi {type.toLowerCase()}
                  </td>
                </tr>
              ) : sortedTransactions.map((t) => (
                <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors text-xs font-medium">
                  <td className="py-4 text-slate-400">
                    <p className="font-bold text-slate-600">{formatDate(t.date)}</p>
                    <p className="text-[10px] opacity-60 uppercase">{t.time}</p>
                  </td>
                  <td className="py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-lg text-[10px] font-black uppercase text-white",
                      type === CashTransactionType.IN ? "bg-green-500" : "bg-red-500"
                    )}>
                      {t.category}
                    </span>
                  </td>
                  <td className="py-4 text-slate-500 max-w-xs truncate">{t.description || '-'}</td>
                  <td className={cn(
                    "py-4 text-right font-black",
                    type === CashTransactionType.IN ? "text-green-600" : "text-red-500"
                  )}>
                    {formatRupiah(t.amount)}
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => onShowReceipt(t, t.category)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all" title="Cetak Kuitansi">
                        <Printer size={16} />
                      </button>
                      <button onClick={() => handleEdit(t)} className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 rounded-lg transition-all">
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => setDeleteConfirm({ type: 'cash_transaction', id: t.id, message: `Hapus transaksi ${t.category} senilai ${formatRupiah(t.amount)}?` })} 
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingTransaction ? `Edit ${typeLabel}` : `Tambah ${typeLabel}`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Tanggal Transaksi</label>
            <input 
              type="date" 
              value={formData.date}
              onChange={(e) => { setFormData({ ...formData, date: e.target.value }); if (errors.date) setErrors({...errors, date: ''}); }}
              className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/10 transition-all font-bold text-sm text-slate-700", errors.date && "border-red-500 ring-red-100")}
            />
            {errors.date && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.date}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Kategori</label>
            <select 
              value={formData.category}
              onChange={(e) => { setFormData({ ...formData, category: e.target.value as CashCategory }); if (errors.category) setErrors({...errors, category: ''}); }}
              className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/10 transition-all font-bold text-sm text-slate-700", errors.category && "border-red-500 ring-red-100")}
            >
              <option value="">Pilih Kategori</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.category && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.category}</p>}
          </div>

          <CurrencyInput 
            label="Nominal (Rp)"
            value={formData.amount} 
            onChange={(val) => { setFormData({...formData, amount: val}); if (errors.amount) setErrors({...errors, amount: ''}); }} 
            error={errors.amount}
            placeholder="0"
          />

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Keterangan</label>
            <textarea 
              placeholder="Tambahkan catatan jika perlu..." 
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/10 transition-all font-bold text-sm text-slate-700 h-24 resize-none"
            />
          </div>

          <button 
            type="submit" 
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all mt-4"
          >
            {editingTransaction ? 'Simpan Perubahan' : `Simpan ${type}`}
          </button>
        </form>
      </Modal>
    </motion.div>
  );
}

// --- Login View ---

function LoginView({ onLogin, users = [] }: { onLogin: (u: User) => void, users?: User[] }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = (users || []).find(u => u.username === username && u.password === password);
    if (user) {
      onLogin(user);
    } else {
      setError('Username atau password salah');
      setTimeout(() => setError(''), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 card-shadow"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-green-200">
            <LayoutDashboard size={32} />
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Koperasi Konsumen SMKN 10 Garut</h1>
          <p className="text-slate-400 text-sm font-medium">Silakan masuk untuk mengelola koperasi.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              required
              type="text" 
              placeholder="Username" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium text-sm"
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              required
              type={showPassword ? "text" : "password"} 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
              title={showPassword ? "Sembunyikan Password" : "Tampilkan Password"}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 text-red-500 text-xs font-bold"
              >
                <AlertCircle size={14} /> {error}
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            type="submit"
            className="w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-green-200 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            Masuk Sekarang
          </button>
        </form>



        <div className="mt-6 text-center">
          <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">Powered by AI Studio</p>
        </div>
      </motion.div>
    </div>
  );
}

// --- Users Management View ---

function UsersView({ 
  data, 
  setData, 
  addNotification,
  currentUser 
}: { 
  data: KoperasiData; 
  setData: (d: KoperasiData) => void; 
  addNotification: any;
  currentUser: User | null;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    role: 'anggota' as UserRole
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      password: user.password,
      name: user.name,
      role: user.role
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = (userId: string) => {
    if (userId === currentUser?.id) {
      addNotification('Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif!', 'error');
      return;
    }
    
    if (confirm('Apakah Anda yakin ingin menghapus user ini?')) {
      const updatedUsers = (data.users || []).filter(u => u.id !== userId);
      setData({
        ...data,
        users: updatedUsers
      });
      addNotification('User berhasil dihapus', 'success');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!formData.username.trim()) newErrors.username = 'Username wajib diisi';
    if (!formData.password.trim()) newErrors.password = 'Password wajib diisi';
    if (!formData.name.trim()) newErrors.name = 'Nama lengkap wajib diisi';

    // Verify username uniqueness
    const usernameExists = (data.users || []).some(
      u => u.username.toLowerCase() === formData.username.toLowerCase() && (!editingUser || u.id !== editingUser.id)
    );
    if (usernameExists) {
      newErrors.username = 'Username sudah terdaftar';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    let updatedUsers = [...(data.users || [])];

    if (editingUser) {
      updatedUsers = updatedUsers.map(u => 
        u.id === editingUser.id 
          ? { ...u, username: formData.username, password: formData.password, name: formData.name, role: formData.role }
          : u
      );
      addNotification('Akun berhasil diperbarui', 'success');
    } else {
      const newUser: User = {
        id: 'u_' + Date.now(),
        username: formData.username,
        password: formData.password,
        name: formData.name,
        role: formData.role
      };
      updatedUsers.push(newUser);
      addNotification('Akun baru berhasil ditambahkan', 'success');
    }

    setData({
      ...data,
      users: updatedUsers
    });
    setIsModalOpen(false);
    setEditingUser(null);
    setFormData({ username: '', password: '', name: '', role: 'anggota' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Kelola Akun Pengguna</h1>
          <p className="text-slate-500 text-sm font-medium">Tambah, edit, dan hapus hak akses pengguna Koperasi.</p>
        </div>
        <button 
          onClick={() => { 
            setEditingUser(null); 
            setFormData({ username: '', password: '', name: '', role: 'anggota' }); 
            setErrors({}); 
            setIsModalOpen(true); 
          }} 
          className="bg-primary hover:bg-opacity-95 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-lg shadow-green-200 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus size={18} /> Tambah Akun Baru
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden card-shadow">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-100">
                <th className="p-5 font-black text-[11px] text-slate-400 uppercase tracking-widest">Nama Lengkap</th>
                <th className="p-5 font-black text-[11px] text-slate-400 uppercase tracking-widest">Username</th>
                <th className="p-5 font-black text-[11px] text-slate-400 uppercase tracking-widest">Password</th>
                <th className="p-5 font-black text-[11px] text-slate-400 uppercase tracking-widest">Hak Akses / Peran</th>
                <th className="p-5 font-black text-[11px] text-slate-400 uppercase tracking-widest text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data.users || []).map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-5">
                    <p className="font-bold text-slate-800 text-sm">{user.name}</p>
                    {user.id === currentUser?.id && (
                      <span className="inline-block mt-1 bg-blue-50 text-blue-600 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Sedang Aktif (Anda)
                      </span>
                    )}
                  </td>
                  <td className="p-5">
                    <span className="font-mono text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                      {user.username}
                    </span>
                  </td>
                  <td className="p-5">
                    <span className="font-mono text-xs text-slate-400 select-all border border-dashed border-slate-200 px-2 py-1 rounded-md bg-slate-50">
                      {user.password}
                    </span>
                  </td>
                  <td className="p-5">
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                      user.role === 'admin' 
                        ? "bg-red-50 text-red-600 border border-red-100" 
                        : "bg-green-50 text-green-600 border border-green-100"
                    )}>
                      <span className={cn("w-1.5 h-1.5 rounded-full", user.role === 'admin' ? "bg-red-500" : "bg-green-500")} />
                      {user.role === 'admin' ? 'Administrator' : 'Anggota'}
                    </span>
                  </td>
                  <td className="p-5 text-right space-x-1">
                    <button 
                      onClick={() => handleEdit(user)} 
                      className="p-2 text-slate-400 hover:text-primary hover:bg-primary-light rounded-lg transition-all"
                      title="Edit Akun"
                    >
                      <Edit size={16} />
                    </button>
                    <button 
                      onClick={() => handleDelete(user.id)} 
                      className={cn(
                        "p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all",
                        user.id === currentUser?.id && "opacity-20 cursor-not-allowed"
                      )}
                      disabled={user.id === currentUser?.id}
                      title={user.id === currentUser?.id ? "Tidak dapat menghapus akun sendiri" : "Hapus Akun"}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingUser(null); }} title={editingUser ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna Baru'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Nama Lengkap</label>
            <input 
              type="text" 
              placeholder="Masukkan nama lengkap" 
              value={formData.name}
              onChange={(e) => { setFormData({ ...formData, name: e.target.value }); if (errors.name) setErrors({...errors, name: ''}); }}
              className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/10 transition-all font-bold text-sm text-slate-700", errors.name && "border-red-500 ring-red-100")}
            />
            {errors.name && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Username (Untuk Login)</label>
            <input 
              type="text" 
              placeholder="Masukkan username login" 
              value={formData.username}
              onChange={(e) => { setFormData({ ...formData, username: e.target.value }); if (errors.username) setErrors({...errors, username: ''}); }}
              className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/10 transition-all font-bold text-sm text-slate-700", errors.username && "border-red-500 ring-red-100")}
            />
            {errors.username && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.username}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Password</label>
            <input 
              type="text" 
              placeholder="Masukkan password" 
              value={formData.password}
              onChange={(e) => { setFormData({ ...formData, password: e.target.value }); if (errors.password) setErrors({...errors, password: ''}); }}
              className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/10 transition-all font-bold text-sm text-slate-700 font-mono", errors.password && "border-red-500 ring-red-100")}
            />
            {errors.password && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.password}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Peran / Hak Akses</label>
            <select 
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/10 transition-all font-bold text-sm text-slate-700"
            >
              <option value="anggota">Anggota (Hanya bisa melihat Laporan)</option>
              <option value="admin">Administrator (Akses Penuh)</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button 
              type="button" 
              onClick={() => { setIsModalOpen(false); setEditingUser(null); }}
              className="px-5 py-3 border border-slate-200 rounded-xl font-bold text-sm text-slate-400 hover:bg-slate-50 transition-all"
            >
              Batal
            </button>
            <button 
              type="submit" 
              className="px-5 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-md shadow-green-100 hover:bg-opacity-95 transition-all"
            >
              {editingUser ? 'Perbarui Akun' : 'Tambah Akun'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// --- Sidebar Components ---

function SidebarLink({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 w-full p-4 rounded-xl transition-all duration-200 font-medium group",
        active 
          ? "bg-primary-light text-primary" 
          : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
      )}
    >
      <span className={cn("transition-transform duration-200", !active && "group-hover:scale-110")}>
        {icon}
      </span>
      <span className="text-sm">{label}</span>
      {active && (
        <motion.div 
          layoutId="activeTab"
          className="ml-auto w-1.5 h-1.5 bg-primary rounded-full"
        />
      )}
    </button>
  );
}

// --- Dashboard View ---

function DashboardView({ stats, data }: { stats: any, data: KoperasiData }) {
  const reminders = useMemo(() => {
    const today = new Date();
    const next7Days = new Date();
    next7Days.setDate(today.getDate() + 7);

    const loans = data.loans || [];
    const installments = data.installments || [];
    const members = data.members || [];

    return loans.filter(loan => {
      if (loan.status === LoanStatus.LUNAS) return false;
      
      const installmentsCount = installments.filter(i => i.loanId === loan.id).length;
      if (installmentsCount >= loan.tenor) return false;

      const loanDate = new Date(loan.date);
      // Find the next due date
      const nextDue = new Date(loanDate);
      nextDue.setMonth(loanDate.getMonth() + installmentsCount + 1);

      return nextDue <= next7Days;
    }).map(loan => {
      const installmentsCount = installments.filter(i => i.loanId === loan.id).length;
      const loanDate = new Date(loan.date);
      const nextDue = new Date(loanDate);
      nextDue.setMonth(loanDate.getMonth() + installmentsCount + 1);
      
      return {
        ...loan,
        member: members.find(m => m.id === loan.memberId),
        dueDate: nextDue
      };
    });
  }, [data]);

  const chartData = [
    { month: 'Jan', simpanan: 4000000, pinjaman: 2400000 },
    { month: 'Feb', simpanan: 3000000, pinjaman: 1390000 },
    { month: 'Mar', simpanan: 2000000, pinjaman: 9800000 },
    { month: 'Apr', simpanan: 2780000, pinjaman: 3900000 },
    { month: 'Mei', simpanan: 1890000, pinjaman: 4800000 },
    { month: 'Jun', simpanan: 2390000, pinjaman: 3800000 },
  ];

  const pieData = [
    { name: 'Lancar', value: (data.loans || []).filter(l => l.status === LoanStatus.LANCAR).length },
    { name: 'Macet', value: (data.loans || []).filter(l => l.status === LoanStatus.MACET).length },
    { name: 'Lunas', value: (data.loans || []).filter(l => l.status === LoanStatus.LUNAS).length },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
        <StatCard label="Total Kas" value={formatRupiah(stats.kas)} icon={<TrendingUp size={20} />} trend="+12.5%" trendUp />
        <StatCard label="Simpanan" value={formatRupiah(stats.savings)} icon={<Wallet size={20} />} trend="+5.2%" trendUp />
        <StatCard label="Pinjaman" value={formatRupiah(stats.loans)} icon={<HandCoins size={20} />} trend="-2.1%" />
        <StatCard label="Anggota" value={stats.members.toString()} icon={<Users size={20} />} trend="+24 bln ini" trendUp />
        <StatCard label="Provisi" value={formatRupiah(stats.provision || 0)} icon={<FileText size={20} />} trend="1%" />
        <StatCard label="SHU" value={formatRupiah(stats.shu)} icon={<ArrowUpRight size={20} />} trend="+8.4%" trendUp />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2" title="Ringkasan Keuangan (6 Bulan Terakhir)">
          {reminders.length > 0 && (
            <div className="mb-6 space-y-3">
              <h4 className="text-xs font-bold text-amber-600 uppercase flex items-center gap-2">
                <Bell size={14} /> Pengingat Pembayaran (Jatuh Tempo dlm 7 Hari)
              </h4>
              {reminders.map(rem => (
                <div key={rem.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-xl border border-amber-100">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="text-amber-500" size={18} />
                    <div>
                      <p className="text-xs font-bold text-slate-800">{rem.member?.name}</p>
                      <p className="text-[10px] text-amber-600 font-medium">Jatuh tempo: {formatDate(rem.dueDate.toISOString())}</p>
                    </div>
                  </div>
                  <Badge variant="warning">BELUM BAYAR</Badge>
                </div>
              ))}
            </div>
          )}
          <div className="h-[350px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  formatter={(value: number) => formatRupiah(value)}
                />
                <Bar dataKey="simpanan" fill="#16a34a" radius={[6, 6, 0, 0]} barSize={20} />
                <Bar dataKey="pinjaman" fill="#94A3B8" radius={[6, 6, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="space-y-8">
          <Card title="Anggota Terbaru">
            <div className="space-y-6">
              {(data.members || []).slice(-4).reverse().map(member => (
                <div key={member.id} className="flex items-center gap-4 group">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-400 text-xs">
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-800 group-hover:text-primary transition-colors">{member.name}</p>
                    <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">{member.memberNumber}</p>
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
                </div>
              ))}
            </div>
          </Card>

          <Card title="Status Pinjaman">
             <div className="h-[200px] w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      <Cell fill="#16a34a" />
                      <Cell fill="#ef4444" />
                      <Cell fill="#94A3B8" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
             </div>
             <div className="flex justify-center gap-4 mt-4">
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                  <div className="w-2 h-2 rounded-full bg-green-500" /> Lancar
                </div>
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                  <div className="w-2 h-2 rounded-full bg-red-500" /> Macet
                </div>
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                  <div className="w-2 h-2 rounded-full bg-slate-400" /> Lunas
                </div>
             </div>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, icon, trend, trendUp }: { label: string, value: string, icon: React.ReactNode, trend?: string, trendUp?: boolean }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow hover:border-primary/20 transition-all duration-300 group">
      <div className="flex justify-between items-start mb-4">
        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all duration-300">
          {icon}
        </div>
        {trend && (
          <span className={cn(
            "text-[10px] font-bold px-2 py-1 rounded-full",
            trendUp ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
          )}>
            {trend}
          </span>
        )}
      </div>
      <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-1">{label}</p>
      <h3 className="text-lg font-black text-slate-900 tracking-tight leading-none">{value}</h3>
    </div>
  );
}

// --- Members View ---

function MembersView({ data, setData, filteredMembers, addNotification, setDeleteConfirm }: { data: KoperasiData, setData: (d: any) => void, filteredMembers: Member[], addNotification: any, setDeleteConfirm: any }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [formData, setFormData] = useState({ name: '', address: '', phone: '' });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [sortConfig, setSortConfig] = useState<{ key: keyof Member, direction: 'asc' | 'desc' }>({ key: 'memberNumber', direction: 'asc' });

  const sortedMembers = useMemo(() => {
    return [...filteredMembers].sort((a, b) => {
      const aVal = (a[sortConfig.key] || '').toString().toLowerCase();
      const bVal = (b[sortConfig.key] || '').toString().toLowerCase();
      if (sortConfig.direction === 'asc') return aVal > bVal ? 1 : -1;
      return aVal < bVal ? 1 : -1;
    });
  }, [filteredMembers, sortConfig]);

  const handleSort = (key: keyof Member) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.name.trim()) newErrors.name = 'Nama lengkap wajib diisi';
    else if (formData.name.trim().length < 3) newErrors.name = 'Nama minimal 3 karakter';

    if (!formData.address.trim()) newErrors.address = 'Alamat wajib diisi';
    else if (formData.address.trim().length < 5) newErrors.address = 'Alamat minimal 5 karakter';

    const phoneRegex = /^(\+62|0)[0-9]{9,13}$/;
    if (!formData.phone.trim()) newErrors.phone = 'Nomor HP wajib diisi';
    else if (!phoneRegex.test(formData.phone.trim())) newErrors.phone = 'Format nomor HP tidak valid (contoh: 081234567890)';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingMember) {
      setData({
        ...data,
        members: data.members.map(m => m.id === editingMember.id ? { ...m, ...formData } : m)
      });
      addNotification('Berhasil memperbarui anggota');
    } else {
      const newMember: Member = {
        id: Date.now().toString(),
        memberNumber: `M${(data.members.length + 1).toString().padStart(3, '0')}`,
        ...formData,
        joinDate: new Date().toISOString().split('T')[0]
      };
      setData({ ...data, members: [...data.members, newMember] });
      addNotification('Berhasil menambah anggota');
    }
    setFormData({ name: '', address: '', phone: '' });
    setErrors({});
    setEditingMember(null);
    setIsModalOpen(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Manajemen Anggota</h2>
          <p className="text-slate-400 text-sm font-medium">Data seluruh anggota koperasi aktif.</p>
        </div>
        <button 
          onClick={() => { setEditingMember(null); setFormData({ name: '', address: '', phone: '' }); setErrors({}); setIsModalOpen(true); }}
          className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-green-200 transition-all flex items-center gap-2"
        >
          <Plus size={20} /> Tambah Anggota
        </button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 italic">
                <SortHeader label="ID" sortKey="memberNumber" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="Nama" sortKey="name" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="Alamat" sortKey="address" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="No. HP" sortKey="phone" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <th className="py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sortedMembers.map((member) => (
                <tr key={member.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="py-4 font-bold text-xs text-primary">{member.memberNumber}</td>
                  <td className="py-4 font-bold text-sm text-slate-800">{member.name}</td>
                  <td className="py-4 text-sm text-slate-500">{member.address}</td>
                  <td className="py-4 text-sm text-slate-500">{member.phone}</td>
                  <td className="py-4">
                    <div className="flex items-center justify-end gap-2 transition-opacity">
                      <button onClick={() => { setEditingMember(member); setFormData({ name: member.name, address: member.address, phone: member.phone }); setErrors({}); setIsModalOpen(true); }} className="p-2 text-slate-400 hover:text-primary hover:bg-primary-light rounded-lg transition-all"><Edit size={16} /></button>
                      <button 
                        onClick={() => setDeleteConfirm({ 
                          type: 'member', 
                          id: member.id, 
                          message: `Menghapus anggota "${member.name}" juga akan menghapus semua data simpanan dan pinjamannya.` 
                        })} 
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingMember ? 'Edit Anggota' : 'Tambah Anggota'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <input type="text" placeholder="Nama Lengkap" value={formData.name} onChange={(e) => { setFormData({...formData, name: e.target.value}); if (errors.name) setErrors({...errors, name: ''}); }} className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm", errors.name && "border-red-500 ring-red-100")} />
            {errors.name && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.name}</p>}
          </div>
          <div className="space-y-1">
            <textarea placeholder="Alamat" value={formData.address} onChange={(e) => { setFormData({...formData, address: e.target.value}); if (errors.address) setErrors({...errors, address: ''}); }} className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm h-24", errors.address && "border-red-500 ring-red-100")} />
            {errors.address && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.address}</p>}
          </div>
          <div className="space-y-1">
            <input type="tel" placeholder="No. HP" value={formData.phone} onChange={(e) => { setFormData({...formData, phone: e.target.value}); if (errors.phone) setErrors({...errors, phone: ''}); }} className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm", errors.phone && "border-red-500 ring-red-100")} />
            {errors.phone && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.phone}</p>}
          </div>
          <button type="submit" className="w-full py-4 bg-primary text-white rounded-xl font-bold shadow-lg shadow-green-200 hover:bg-green-600 transition-colors">Simpan Anggota</button>
        </form>
      </Modal>
    </motion.div>
  );
}

// --- Savings View ---

function SavingsView({ data, setData, addNotification, onShowReceipt, setDeleteConfirm }: { data: KoperasiData, setData: (d: any) => void, addNotification: any, onShowReceipt: (data: any, mn: string) => void, setDeleteConfirm: any }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSaving, setEditingSaving] = useState<Saving | null>(null);
  const [formData, setFormData] = useState({ 
    memberId: '', 
    pokok: 50000, 
    wajib: 50000, 
    sukarela: 0,
    date: new Date().toISOString().split('T')[0],
    keterangan: ''
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });

  const hasPokokAlready = useMemo(() => {
    if (!formData.memberId) return false;
    return (data.savings || []).some(s => s.memberId === formData.memberId && s.id !== editingSaving?.id);
  }, [data.savings, formData.memberId, editingSaving]);

  const groupedSavings = useMemo(() => {
    const groups: { [key: string]: { 
      id: string, 
      memberId: string, 
      date: string, 
      time: string, 
      pokok: number, 
      wajib: number, 
      sukarela: number,
      keterangan: string,
      items: Saving[] 
    } } = {};
    
    (data.savings || []).forEach(s => {
      const key = `${s.memberId}-${s.date}-${s.time}`;
      if (!groups[key]) {
        groups[key] = {
          id: key,
          memberId: s.memberId,
          date: s.date,
          time: s.time,
          pokok: 0,
          wajib: 0,
          sukarela: 0,
          keterangan: s.keterangan || '',
          items: []
        };
      }
      if (s.type === SavingType.POKOK) groups[key].pokok += s.amount;
      else if (s.type === SavingType.WAJIB) groups[key].wajib += s.amount;
      else if (s.type === SavingType.SUKARELA) groups[key].sukarela += s.amount;
      groups[key].items.push(s);
    });
    
    const result = Object.values(groups).map(group => {
      const member = (data.members || []).find(m => m.id === group.memberId);
      return {
        ...group,
        memberName: member?.name || '',
        total: group.pokok + group.wajib + group.sukarela
      };
    });

    return result.sort((a, b) => {
      let aVal = (a as any)[sortConfig.key];
      let bVal = (b as any)[sortConfig.key];
      
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();

      if (sortConfig.direction === 'asc') {
        if (aVal === bVal) return b.time.localeCompare(a.time); // Fallback for stability
        return aVal > bVal ? 1 : -1;
      } else {
        if (aVal === bVal) return a.time.localeCompare(b.time); // Fallback for stability
        return aVal < bVal ? 1 : -1;
      }
    });
  }, [data.savings, data.members, sortConfig]);

  const handleSort = (key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.date) newErrors.date = 'Tanggal wajib diisi';
    if (!formData.memberId) newErrors.memberId = 'Pilih anggota terlebih dahulu';
    
    const total = formData.pokok + formData.wajib + formData.sukarela;
    if (total <= 0) {
      newErrors.total = 'Masukkan minimal satu nominal simpanan (> 0)';
    }

    if (formData.pokok < 0) newErrors.pokok = 'Nominal tidak boleh negatif';
    if (formData.wajib < 0) newErrors.wajib = 'Nominal tidak boleh negatif';
    if (formData.sukarela < 0) newErrors.sukarela = 'Nominal tidak boleh negatif';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const now = new Date();
    const date = formData.date || now.toISOString().split('T')[0];
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const newSavings: Saving[] = [];
    if (editingSaving) {
      let amount = 0;
      let type = editingSaving.type;
      if (formData.pokok > 0) { amount = formData.pokok; type = SavingType.POKOK; }
      else if (formData.wajib > 0) { amount = formData.wajib; type = SavingType.WAJIB; }
      else if (formData.sukarela > 0) { amount = formData.sukarela; type = SavingType.SUKARELA; }

      setData({
        ...data,
        savings: data.savings.map(s => s.id === editingSaving.id ? { ...s, memberId: formData.memberId, amount, type, keterangan: formData.keterangan } : s)
      });
      addNotification('Berhasil memperbarui simpanan');
    } else {
      if (formData.wajib > 0) {
        newSavings.push({ id: `s-wj-${Date.now()}`, memberId: formData.memberId, type: SavingType.WAJIB, amount: formData.wajib, date, time, keterangan: formData.keterangan });
      }
      if (formData.pokok > 0) {
        newSavings.push({ id: `s-pk-${Date.now()+1}`, memberId: formData.memberId, type: SavingType.POKOK, amount: formData.pokok, date, time, keterangan: formData.keterangan });
      }
      if (formData.sukarela > 0) {
        newSavings.push({ id: `s-sk-${Date.now()+2}`, memberId: formData.memberId, type: SavingType.SUKARELA, amount: formData.sukarela, date, time, keterangan: formData.keterangan });
      }

      setData({ ...data, savings: [...data.savings, ...newSavings] });
      addNotification('Berhasil memproses simpanan');
    }
    
    const memberName = (data.members || []).find(m => m.id === formData.memberId)?.name || '';
    setIsModalOpen(false);
    setEditingSaving(null);
    setFormData({ memberId: '', pokok: 50000, wajib: 50000, sukarela: 0, date: new Date().toISOString().split('T')[0], keterangan: '' });
    setErrors({});

    if (!editingSaving && newSavings.length > 0) {
      onShowReceipt(newSavings.length === 1 ? newSavings[0] : newSavings, memberName);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Simpanan</h2>
          <p className="text-slate-400 text-sm font-medium">History setoran simpanan anggota.</p>
        </div>
        <div className="flex gap-2 no-print">
          <button 
            onClick={() => window.print()} 
            className="px-4 py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-200 transition-all"
          >
            <Printer size={18} />
            Cetak History
          </button>
          <button onClick={() => { setEditingSaving(null); setFormData({ memberId: '', pokok: 50000, wajib: 50000, sukarela: 0, date: new Date().toISOString().split('T')[0] }); setErrors({}); setIsModalOpen(true); }} className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-green-200 flex items-center gap-2"><Plus size={20} /> Input Simpanan</button>
        </div>
      </div>

      <Card title="Riwayat Simpanan">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 italic">
                <SortHeader label="Tanggal" sortKey="date" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="Anggota" sortKey="memberName" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="Pokok" sortKey="pokok" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} align="right" />
                <SortHeader label="Wajib" sortKey="wajib" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} align="right" />
                <SortHeader label="Sukarela" sortKey="sukarela" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} align="right" />
                <SortHeader label="Total" sortKey="total" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} align="right" />
                <th className="py-4 px-2 text-right no-print text-[10px] font-bold uppercase tracking-widest text-slate-400">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {groupedSavings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 italic">Belum ada data simpanan</td>
                </tr>
              ) : groupedSavings.map(group => {
                return (
                  <tr key={group.id} className="border-b border-slate-50 text-xs group hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-2 text-slate-400 font-medium whitespace-nowrap">
                      <div>{formatDate(group.date)}</div>
                      <div className="opacity-60">{group.time}</div>
                    </td>
                    <td className="py-4 px-2 font-bold text-slate-800">
                      <div>{group.memberName}</div>
                      {group.keterangan && <div className="text-[10px] text-slate-500 font-normal italic mt-0.5">{group.keterangan}</div>}
                    </td>
                    <td className="py-4 px-2 text-right font-semibold text-slate-600">{group.pokok > 0 ? formatRupiah(group.pokok) : '-'}</td>
                    <td className="py-4 px-2 text-right font-semibold text-slate-600">{group.wajib > 0 ? formatRupiah(group.wajib) : '-'}</td>
                    <td className="py-4 px-2 text-right font-semibold text-slate-600">{group.sukarela > 0 ? formatRupiah(group.sukarela) : '-'}</td>
                    <td className="py-4 px-2 text-right font-black text-green-600">{formatRupiah(group.total)}</td>
                    <td className="py-4 px-2 text-right no-print">
                      <div className="flex items-center justify-end gap-1">
                        <button 
                          onClick={() => onShowReceipt(group.items.length === 1 ? group.items[0] : group.items, group.memberName)} 
                          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Cetak Kuitansi"
                        >
                          <Printer size={14} />
                        </button>
                        <button 
                          onClick={() => {
                            setDeleteConfirm({ 
                              type: 'saving_group', 
                              id: group.id,
                              items: group.items,
                              message: `Hapus semua data simpanan untuk ${group.memberName} pada tanggal ${formatDate(group.date)}?` 
                            });
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingSaving(null); }} title={editingSaving ? 'Edit Simpanan' : 'Simpanan Kolektif (Pokok/Wajib/Sukarela)'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Tanggal Transaksi</label>
            <input 
              type="date" 
              value={formData.date}
              onChange={(e) => { setFormData({...formData, date: e.target.value}); if (errors.date) setErrors({...errors, date: ''}); }}
              className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20", errors.date && "border-red-500 ring-red-100")}
            />
            {errors.date && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.date}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Pilih Anggota</label>
            <select 
              value={formData.memberId} 
              onChange={(e) => { 
                const mid = e.target.value;
                const alreadyHasPokok = (data.savings || []).some(s => s.memberId === mid && s.id !== editingSaving?.id);
                setFormData({
                  ...formData, 
                  memberId: mid, 
                  pokok: alreadyHasPokok ? 0 : formData.pokok
                }); 
                if (errors.memberId) setErrors({...errors, memberId: ''}); 
              }} 
              className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all", errors.memberId && "border-red-500 ring-red-100")}
            >
              <option value="">Pilih Anggota</option>
              {data.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            {errors.memberId && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.memberId}</p>}
          </div>
          
          <div className="space-y-3">
            {(!editingSaving || editingSaving.type === SavingType.POKOK) && (
              <CurrencyInput 
                label="Simpanan Pokok"
                value={hasPokokAlready ? 0 : formData.pokok}
                disabled={hasPokokAlready}
                onChange={(val) => { setFormData({...formData, pokok: val}); if (errors.pokok || errors.total) setErrors({...errors, pokok: '', total: ''}); }}
                error={errors.pokok}
                placeholder={hasPokokAlready ? 'Sudah Pernah Menyimpan' : 'Nominal Pokok'}
              />
            )}
            {(!editingSaving || editingSaving.type === SavingType.WAJIB) && (
              <CurrencyInput 
                label="Simpanan Wajib"
                value={formData.wajib}
                onChange={(val) => { setFormData({...formData, wajib: val}); if (errors.wajib || errors.total) setErrors({...errors, wajib: '', total: ''}); }}
                error={errors.wajib}
                placeholder="Nominal Wajib"
              />
            )}
            {(!editingSaving || editingSaving.type === SavingType.SUKARELA) && (
              <CurrencyInput 
                label="Simpanan Sukarela"
                value={formData.sukarela}
                onChange={(val) => { setFormData({...formData, sukarela: val}); if (errors.sukarela || errors.total) setErrors({...errors, sukarela: '', total: ''}); }}
                error={errors.sukarela}
                placeholder="Nominal Sukarela"
              />
            )}
            {errors.total && <p className="text-red-500 text-[10px] font-bold text-center">{errors.total}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Keterangan</label>
            <input 
              type="text" 
              placeholder="Catatan tambahan (opsional)" 
              value={formData.keterangan}
              onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all font-semibold text-slate-700"
            />
          </div>

          <div className="p-4 bg-slate-100 rounded-xl">
             <div className="flex justify-between items-center">
               <span className="text-xs font-bold text-slate-500">Total Setoran:</span>
               <span className="text-lg font-black text-primary">{formatRupiah(formData.pokok + formData.wajib + formData.sukarela)}</span>
             </div>
          </div>

          <div className="flex gap-3">
            <button type="submit" className="flex-1 py-4 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-200 hover:bg-green-600 transition-all">
              <Printer size={18} />
              {editingSaving ? 'Update Simpanan' : 'Simpan & Cetak'}
            </button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}

// --- Loans View ---

function LoansView({ data, setData, addNotification, onShowReceipt, setDeleteConfirm }: { data: KoperasiData, setData: (d: any) => void, addNotification: any, onShowReceipt: (data: any, mn: string, type: string) => void, setDeleteConfirm: any }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [formData, setFormData] = useState({ 
    memberId: '', 
    principal: 0, 
    tenor: 1, 
    interestRate: 1.5,
    date: new Date().toISOString().split('T')[0],
    keterangan: ''
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const monthlyPrincipal = formData.principal / formData.tenor;
  const monthlyInterest = formData.principal * (formData.interestRate / 100);
  const provisionAmount = formData.principal * 0.01;
  const totalMonthly = monthlyPrincipal + monthlyInterest;

  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });

  const sortedLoans = useMemo(() => {
    const loans = (data.loans || []).map(loan => {
      const loanInstallments = (data.installments || []).filter(i => i.loanId === loan.id);
      const installmentsCount = loanInstallments.length;
      const principalPaid = loanInstallments.reduce((acc, curr) => acc + curr.principalPaid, 0);
      const sisaPinjaman = loan.principal - principalPaid;
      const member = (data.members || []).find(m => m.id === loan.memberId);
      const cicilan = (loan.principal / loan.tenor) + (loan.principal * (loan.interestRate / 100));
      
      return {
        ...loan,
        memberName: member?.name || '',
        sisaTenor: loan.tenor - installmentsCount,
        cicilan,
        sisaPinjaman
      };
    });

    return loans.sort((a, b) => {
      let aVal = (a as any)[sortConfig.key];
      let bVal = (b as any)[sortConfig.key];
      
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();

      if (sortConfig.direction === 'asc') {
        if (aVal === bVal) return b.time.localeCompare(a.time);
        return aVal > bVal ? 1 : -1;
      } else {
        if (aVal === bVal) return a.time.localeCompare(b.time);
        return aVal < bVal ? 1 : -1;
      }
    });
  }, [data.loans, data.members, data.installments, sortConfig]);

  const handleSort = (key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.date) newErrors.date = 'Tanggal wajib diisi';
    if (!formData.memberId) newErrors.memberId = 'Pilih anggota terlebih dahulu';
    if (formData.principal <= 0) newErrors.principal = 'Nominal pinjaman harus lebih dari 0';
    if (formData.interestRate < 0) newErrors.interestRate = 'Bunga tidak boleh negatif';
    if (formData.tenor <= 0) newErrors.tenor = 'Tenor minimal 1 bulan';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const now = new Date();
    const date = formData.date || now.toISOString().split('T')[0];
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    if (editingLoan) {
      setData({
        ...data,
        loans: data.loans.map(l => l.id === editingLoan.id ? { ...l, ...formData, date, time, provisionAmount } : l)
      });
      addNotification('Berhasil memperbarui pinjaman');
    } else {
      const newLoan: Loan = { 
        id: Date.now().toString(), 
        ...formData, 
        date,
        provisionAmount, 
        time, 
        status: LoanStatus.LANCAR 
      };
      setData({ ...data, loans: [...data.loans, newLoan] });
      addNotification('Pinjaman diproses');
    }
    
    setIsModalOpen(false);
    setEditingLoan(null);
    setFormData({ 
      memberId: '', 
      principal: 0, 
      tenor: 1, 
      interestRate: 1.5, 
      date: new Date().toISOString().split('T')[0],
      keterangan: ''
    });
    setErrors({});
  };

  const handleSubmitAndPrint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const now = new Date();
    const date = formData.date || now.toISOString().split('T')[0];
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const newLoan: Loan = { 
      id: Date.now().toString(), 
      ...formData, 
      date,
      provisionAmount, 
      time, 
      status: LoanStatus.LANCAR 
    };
    setData({ ...data, loans: [...data.loans, newLoan] });
    addNotification('Pinjaman diproses');
    setIsModalOpen(false);
    setErrors({});
    
    const memberName = data.members.find(m => m.id === formData.memberId)?.name || '';
    onShowReceipt(newLoan, memberName, 'loan');
  };


  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Pinjaman</h2>
          <p className="text-slate-400 text-sm font-medium">Manajemen kredit anggota.</p>
        </div>
        <div className="flex gap-2 no-print">
          <button 
            onClick={() => window.print()} 
            className="px-4 py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-200 transition-all"
          >
            <Printer size={18} />
            Cetak History
          </button>
          <button onClick={() => { setEditingLoan(null); setFormData({ memberId: '', principal: 0, tenor: 1, interestRate: 1.5, date: new Date().toISOString().split('T')[0] }); setErrors({}); setIsModalOpen(true); }} className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-green-200 flex items-center gap-2"><Plus size={20} /> Pinjaman Baru</button>
        </div>
      </div>

      <Card title="Daftar Kredit Aktif">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-100 italic">
              <SortHeader label="Tanggal" sortKey="date" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
              <SortHeader label="Anggota" sortKey="memberName" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
              <SortHeader label="Pokok" sortKey="principal" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
              <SortHeader label="Sisa Tenor" sortKey="sisaTenor" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
              <SortHeader label="Cicilan/Bln" sortKey="cicilan" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
              <SortHeader label="Status" sortKey="status" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
              <th className="py-4 text-right no-print text-[10px] font-bold uppercase tracking-widest text-slate-400">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {sortedLoans.map(loan => {
               return (
                <tr key={loan.id} className="border-b border-slate-50 text-sm group hover:bg-slate-50 transition-colors">
                  <td className="py-4 text-slate-400 text-xs">
                    <div>{formatDate(loan.date)}</div>
                    <div className="opacity-60">{loan.time}</div>
                  </td>
                  <td className="py-4">
                    <p className="font-bold text-slate-800">{loan.memberName}</p>
                    <div className="flex flex-col gap-0.5 mt-0.5">
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">Sisa: {formatRupiah(loan.sisaPinjaman)}</span>
                      {loan.keterangan && <span className="text-[10px] text-slate-500 italic font-normal">{loan.keterangan}</span>}
                    </div>
                  </td>
                  <td className="py-4 text-slate-600 font-medium">{formatRupiah(loan.principal)}</td>
                  <td className="py-4 font-bold text-slate-400">{loan.sisaTenor} / {loan.tenor} Bln</td>
                  <td className="py-4 font-black text-primary">{formatRupiah(loan.cicilan)}</td>
                  <td className="py-4"><Badge variant={loan.status === LoanStatus.LANCAR ? 'success' : loan.status === LoanStatus.LUNAS ? 'default' : 'danger'}>{loan.status}</Badge></td>
                  <td className="py-4 text-right no-print">
                    <div className="flex items-center justify-end gap-2 transition-opacity">
                      <button 
                        onClick={() => {
                          setEditingLoan(loan);
                          setFormData({
                            memberId: loan.memberId,
                            principal: loan.principal,
                            tenor: loan.tenor,
                            interestRate: loan.interestRate,
                            date: loan.date,
                            keterangan: loan.keterangan || ''
                          });
                          setIsModalOpen(true);
                        }}
                        className="p-2 text-slate-400 hover:text-primary hover:bg-primary-light rounded-lg transition-colors"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => setDeleteConfirm({ 
                          type: 'loan', 
                          id: loan.id, 
                          message: `Menghapus pinjaman ${formatRupiah(loan.principal)} ini juga akan menghapus semua data angsuran terkait.` 
                        })}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                      <button onClick={() => onShowReceipt(loan, (data.members || []).find(m => m.id === loan.memberId)?.name || '', 'loan')} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
                        <Printer size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
               );
            })}
          </tbody>
        </table>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingLoan(null); }} title={editingLoan ? 'Edit Pinjaman' : 'Simulasi & Pinjaman Baru'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Tanggal Pinjaman</label>
            <input 
              type="date" 
              value={formData.date}
              onChange={(e) => { setFormData({...formData, date: e.target.value}); if (errors.date) setErrors({...errors, date: ''}); }}
              className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none", errors.date && "border-red-500 ring-red-100")}
            />
            {errors.date && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.date}</p>}
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Anggota</label>
            <select value={formData.memberId} onChange={(e) => { setFormData({...formData, memberId: e.target.value}); if (errors.memberId) setErrors({...errors, memberId: ''}); }} className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none", errors.memberId && "border-red-500 ring-red-100")}>
              <option value="">Pilih Anggota</option>
              {data.members.filter(member => {
                if (editingLoan && member.id === editingLoan.memberId) return true;
                const activeLoan = data.loans.find(loan => loan.memberId === member.id && loan.status === LoanStatus.LANCAR);
                return !activeLoan;
              }).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            {errors.memberId && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.memberId}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <CurrencyInput 
              label="Pokok Pinjaman"
              value={formData.principal} 
              onChange={(val) => { setFormData({...formData, principal: val}); if (errors.principal) setErrors({...errors, principal: ''}); }} 
              error={errors.principal}
            />
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-widest">Bunga %</label>
              <input type="number" step="0.1" placeholder="Bunga %" value={formData.interestRate} onChange={(e) => { setFormData({...formData, interestRate: Number(e.target.value)}); if (errors.interestRate) setErrors({...errors, interestRate: ''}); }} className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all", errors.interestRate && "border-red-500 ring-red-100")} />
              {errors.interestRate && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.interestRate}</p>}
            </div>
          </div>
          <div className="space-y-1">
            <select value={formData.tenor} onChange={(e) => { setFormData({...formData, tenor: Number(e.target.value)}); if (errors.tenor) setErrors({...errors, tenor: ''}); }} className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none", errors.tenor && "border-red-500 ring-red-100")}>
              {[1, 5, 10, 20].map(t => <option key={t} value={t}>{t} Bulan</option>)}
            </select>
            {errors.tenor && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.tenor}</p>}
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Keterangan</label>
            <input 
              type="text" 
              placeholder="Catatan tambahan (opsional)" 
              value={formData.keterangan}
              onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all font-semibold text-slate-700"
            />
          </div>
          {formData.principal > 0 && (
            <div className="p-4 bg-green-50 rounded-xl text-xs space-y-1">
              <div className="flex justify-between"><span>Angsuran Pokok:</span><b>{formatRupiah(monthlyPrincipal)}</b></div>
              <div className="flex justify-between"><span>Jasa/Bunga:</span><b>{formatRupiah(monthlyInterest)}</b></div>
              <div className="flex justify-between text-blue-600"><span>Provisi (1%):</span><b>- {formatRupiah(provisionAmount)}</b></div>
              <div className="flex justify-between text-slate-800 border-t border-green-100 pt-1 mt-1"><span>Terima Bersih:</span><b className="text-sm">{formatRupiah(formData.principal - provisionAmount)}</b></div>
              <div className="flex justify-between text-sm text-green-700 pt-2 border-t border-green-100"><span>Total/Bulan:</span><b>{formatRupiah(totalMonthly)}</b></div>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 py-4 bg-slate-900 text-white rounded-xl font-bold">
              {editingLoan ? 'Update Pinjaman' : 'Simpan'}
            </button>
            {!editingLoan && (
              <button 
                type="button"
                onClick={handleSubmitAndPrint}
                className="px-6 py-4 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2"
              >
                <Printer size={18} />
                Cetak
              </button>
            )}
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}

// --- Installments View ---
function InstallmentsView({ data, setData, addNotification, onShowReceipt, setDeleteConfirm }: { data: KoperasiData, setData: (d: any) => void, addNotification: any, onShowReceipt: (data: any, mn: string) => void, setDeleteConfirm: any }) {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInstallment, setEditingInstallment] = useState<Installment | null>(null);
  const [selectedLoanId, setSelectedLoanId] = useState('');
  const [editFormData, setEditFormData] = useState({ 
    amount: 0, 
    principalPaid: 0, 
    interestPaid: 0,
    date: new Date().toISOString().split('T')[0],
    keterangan: ''
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });
  
  const activeLoans = (data.loans || []).filter(l => l.status === LoanStatus.LANCAR);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!editFormData.date) newErrors.date = 'Tanggal pembayaran wajib diisi';
    
    if (editingInstallment) {
      if (editFormData.principalPaid < 0) newErrors.principalPaid = 'Pokok tidak boleh negatif';
      if (editFormData.interestPaid < 0) newErrors.interestPaid = 'Jasa tidak boleh negatif';
      if (editFormData.principalPaid + editFormData.interestPaid <= 0) {
        newErrors.amount = 'Total bayar harus lebih dari 0';
      }
    } else {
      if (!selectedLoanId) newErrors.selectedLoanId = 'Pilih pinjaman terlebih dahulu';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingInstallment) {
      const updatedInstallments = (data.installments || []).map(inst => 
        inst.id === editingInstallment.id ? { ...inst, ...editFormData } : inst
      );
      
      const loan = data.loans.find(l => l.id === editingInstallment.loanId);
      let newLoans = data.loans;
      if (loan) {
        const totalPrincipalPaid = updatedInstallments
          .filter(i => i.loanId === loan.id)
          .reduce((acc, curr) => acc + curr.principalPaid, 0);
          
        if (totalPrincipalPaid >= loan.principal - 100) {
          newLoans = data.loans.map(l => l.id === loan.id ? { ...l, status: LoanStatus.LUNAS } : l);
        } else {
          newLoans = data.loans.map(l => l.id === loan.id ? { ...l, status: LoanStatus.LANCAR } : l);
        }
      }
      
      setData({ ...data, installments: updatedInstallments, loans: newLoans });
      addNotification('Angsuran diperbarui');
    } else {
      const loan = activeLoans.find(l => l.id === selectedLoanId);
      if (!loan) return;

      const installments = (data.installments || []).filter(i => i.loanId === loan.id);
      const principalPaidTotal = installments.reduce((acc, curr) => acc + curr.principalPaid, 0);
      
      const monthlyPrincipal = loan.principal / loan.tenor;
      const monthlyInterest = loan.principal * (loan.interestRate / 100);
      const totalAmount = monthlyPrincipal + monthlyInterest;

      const nextInstallmentNumber = installments.length + 1;

      const now = new Date();
      const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const date = editFormData.date || now.toISOString().split('T')[0];

      const newInstallment: Installment = {
        id: `inst-${Date.now()}`,
        loanId: loan.id,
        amount: totalAmount,
        principalPaid: monthlyPrincipal,
        interestPaid: monthlyInterest,
        installmentNumber: nextInstallmentNumber,
        date,
        time,
        keterangan: editFormData.keterangan
      };

      const newInstallments = [...(data.installments || []), newInstallment];
      
      const totalPrincipalAfter = principalPaidTotal + monthlyPrincipal;
      let newLoans = data.loans;
      if (totalPrincipalAfter >= loan.principal - 100) {
        newLoans = data.loans.map(l => l.id === loan.id ? { ...l, status: LoanStatus.LUNAS } : l);
        addNotification('Pembayaran Berhasil. Pinjaman telah LUNAS!');
      } else {
        addNotification('Angsuran berhasil dibayar');
      }

      setData({ ...data, installments: newInstallments, loans: newLoans });
      
      const memberName = (data.members || []).find(m => m.id === loan.memberId)?.name || '';
      onShowReceipt(newInstallment, memberName);
    }
    
    setIsModalOpen(false);
    setSelectedLoanId('');
    setEditingInstallment(null);
    setEditFormData({ 
      amount: 0, 
      principalPaid: 0, 
      interestPaid: 0, 
      date: new Date().toISOString().split('T')[0],
      keterangan: ''
    });
    setErrors({});
  };

  const filteredInstallments = useMemo(() => {
    const list = (data.installments || []).filter(inst => {
      const loan = data.loans.find(l => l.id === inst.loanId);
      const member = data.members.find(m => m.id === loan?.memberId);
      return member?.name.toLowerCase().includes(search.toLowerCase()) || 
             member?.memberNumber.toLowerCase().includes(search.toLowerCase());
    }).map(inst => {
      const loan = data.loans.find(l => l.id === inst.loanId);
      const member = data.members.find(m => m.id === loan?.memberId);
      return {
        ...inst,
        memberName: member?.name || '',
        memberNumber: member?.memberNumber || ''
      };
    });

    return list.sort((a, b) => {
      let aVal = (a as any)[sortConfig.key];
      let bVal = (b as any)[sortConfig.key];
      
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();

      if (sortConfig.direction === 'asc') {
        if (aVal === bVal) return b.time.localeCompare(a.time);
        return aVal > bVal ? 1 : -1;
      } else {
        if (aVal === bVal) return a.time.localeCompare(b.time);
        return aVal < bVal ? 1 : -1;
      }
    });
  }, [data.installments, data.loans, data.members, search, sortConfig]);

  const handleSort = (key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Data Angsuran</h2>
          <p className="text-slate-400 text-sm font-medium">Riwayat lengkap pembayaran cicilan pinjaman.</p>
        </div>
        <div className="flex gap-2 no-print">
          <button 
            onClick={() => window.print()} 
            className="px-4 py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-200 transition-all"
          >
            <Printer size={18} />
            Cetak Data
          </button>
          <button 
            onClick={() => {
              setEditingInstallment(null);
              setSelectedLoanId('');
              setEditFormData({ 
                amount: 0, 
                principalPaid: 0, 
                interestPaid: 0, 
                date: new Date().toISOString().split('T')[0] 
              });
              setErrors({});
              setIsModalOpen(true);
            }}
            className="px-6 py-3 bg-primary text-white rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-green-100 hover:scale-105 transition-all"
          >
            <HandCoins size={18} />
            Bayar Angsuran
          </button>
        </div>
      </div>

      <Card title="Daftar Pembayaran Angsuran">
        <div className="mb-6 no-print">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Cari nama atau no anggota..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 italic">
                <SortHeader label="Tanggal" sortKey="date" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="Anggota" sortKey="memberName" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="Angsuran Ke" sortKey="installmentNumber" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="Pokok" sortKey="principalPaid" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="Jasa" sortKey="interestPaid" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <SortHeader label="Total" sortKey="amount" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                <th className="py-4 text-right no-print text-[10px] font-bold uppercase tracking-widest text-slate-400">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredInstallments.map(inst => {
                return (
                  <tr key={inst.id} className="border-b border-slate-50 text-sm hover:bg-slate-50 transition-colors group">
                    <td className="py-4 text-slate-400 text-xs">
                      <div>{formatDate(inst.date)}</div>
                      <div className="opacity-60">{inst.time}</div>
                    </td>
                    <td className="py-4">
                      <p className="font-bold text-slate-800">{inst.memberName}</p>
                      <div className="flex flex-col gap-0.5 mt-0.5">
                        <span className="text-[10px] text-slate-400">{inst.memberNumber}</span>
                        {inst.keterangan && <span className="text-[10px] text-slate-500 italic font-normal">{inst.keterangan}</span>}
                      </div>
                    </td>
                    <td className="py-4">
                      <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-lg font-bold text-[10px]">
                        KE-{inst.installmentNumber}
                      </span>
                    </td>
                    <td className="py-4 text-slate-600">{formatRupiah(inst.principalPaid)}</td>
                    <td className="py-4 text-slate-600">{formatRupiah(inst.interestPaid)}</td>
                    <td className="py-4 font-black text-primary">{formatRupiah(inst.amount)}</td>
                    <td className="py-4 text-right no-print">
                      <div className="flex items-center justify-end gap-2 transition-opacity">
                        <button 
                          onClick={() => {
                            setEditingInstallment(inst);
                            setEditFormData({ 
                              amount: inst.amount, 
                              principalPaid: inst.principalPaid, 
                              interestPaid: inst.interestPaid,
                              date: inst.date,
                              keterangan: inst.keterangan || ''
                            });
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-slate-400 hover:text-primary hover:bg-primary-light rounded-lg transition-colors"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => setDeleteConfirm({ 
                            type: 'installment', 
                            id: inst.id, 
                            message: `Apakah Anda yakin ingin menghapus data angsuran ke-${inst.installmentNumber} untuk ${inst.memberName}?` 
                          })}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                        <button 
                          onClick={() => onShowReceipt(inst, inst.memberName)}
                          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <Printer size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingInstallment(null); }} title={editingInstallment ? 'Edit Angsuran' : 'Pembayaran Angsuran Baru'}>
        <form onSubmit={handlePay} className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Tanggal Pembayaran</label>
            <input 
              type="date" 
              value={editFormData.date}
              onChange={(e) => { setEditFormData({ ...editFormData, date: e.target.value }); if (errors.date) setErrors({...errors, date: ''}); }}
              className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/10 transition-all font-bold text-sm text-slate-700", errors.date && "border-red-500 ring-red-100")}
            />
            {errors.date && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.date}</p>}
          </div>
          {!editingInstallment ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Pilih Pinjaman Aktif</label>
                <select 
                  value={selectedLoanId}
                  onChange={(e) => { setSelectedLoanId(e.target.value); if (errors.selectedLoanId) setErrors({...errors, selectedLoanId: ''}); }}
                  className={cn("w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all", errors.selectedLoanId && "border-red-500 ring-red-100")}
                >
                  <option value="">-- Pilih Pinjaman (Anggota) --</option>
                  {activeLoans.map(loan => {
                    const member = data.members.find(m => m.id === loan.memberId);
                    return (
                      <option key={loan.id} value={loan.id}>
                        {member?.name} - {formatRupiah(loan.principal)} ({loan.tenor} Bln)
                      </option>
                    );
                  })}
                </select>
                {errors.selectedLoanId && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.selectedLoanId}</p>}
              </div>

              {selectedLoanId && (
                <div className="p-5 bg-primary-light rounded-2xl space-y-3 animate-in fade-in slide-in-from-top-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-primary font-medium">Tagihan Bulanan:</span>
                    <span className="font-black text-primary">
                      {(() => {
                        const l = activeLoans.find(loan => loan.id === selectedLoanId);
                        if (!l) return '-';
                        const principal = l.principal / l.tenor;
                        const interest = l.principal * (l.interestRate / 100);
                        return formatRupiah(principal + interest);
                      })()}
                    </span>
                  </div>
                  <p className="text-[10px] text-primary/60 italic text-center">Nominal di atas sudah termasuk Pokok + Jasa Flat sesuai kesepakatan.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Informasi Angsuran</p>
                <p className="text-sm font-bold text-slate-800">
                  {data.members.find(m => m.id === data.loans.find(l => l.id === editingInstallment.loanId)?.memberId)?.name}
                </p>
                <p className="text-xs text-slate-400">Angsuran Ke-{editingInstallment.installmentNumber}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <CurrencyInput 
                  label="Pokok"
                  value={editFormData.principalPaid} 
                  onChange={(val) => { setEditFormData({...editFormData, principalPaid: val, amount: val + editFormData.interestPaid}); if (errors.principalPaid || errors.amount) setErrors({...errors, principalPaid: '', amount: ''}); }} 
                  error={errors.principalPaid}
                />
                <CurrencyInput 
                  label="Jasa/Bunga"
                  value={editFormData.interestPaid} 
                  onChange={(val) => { setEditFormData({...editFormData, interestPaid: val, amount: val + editFormData.principalPaid}); if (errors.interestPaid || errors.amount) setErrors({...errors, interestPaid: '', amount: ''}); }} 
                  error={errors.interestPaid}
                />
              </div>
              <div className="p-4 bg-primary/5 rounded-xl text-center">
                 <p className="text-xs font-bold text-slate-500 uppercase">Total Bayar</p>
                 <p className="text-xl font-black text-primary">{formatRupiah(editFormData.amount)}</p>
                 {errors.amount && <p className="text-red-500 text-[10px] font-bold">{errors.amount}</p>}
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Keterangan</label>
            <input 
              type="text" 
              placeholder="Catatan tambahan (opsional)" 
              value={editFormData.keterangan}
              onChange={(e) => setEditFormData({...editFormData, keterangan: e.target.value})}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all font-semibold text-slate-700"
            />
          </div>

          <div className="flex gap-3">
             <button type="submit" className="flex-1 py-4 bg-slate-900 text-white rounded-xl font-bold">
               {editingInstallment ? 'Update Data' : 'Simpan'}
             </button>
             {!editingInstallment && (
               <button 
                  type="button"
                  onClick={handlePay}
                  className="px-6 py-4 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2"
                >
                  <Printer size={18} />
                  Cetak Struk
                </button>
             )}
          </div>
        </form>
      </Modal>
    </motion.div>

  );
}

// --- Reports View ---

function ReportsView({ data, setData, stats, addNotification, onExport, onShowReceipt }: { data: KoperasiData, setData: (d: any) => void, stats: any, addNotification: any, onExport: any, onShowReceipt: (data: any, mn: string, type: string) => void }) {
  const [activeReportTab, setActiveReportTab] = useState<'summary' | 'profit_loss' | 'members' | 'monthly_recap'>('summary');
  const [memberSearch, setMemberSearch] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'memberNumber', direction: 'asc' });

  const monthlyRecap = useMemo(() => {
    const months: { [key: string]: { month: string, year: string, cashIn: number, cashOut: number, net: number } } = {};
    
    (data.cashTransactions || []).forEach(t => {
      const date = new Date(t.date);
      const year = date.getFullYear().toString();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const key = `${year}-${month}`;
      
      if (!months[key]) {
        months[key] = { month, year, cashIn: 0, cashOut: 0, net: 0 };
      }
      
      if (t.type === CashTransactionType.IN) {
        months[key].cashIn += t.amount;
      } else {
        months[key].cashOut += t.amount;
      }
    });

    // Add Member Savings as Cash In
    (data.savings || []).forEach(s => {
      if (!s.date) return;
      const date = new Date(s.date);
      const year = date.getFullYear().toString();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const key = `${year}-${month}`;
      
      if (!months[key]) {
        months[key] = { month, year, cashIn: 0, cashOut: 0, net: 0 };
      }
      months[key].cashIn += s.amount;
    });

    // Add Member Installments as Cash In
    (data.installments || []).forEach(inst => {
      if (!inst.date) return;
      const date = new Date(inst.date);
      const year = date.getFullYear().toString();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const key = `${year}-${month}`;
      
      if (!months[key]) {
        months[key] = { month, year, cashIn: 0, cashOut: 0, net: 0 };
      }
      months[key].cashIn += inst.amount;
    });

    // Add Member Loans Disbursed as Cash Out
    (data.loans || []).forEach(l => {
      if (!l.date) return;
      const date = new Date(l.date);
      const year = date.getFullYear().toString();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const key = `${year}-${month}`;
      
      if (!months[key]) {
        months[key] = { month, year, cashIn: 0, cashOut: 0, net: 0 };
      }
      months[key].cashOut += l.principal;
    });

    // Calculate Netz
    Object.keys(months).forEach(key => {
      months[key].net = months[key].cashIn - months[key].cashOut;
    });
    
    return Object.values(months).sort((a, b) => {
      if (a.year !== b.year) return b.year.localeCompare(a.year);
      return b.month.localeCompare(a.month);
    });
  }, [data]);

  const memberSummaries = useMemo(() => {
    return (data.members || []).map(member => {
      const memberSavings = (data.savings || []).filter(s => s.memberId === member.id);
      const pokok = memberSavings.filter(s => s.type === SavingType.POKOK).reduce((a, b) => a + b.amount, 0);
      const wajib = memberSavings.filter(s => s.type === SavingType.WAJIB).reduce((a, b) => a + b.amount, 0);
      const sukarela = memberSavings.filter(s => s.type === SavingType.SUKARELA).reduce((a, b) => a + b.amount, 0);
      
      const memberLoans = (data.loans || []).filter(l => l.memberId === member.id);
      const totalLoanPrincipal = memberLoans.reduce((a, b) => a + b.principal, 0);
      
      const memberInstallments = (data.installments || []).filter(inst => 
        memberLoans.some(loan => loan.id === inst.loanId)
      );
      const totalPaidPrincipal = memberInstallments.reduce((a, b) => a + b.principalPaid, 0);
      
      return {
        ...member,
        pokok,
        wajib,
        sukarela,
        totalSavings: pokok + wajib + sukarela,
        loanBalance: totalLoanPrincipal - totalPaidPrincipal
      };
    });
  }, [data]);

  const filteredSummaries = useMemo(() => {
    let result = memberSummaries;
    if (memberSearch.trim()) {
      const q = memberSearch.toLowerCase();
      result = result.filter(s => 
        s.name.toLowerCase().includes(q) || 
        s.memberNumber.toLowerCase().includes(q)
      );
    }

    return result.sort((a, b) => {
      let aVal = (a as any)[sortConfig.key];
      let bVal = (b as any)[sortConfig.key];
      
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();

      if (sortConfig.direction === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
  }, [memberSummaries, memberSearch, sortConfig]);

  const exportMonthlyRecapExcel = () => {
    const tableRows = monthlyRecap.map((item) => {
      const period = new Date(parseInt(item.year), parseInt(item.month) - 1).toLocaleString('id-ID', { month: 'long', year: 'numeric' });
      return `
        <tr>
          <td>${period}</td>
          <td class="num">${item.cashIn}</td>
          <td class="num">${item.cashOut}</td>
          <td class="num">${item.net}</td>
        </tr>
      `;
    }).join('');

    const html = `
      <div class="title">REKAP KAS BULANAN</div>
      <div class="subtitle">Koperasi Konsumen Dana Segar SMKN 10 Garut</div>
      <table>
        <thead>
          <tr>
            <th style="font-weight: bold; background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1;">Periode</th>
            <th style="font-weight: bold; background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1; text-align: right;">Kas Masuk</th>
            <th style="font-weight: bold; background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1; text-align: right;">Kas Keluar</th>
            <th style="font-weight: bold; background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1; text-align: right;">Selisih (Net)</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `;

    exportToExcel(html, 'Rekap_Kas_Bulanan');
    addNotification('Berhasil mengunduh Laporan Rekap Kas Bulanan', 'success');
  };

  const exportMembersExcel = () => {
    const tableRows = filteredSummaries.map((summary) => `
      <tr>
        <td>${summary.memberNumber}</td>
        <td>${summary.name}</td>
        <td class="num">${summary.pokok}</td>
        <td class="num">${summary.wajib}</td>
        <td class="num">${summary.sukarela}</td>
        <td class="num">${summary.totalSavings}</td>
        <td class="num">${summary.loanBalance}</td>
      </tr>
    `).join('');

    const html = `
      <div class="title">REKAPITULASI KOLEKTIF ANGGOTA</div>
      <div class="subtitle">Koperasi Konsumen Dana Segar SMKN 10 Garut</div>
      <table>
        <thead>
          <tr>
            <th style="font-weight: bold; background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1;">No. Anggota</th>
            <th style="font-weight: bold; background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1;">Nama Anggota</th>
            <th style="font-weight: bold; background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1; text-align: right;">Simpanan Pokok</th>
            <th style="font-weight: bold; background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1; text-align: right;">Simpanan Wajib</th>
            <th style="font-weight: bold; background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1; text-align: right;">Simpanan Sukarela</th>
            <th style="font-weight: bold; background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1; text-align: right;">Total Simpanan</th>
            <th style="font-weight: bold; background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1; text-align: right;">Sisa Pinjaman</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `;

    exportToExcel(html, 'Kolektif_Anggota');
    addNotification('Berhasil mengunduh Laporan Kolektif Anggota', 'success');
  };

  const handleResetTransactions = () => {
    if (window.confirm('Apakah Anda yakin ingin menghapus semua data simpanan, pinjaman, dan angsuran? Data Anggota akan tetap ada.')) {
      const newData = {
        ...data,
        savings: [],
        loans: [],
        installments: []
      };
      setData(newData);
      addNotification('Semua data transaksi telah direset', 'success');
    }
  };

  const handleSort = (key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Laporan Keuangan</h2>
          <p className="text-slate-400 text-sm font-medium">Analisis kas dan rekapitulasi data anggota.</p>
        </div>
        <div className="flex gap-2 no-print">
          <button 
            onClick={handleResetTransactions}
            className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl text-xs font-bold hover:bg-red-100 transition-all flex items-center gap-2 group"
          >
            <Trash2 size={14} className="group-hover:scale-110 transition-transform" />
            Reset Transaksi
          </button>
          <button onClick={() => window.print()} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center gap-2 group">
            <Printer size={14} className="group-hover:scale-110 transition-transform" /> 
            Cetak Laporan
          </button>
        </div>
      </div>

      {/* Tabs Layout */}
      <div className="flex border-b border-slate-200 no-print overflow-x-auto gap-1">
        {[
          { id: 'summary', label: 'Ringkasan Aliran Kas', icon: RefreshCcw },
          { id: 'monthly_recap', label: 'Rekap Kas Bulanan', icon: Calendar },
          { id: 'profit_loss', label: 'Laba Rugi', icon: TrendingUp },
          { id: 'members', label: 'Kolektif Anggota', icon: Users },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveReportTab(tab.id as any)}
            className={cn(
              "px-6 py-4 text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all border-b-2 whitespace-nowrap",
              activeReportTab === tab.id 
                ? "border-primary text-primary bg-primary/5" 
                : "border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50"
            )}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeReportTab === 'summary' && (
          <motion.div 
            key="summary"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card title="Alokasi SHU">
                <div className="p-4 border border-primary/10 bg-primary-light rounded-xl">
                  <p className="text-[10px] uppercase font-bold text-primary tracking-widest mb-1">SHU (Setelah Biaya Operasional)</p>
                  <p className="text-2xl font-black text-primary">{formatRupiah(stats.shu)}</p>
                </div>
              </Card>
              <Card className="md:col-span-2" title="Ringkasan Kas & Operasional">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Total Simpanan</p>
                    <p className="text-sm font-black text-slate-800">{formatRupiah(stats.savings)}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Pendapatan Lain</p>
                    <p className="text-sm font-black text-green-600">+{formatRupiah((data.cashTransactions || []).filter(t => t.type === CashTransactionType.IN).reduce((a,c)=>a+c.amount,0))}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Total Beban</p>
                    <p className="text-sm font-black text-red-500">-{formatRupiah((data.cashTransactions || []).filter(t => t.type === CashTransactionType.OUT).reduce((a,c)=>a+c.amount,0))}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Kas Liquid</p>
                    <p className="text-sm font-black text-primary">{formatRupiah(stats.kas)}</p>
                  </div>
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card title="Detail Kas Masuk (10 Terakhir)">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[10px]">
                    <thead>
                      <tr className="border-b border-slate-100 uppercase font-bold text-slate-400 tracking-widest">
                        <th className="py-2">Tanggal</th>
                        <th className="py-2">Kategori</th>
                        <th className="py-2 text-right">Nominal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data.cashTransactions || []).filter(t => t.type === CashTransactionType.IN).slice().reverse().slice(0, 10).map(t => (
                        <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors font-medium">
                          <td className="py-3 text-slate-400">{formatDate(t.date)}</td>
                          <td className="py-3 text-slate-600 font-bold">{t.category}</td>
                          <td className="py-3 text-right text-green-600 font-black">{formatRupiah(t.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
              <Card title="Detail Kas Keluar (10 Terakhir)">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[10px]">
                    <thead>
                      <tr className="border-b border-slate-100 uppercase font-bold text-slate-400 tracking-widest">
                        <th className="py-2">Tanggal</th>
                        <th className="py-2">Kategori</th>
                        <th className="py-2 text-right">Nominal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data.cashTransactions || []).filter(t => t.type === CashTransactionType.OUT).slice().reverse().slice(0, 10).map(t => (
                        <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors font-medium">
                          <td className="py-3 text-slate-400">{formatDate(t.date)}</td>
                          <td className="py-3 text-slate-600 font-bold">{t.category}</td>
                          <td className="py-3 text-right text-red-500 font-black">{formatRupiah(t.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </motion.div>
        )}

        {activeReportTab === 'monthly_recap' && (
          <motion.div 
            key="monthly_recap"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <Card 
              title="Rekapitulasi Kas Per Bulan"
              action={
                <button 
                  onClick={exportMonthlyRecapExcel}
                  className="px-3 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 no-print"
                >
                  <FileSpreadsheet size={14} />
                  Export Excel
                </button>
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 uppercase text-[10px] font-bold text-slate-400 tracking-widest italic">
                      <th className="py-4">Periode</th>
                      <th className="py-4 text-right">Kas Masuk</th>
                      <th className="py-4 text-right">Kas Keluar</th>
                      <th className="py-4 text-right">Selisih (Net)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthlyRecap.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-slate-400 italic">Belum ada data transaksi kas</td>
                      </tr>
                    ) : monthlyRecap.map((item) => (
                      <tr key={`${item.year}-${item.month}`} className="border-b border-slate-50 hover:bg-slate-50 transition-colors text-xs font-medium">
                        <td className="py-4 font-bold text-slate-700 capitalize">
                          {new Date(parseInt(item.year), parseInt(item.month) - 1).toLocaleString('id-ID', { month: 'long', year: 'numeric' })}
                        </td>
                        <td className="py-4 text-right text-green-600 font-black">{formatRupiah(item.cashIn)}</td>
                        <td className="py-4 text-right text-red-500 font-black">{formatRupiah(item.cashOut)}</td>
                        <td className={cn("py-4 text-right font-black", item.net >= 0 ? "text-primary" : "text-amber-600")}>
                          {item.net >= 0 ? "+" : ""}{formatRupiah(item.net)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        )}

        {activeReportTab === 'profit_loss' && (
          <motion.div 
            key="profit_loss"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <ProfitLossView data={data} addNotification={addNotification} />
          </motion.div>
        )}

        {activeReportTab === 'members' && (
          <motion.div 
            key="members"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <Card 
              title="Rekapitulasi Kolektif Anggota"
              action={
                <div className="flex items-center gap-3 no-print">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input 
                      type="text" 
                      placeholder="Cari anggota..." 
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[10px] focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary w-40"
                    />
                    {memberSearch && (
                      <button 
                        onClick={() => setMemberSearch('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500"
                      >
                        <X size={10} />
                      </button>
                    )}
                  </div>
                  <button 
                    onClick={exportMembersExcel}
                    className="px-3 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <FileSpreadsheet size={14} />
                    Export Excel
                  </button>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 italic">
                      <SortHeader label="Anggota" sortKey="name" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                      <SortHeader label="Pokok" sortKey="pokok" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                      <SortHeader label="Wajib" sortKey="wajib" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                      <SortHeader label="Sukarela" sortKey="sukarela" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} />
                      <SortHeader label="Total Simpanan" sortKey="totalSavings" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} className="text-primary" />
                      <SortHeader label="Sisa Pinjaman" sortKey="loanBalance" currentSortKey={sortConfig.key} direction={sortConfig.direction} onSort={handleSort} className="text-red-500" />
                      <th className="py-4 text-right no-print text-[10px] font-bold uppercase tracking-widest text-slate-400">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSummaries.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400 italic">
                          Anggota tidak ditemukan
                        </td>
                      </tr>
                    ) : filteredSummaries.map((summary) => (
                      <tr key={summary.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors text-xs font-medium group">
                        <td className="py-4">
                          <p className="font-bold text-slate-800">{summary.name}</p>
                          <p className="text-[10px] text-slate-400 font-bold">#{summary.memberNumber}</p>
                        </td>
                        <td className="py-4 text-slate-500">{formatRupiah(summary.pokok)}</td>
                        <td className="py-4 text-slate-500">{formatRupiah(summary.wajib)}</td>
                        <td className="py-4 text-slate-500">{formatRupiah(summary.sukarela)}</td>
                        <td className="py-4">
                          <span className="font-black text-primary">{formatRupiah(summary.totalSavings)}</span>
                        </td>
                        <td className="py-4">
                          <span className={cn("font-black", summary.loanBalance > 0 ? "text-red-500" : "text-slate-300")}>
                            {formatRupiah(summary.loanBalance)}
                          </span>
                        </td>
                        <td className="py-4 text-right no-print">
                          <button 
                            onClick={() => onShowReceipt(summary, summary.name, 'member_recap')}
                            className="p-2 text-slate-300 group-hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                            title="Cetak Struk Rekap"
                          >
                            <Printer size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}


function ProfitLossView({ data, addNotification }: { data: KoperasiData, addNotification: any }) {
  const profitLoss = useMemo(() => {
    const totalInterestInstallments = (data.installments || []).reduce((a, b) => a + b.interestPaid, 0);
    const totalProvisionLoans = (data.loans || []).reduce((a, b) => a + (b.provisionAmount || 0), 0);
    const cashInTransactions = (data.cashTransactions || []).filter(t => t.type === CashTransactionType.IN);
    
    const pendapatanBungaPinjaman = cashInTransactions.filter(t => t.category === CashCategory.PENDAPATAN_BUNGA_PINJAMAN).reduce((a, b) => a + b.amount, 0);
    const pendapatanJasaAdmin = cashInTransactions.filter(t => t.category === CashCategory.PENDAPATAN_JASA_ADMINISTRASI).reduce((a, b) => a + b.amount, 0);
    const pendapatanUsahaWarung = cashInTransactions.filter(t => t.category === CashCategory.PENDAPATAN_HASIL_USAHA_WARUNG).reduce((a, b) => a + b.amount, 0);
    const pendapatanLain = cashInTransactions.filter(t => t.category === CashCategory.PENDAPATAN_LAIN_LAIN).reduce((a, b) => a + b.amount, 0);
    
    const totalPendapatan = totalInterestInstallments + totalProvisionLoans + pendapatanBungaPinjaman + pendapatanJasaAdmin + pendapatanUsahaWarung + pendapatanLain;
    
    const cashOutTransactions = (data.cashTransactions || []).filter(t => t.type === CashTransactionType.OUT);
    const gajiPengurus = cashOutTransactions.filter(t => t.category === CashCategory.GAJI_PENGURUS).reduce((a, b) => a + b.amount, 0);
    const gajiKaryawan = cashOutTransactions.filter(t => t.category === CashCategory.GAJI_KARYAWAN).reduce((a, b) => a + b.amount, 0);
    const biayaOperasional = cashOutTransactions.filter(t => t.category === CashCategory.BIAYA_OPERASIONAL_KANTOR).reduce((a, b) => a + b.amount, 0);
    const biayaAtk = cashOutTransactions.filter(t => t.category === CashCategory.BIAYA_ATK).reduce((a, b) => a + b.amount, 0);
    const biayaPromosi = cashOutTransactions.filter(t => t.category === CashCategory.BIAYA_PROMOSI).reduce((a, b) => a + b.amount, 0);
    const biayaLain = cashOutTransactions.filter(t => t.category === CashCategory.BIAYA_LAIN_LAIN).reduce((a, b) => a + b.amount, 0);
    
    const totalBeban = gajiPengurus + gajiKaryawan + biayaOperasional + biayaAtk + biayaPromosi + biayaLain;
    
    return {
      income: { 
        interest: totalInterestInstallments, 
        provision: totalProvisionLoans, 
        bungaManual: pendapatanBungaPinjaman,
        jasaAdmin: pendapatanJasaAdmin, 
        warung: pendapatanUsahaWarung, 
        lain: pendapatanLain, 
        total: totalPendapatan 
      },
      expenses: { 
        pengurus: gajiPengurus, 
        karyawan: gajiKaryawan, 
        operasional: biayaOperasional, 
        atk: biayaAtk, 
        promosi: biayaPromosi, 
        lain: biayaLain, 
        total: totalBeban 
      },
      netProfit: totalPendapatan - totalBeban
    };
  }, [data]);

  const exportProfitLossExcel = () => {
    const html = `
      <div class="title">LAPORAN PERHITUNGAN LABA RUGI</div>
      <div class="subtitle">Koperasi Konsumen Dana Segar SMKN 10 Garut (Per ${formatDate(new Date().toISOString().split('T')[0])})</div>
      <table>
        <thead>
          <tr style="background-color: #f1f5f9;">
            <th colspan="2" style="font-weight: bold; font-size: 13px; padding: 10px; border: 1px solid #cbd5e1;">PENDAPATAN</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 10px; border: 1px solid #cbd5e1;">Bunga Pinjaman (Auto)</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.income.interest}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #cbd5e1;">Provisi Pinjaman</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.income.provision}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #cbd5e1;">Bunga Pinjaman (Manual)</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.income.bungaManual}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #cbd5e1;">Jasa Administrasi</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.income.jasaAdmin}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #cbd5e1;">Hasil Usaha Warung</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.income.warung}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #cbd5e1;">Pendapatan Lain-lain</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.income.lain}</td>
          </tr>
          <tr style="font-weight: bold; background-color: #f8fafc;">
            <td style="padding: 10px; border: 1px solid #cbd5e1;">TOTAL PENDAPATAN</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.income.total}</td>
          </tr>
          
          <tr>
            <td colspan="2" style="border: none; height: 15px;"></td>
          </tr>
          
          <tr style="background-color: #f1f5f9;">
            <th colspan="2" style="font-weight: bold; font-size: 13px; padding: 10px; border: 1px solid #cbd5e1;">BEBAN BIAYA</th>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #cbd5e1;">Gaji Pengurus</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.expenses.pengurus}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #cbd5e1;">Gaji Karyawan</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.expenses.karyawan}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #cbd5e1;">Operasional Kantor</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.expenses.operasional}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #cbd5e1;">Biaya ATK / Cetak</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.expenses.atk}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #cbd5e1;">Biaya Promosi</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.expenses.promosi}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #cbd5e1;">Biaya Lainnya</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.expenses.lain}</td>
          </tr>
          <tr style="font-weight: bold; background-color: #f8fafc;">
            <td style="padding: 10px; border: 1px solid #cbd5e1;">TOTAL BEBAN</td>
            <td class="num" style="padding: 10px; border: 1px solid #cbd5e1;">${profitLoss.expenses.total}</td>
          </tr>
          
          <tr>
            <td colspan="2" style="border: none; height: 15px;"></td>
          </tr>
          
          <tr style="font-weight: bold; background-color: ${profitLoss.netProfit >= 0 ? '#dcfce7' : '#fee2e2'};">
            <td style="font-size: 13px; padding: 10px; border: 1px solid #cbd5e1;">SISA HASIL USAHA (SHU) / SURPLUS (DEFISIT)</td>
            <td class="num" style="font-size: 13px; padding: 10px; border: 1px solid #cbd5e1; color: ${profitLoss.netProfit >= 0 ? '#15803d' : '#b91c1c'};">${profitLoss.netProfit}</td>
          </tr>
        </tbody>
      </table>
    `;

    exportToExcel(html, `Laba_Rugi_${new Date().toISOString().split('T')[0]}`);
    if (addNotification) {
      addNotification('Berhasil mengunduh Laporan Laba Rugi', 'success');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-10">
      <div className="text-center space-y-2 mb-8 border-b-2 border-slate-100 pb-8 relative">
        <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Perhitungan Laba Rugi</h3>
        <p className="text-primary font-bold uppercase tracking-widest text-xs">Koperasi Konsumen SMKN 10 Garut</p>
        <p className="text-slate-400 font-bold text-[10px] uppercase">Laporan Per {formatDate(new Date().toISOString().split('T')[0])}</p>
        
        <div className="pt-4 flex justify-center no-print">
          <button 
            onClick={exportProfitLossExcel}
            className="px-4 py-2 bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
          >
            <FileSpreadsheet size={14} />
            Export ke Excel
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-green-50 text-green-600 rounded-xl"><TrendingUp size={20} /></div>
            <h3 className="font-black text-slate-800 uppercase tracking-wider">Pendapatan</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm"><span className="text-slate-500 font-medium">Bunga Pinjaman (Auto)</span><span className="font-bold text-slate-700">{formatRupiah(profitLoss.income.interest)}</span></div>
            <div className="flex justify-between items-center text-sm"><span className="text-slate-500 font-medium">Provisi Pinjaman</span><span className="font-bold text-slate-700">{formatRupiah(profitLoss.income.provision)}</span></div>
            <div className="flex justify-between items-center text-sm"><span className="text-slate-500 font-medium">Bunga Pinjaman (Manual)</span><span className="font-bold text-slate-700">{formatRupiah(profitLoss.income.bungaManual)}</span></div>
            <div className="flex justify-between items-center text-sm"><span className="text-slate-500 font-medium">Jasa Administrasi</span><span className="font-bold text-slate-700">{formatRupiah(profitLoss.income.jasaAdmin)}</span></div>
            <div className="flex justify-between items-center text-sm"><span className="text-slate-500 font-medium">Hasil Usaha Warung</span><span className="font-bold text-slate-700">{formatRupiah(profitLoss.income.warung)}</span></div>
            <div className="flex justify-between items-center text-sm"><span className="text-slate-500 font-medium">Pendapatan Lain-lain</span><span className="font-bold text-slate-700">{formatRupiah(profitLoss.income.lain)}</span></div>
            <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
              <span className="font-black text-slate-800 uppercase text-xs tracking-widest">Total Pendapatan</span>
              <span className="font-black text-lg text-green-600">{formatRupiah(profitLoss.income.total)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-red-50 text-red-500 rounded-xl"><TrendingDown size={20} /></div>
            <h3 className="font-black text-slate-800 uppercase tracking-wider">Beban Biaya</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm"><span className="text-slate-500 font-medium">Gaji Pengurus</span><span className="font-bold text-slate-700">{formatRupiah(profitLoss.expenses.pengurus)}</span></div>
            <div className="flex justify-between items-center text-sm"><span className="text-slate-500 font-medium">Gaji Karyawan</span><span className="font-bold text-slate-700">{formatRupiah(profitLoss.expenses.karyawan)}</span></div>
            <div className="flex justify-between items-center text-sm"><span className="text-slate-500 font-medium">Operasional Kantor</span><span className="font-bold text-slate-700">{formatRupiah(profitLoss.expenses.operasional)}</span></div>
            <div className="flex justify-between items-center text-sm"><span className="text-slate-500 font-medium">Biaya ATK / Cetak</span><span className="font-bold text-slate-700">{formatRupiah(profitLoss.expenses.atk)}</span></div>
            <div className="flex justify-between items-center text-sm"><span className="text-slate-500 font-medium">Biaya Promosi</span><span className="font-bold text-slate-700">{formatRupiah(profitLoss.expenses.promosi)}</span></div>
            <div className="flex justify-between items-center text-sm"><span className="text-slate-500 font-medium">Biaya Lainnya</span><span className="font-bold text-slate-700">{formatRupiah(profitLoss.expenses.lain)}</span></div>
            <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
              <span className="font-black text-slate-800 uppercase text-xs tracking-widest">Total Beban</span>
              <span className="font-black text-lg text-red-500">{formatRupiah(profitLoss.expenses.total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className={cn(
        "p-8 rounded-3xl border-2 flex justify-between items-center shadow-lg",
        profitLoss.netProfit >= 0 ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-700"
      )}>
        <div>
          <p className="text-[10px] uppercase font-black tracking-widest opacity-60 mb-1">Sisa Hasil Usaha (SHU)</p>
          <p className="text-2xl font-black">
            {profitLoss.netProfit >= 0 ? 'Surplus / Laba' : 'Defisit / Rugi'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black">{formatRupiah(profitLoss.netProfit)}</p>
        </div>
      </div>
    </motion.div>
  );
}
