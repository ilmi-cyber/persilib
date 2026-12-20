import React, { useMemo } from 'react';
import {
  BookCopy,
  Users,
  ArrowLeftRight,
  BookOpenCheck,
  AlertCircle,
  Clock,
  CheckCircle2,
  Plus,
  ArrowUpRight,
  Camera,
} from 'lucide-react';
import {
  ActivityLog,
  Book,
  NavSection,
  NotificationItem,
  Transaction,
  TransactionStatus,
  User,
  UserRole,
} from '../types/library';
import {
  buildDailyStats,
  buildMonthlyStats,
  formatDateID,
  formatRelativeTime,
  formatRupiah,
  getEffectiveFine,
  getEffectiveTransactionStatus,
} from '../utils/libraryHelpers';
import { BorrowingChart, CategoryDistributionChart } from './Charts';
import { BookCover } from './BookCover';
import { UserAvatar } from './UserAvatar';

interface AdminDashboardProps {
  currentUser: User;
  books: Book[];
  users: User[];
  transactions: Transaction[];
  activities: ActivityLog[];
  notifications: NotificationItem[];
  onNavigate: (section: NavSection) => void;
  onReturnBook: (txId: string) => void;
  onOpenNewBorrow: () => void;
  onOpenAddBook: () => void;
  onSelectBook: (book: Book) => void;
  onOpenAvatarModal: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  books,
  users,
  transactions,
  activities,
  notifications,
  onNavigate,
  onReturnBook,
  onOpenNewBorrow,
  onOpenAddBook,
  onSelectBook,
  onOpenAvatarModal,
}) => {
  const stats = useMemo(() => {
    const totalTitles = books.length;
    const totalCopies = books.reduce((s, b) => s + b.totalStock, 0);
    const totalMembers = users.filter((u) => u.role === UserRole.MEMBER).length;
    const activeMembers = users.filter((u) => u.role === UserRole.MEMBER && u.isActive).length;
    const totalTx = transactions.length;

    let activeBorrowed = 0;
    let overdueCount = 0;
    let activeFineTotal = 0;

    transactions.forEach((tx) => {
      const eff = getEffectiveTransactionStatus(tx);
      if (eff === TransactionStatus.DIPINJAM || eff === TransactionStatus.TERLAMBAT) {
        activeBorrowed++;
      }
      if (eff === TransactionStatus.TERLAMBAT) {
        overdueCount++;
        activeFineTotal += getEffectiveFine(tx);
      }
    });

    return {
      totalTitles,
      totalCopies,
      totalMembers,
      activeMembers,
      totalTx,
      activeBorrowed,
      overdueCount,
      activeFineTotal,
    };
  }, [books, users, transactions]);

  const latestBooks = useMemo(
    () =>
      [...books]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [books]
  );

  const monthlyData = useMemo(() => buildMonthlyStats(transactions, 6), [transactions]);
  const dailyData = useMemo(() => buildDailyStats(transactions, 7), [transactions]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    transactions.forEach((tx) => {
      const book = books.find((b) => b.id === tx.bookId);
      if (book) {
        map.set(book.category, (map.get(book.category) || 0) + 1);
      }
    });
    return Array.from(map.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [transactions, books]);

  const liveTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => new Date(b.borrowDate).getTime() - new Date(a.borrowDate).getTime())
        .slice(0, 6),
    [transactions]
  );

  return (
    <div className="space-y-6">
      {/* Page Header with Pustakawan Portrait */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onOpenAvatarModal}
            title="Ubah foto profil pustakawan"
            className="relative group cursor-pointer shrink-0 rounded-full"
          >
            <UserAvatar user={currentUser} size="lg" />
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#004969] text-white flex items-center justify-center border-2 border-[#F2F6F9] group-hover:bg-[#019B97] transition-colors">
              <Camera className="w-3 h-3" />
            </span>
          </button>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#004969]">
              Ringkasan Perpustakaan
            </h1>
            <p className="text-sm text-[#3D5A6C] mt-0.5">
              Pustakawan: <span className="font-medium text-[#00364F]">{currentUser.name}</span> ·
              Pantau sirkulasi buku, keterlambatan, dan koleksi real-time.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenAddBook}
            className="px-4 py-2 text-xs font-medium text-[#004969] bg-white border border-[#D3DBE2] hover:bg-[#EAF4FF] rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 text-[#3086A4]" />
            Tambah Buku
          </button>
          <button
            type="button"
            onClick={onOpenNewBorrow}
            className="px-4 py-2 text-xs font-medium text-white bg-[#004969] hover:bg-[#00364F] rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeftRight className="w-4 h-4" />
            Catat Peminjaman
          </button>
        </div>
      </div>

      {/* 5 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-[#D3DBE2] rounded-xl p-5">
          <div className="flex items-center justify-between text-[#3D5A6C]">
            <span className="text-xs font-medium">Total Koleksi Buku</span>
            <BookCopy className="w-4 h-4 text-[#3086A4]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#004969]">
            {stats.totalTitles}
          </p>
          <p className="mt-1 text-xs text-[#3D5A6C] font-mono tabular-nums">
            {stats.totalCopies} eksemplar fisik
          </p>
        </div>

        <div className="bg-white border border-[#D3DBE2] rounded-xl p-5">
          <div className="flex items-center justify-between text-[#3D5A6C]">
            <span className="text-xs font-medium">Total Pemustaka</span>
            <Users className="w-4 h-4 text-[#019B97]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#004969]">
            {stats.totalMembers}
          </p>
          <p className="mt-1 text-xs text-[#3D5A6C] font-mono tabular-nums">
            {stats.activeMembers} anggota aktif
          </p>
        </div>

        <div className="bg-white border border-[#D3DBE2] rounded-xl p-5">
          <div className="flex items-center justify-between text-[#3D5A6C]">
            <span className="text-xs font-medium">Total Transaksi</span>
            <ArrowLeftRight className="w-4 h-4 text-[#3086A4]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#004969]">
            {stats.totalTx}
          </p>
          <p className="mt-1 text-xs text-[#3D5A6C]">Seluruh riwayat sirkulasi</p>
        </div>

        <div className="bg-white border border-[#D3DBE2] rounded-xl p-5">
          <div className="flex items-center justify-between text-[#3D5A6C]">
            <span className="text-xs font-medium">Sedang Dipinjam</span>
            <BookOpenCheck className="w-4 h-4 text-[#B45309]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#004969]">
            {stats.activeBorrowed}
          </p>
          <p className="mt-1 text-xs text-[#3D5A6C]">Eksemplar di luar rak</p>
        </div>

        <div className="bg-white border border-[#D3DBE2] rounded-xl p-5">
          <div className="flex items-center justify-between text-[#3D5A6C]">
            <span className="text-xs font-medium">Terlambat</span>
            <AlertCircle className="w-4 h-4 text-[#B91C1C]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#B91C1C]">
            {stats.overdueCount}
          </p>
          <p className="mt-1 text-xs text-[#3D5A6C] font-mono tabular-nums">
            Denda berjalan {formatRupiah(stats.activeFineTotal)}
          </p>
        </div>
      </div>

      {/* Latest Books Highlight */}
      <div className="bg-white border border-[#D3DBE2] rounded-xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#D3DBE2]">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#004969]">
              Koleksi Buku Terbaru
            </h2>
            <p className="text-xs text-[#3D5A6C] mt-0.5">
              5 judul terbaru yang baru ditambahkan ke katalog Ilmie Library
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="text-xs font-medium text-[#3086A4] hover:text-[#004969] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            Semua Koleksi
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {latestBooks.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => onSelectBook(book)}
              className="text-left group cursor-pointer space-y-2.5 focus:outline-none"
            >
              <div className="rounded-lg overflow-hidden border border-[#D3DBE2] transition-transform duration-200 group-hover:-translate-y-0.5">
                <BookCover book={book} size="md" className="!border-0 !rounded-none" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="text-[11px] font-medium text-[#00726F] truncate">{book.category}</p>
                <p className="font-serif text-sm font-semibold text-[#00364F] group-hover:text-[#3086A4] line-clamp-2 leading-snug">
                  {book.title}
                </p>
                <p className="text-[11px] text-[#3D5A6C] truncate">{book.author}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <BorrowingChart monthlyData={monthlyData} dailyData={dailyData} />
        </div>
        <div>
          <CategoryDistributionChart items={categoryBreakdown} />
        </div>
      </div>

      {/* Realtime Monitoring & Due/Overdue Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monitoring Transaksi Realtime */}
        <div className="lg:col-span-2 bg-white border border-[#D3DBE2] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#D3DBE2] flex items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#004969]">
                Monitoring Transaksi Realtime
              </h3>
              <p className="text-xs text-[#3D5A6C] mt-0.5">
                Aliran peminjaman dan pengembalian terbaru di sistem
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="text-xs font-medium text-[#3086A4] hover:text-[#004969] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              Kelola Semua
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#D3DBE2] bg-[#F2F6F9] text-[11px] font-semibold text-[#3D5A6C]">
                  <th className="py-2.5 px-4">Kode</th>
                  <th className="py-2.5 px-4">Buku</th>
                  <th className="py-2.5 px-4">Peminjam</th>
                  <th className="py-2.5 px-4">Jatuh Tempo</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D3DBE2] text-xs">
                {liveTransactions.map((tx) => {
                  const book = books.find((b) => b.id === tx.bookId);
                  const member = users.find((u) => u.id === tx.userId);
                  const status = getEffectiveTransactionStatus(tx);

                  return (
                    <tr key={tx.id} className="hover:bg-[#F2F6F9]/80 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums text-[#3D5A6C] whitespace-nowrap">
                        {tx.transactionCode}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#00364F] max-w-[190px] truncate">
                        {book?.title ?? 'Buku'}
                      </td>
                      <td className="py-3 px-4 text-[#3D5A6C] whitespace-nowrap">
                        {member?.name ?? 'Pemustaka'}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[#3D5A6C] whitespace-nowrap">
                        {formatDateID(tx.dueDate)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            status === TransactionStatus.TERLAMBAT
                              ? 'text-[#B91C1C]'
                              : status === TransactionStatus.DIKEMBALIKAN
                              ? 'text-[#00726F]'
                              : 'text-[#B45309]'
                          }`}
                        >
                          {status === TransactionStatus.TERLAMBAT && (
                            <AlertCircle className="w-3.5 h-3.5" />
                          )}
                          {status === TransactionStatus.DIKEMBALIKAN && (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          {status === TransactionStatus.DIPINJAM && <Clock className="w-3.5 h-3.5" />}
                          {status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {status !== TransactionStatus.DIKEMBALIKAN ? (
                          <button
                            type="button"
                            onClick={() => onReturnBook(tx.id)}
                            className="px-2.5 py-1 text-[11px] font-medium text-[#004969] hover:text-white hover:bg-[#004969] border border-[#3086A4]/50 rounded-md transition-colors cursor-pointer"
                          >
                            Kembalikan
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#3D5A6C]">Selesai</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notifications + Recent Activities Column */}
        <div className="space-y-6">
          {/* Due & Overdue Notifications */}
          <div className="bg-white border border-[#D3DBE2] rounded-xl p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#D3DBE2]">
              <h3 className="font-serif text-base font-semibold text-[#004969]">
                Peringatan Jatuh Tempo
              </h3>
              <span className="font-mono text-xs tabular-nums text-[#B91C1C] font-semibold">
                {notifications.length} aktif
              </span>
            </div>

            {notifications.length === 0 ? (
              <p className="py-6 text-xs text-center text-[#3D5A6C]">
                Semua pinjaman dalam batas waktu aman.
              </p>
            ) : (
              <div className="divide-y divide-[#D3DBE2] mt-2">
                {notifications.slice(0, 4).map((item) => (
                  <div key={item.id} className="py-3 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-[#00364F] leading-snug">
                        {item.bookTitle}
                      </p>
                      <span
                        className={`text-[11px] font-medium shrink-0 ${
                          item.severity === 'overdue' ? 'text-[#B91C1C]' : 'text-[#B45309]'
                        }`}
                      >
                        {item.severity === 'overdue' ? 'Terlambat' : 'Segera Tempo'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#3D5A6C]">
                      {item.memberName} · {item.message}
                    </p>
                    <button
                      type="button"
                      onClick={() => onReturnBook(item.transactionId)}
                      className="text-[11px] font-medium text-[#3086A4] hover:text-[#004969] hover:underline cursor-pointer"
                    >
                      Proses Pengembalian →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Aktivitas Terbaru */}
          <div className="bg-white border border-[#D3DBE2] rounded-xl p-5">
            <div className="pb-3 border-b border-[#D3DBE2]">
              <h3 className="font-serif text-base font-semibold text-[#004969]">
                Aktivitas Terbaru
              </h3>
            </div>
            <div className="divide-y divide-[#D3DBE2] mt-1">
              {activities.slice(0, 5).map((act) => (
                <div key={act.id} className="py-3 space-y-1">
                  <p className="text-xs text-[#00364F] leading-relaxed">{act.description}</p>
                  <div className="flex items-center justify-between text-[11px] text-[#3D5A6C]">
                    <span>{act.actorName}</span>
                    <span className="font-mono tabular-nums">
                      {formatRelativeTime(act.timestamp)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
