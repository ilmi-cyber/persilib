import React, { useMemo } from 'react';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  CalendarClock,
  RotateCcw,
  Camera,
  ArrowUpRight,
} from 'lucide-react';
import {
  Book,
  NavSection,
  NotificationItem,
  Transaction,
  TransactionStatus,
  User,
} from '../types/library';
import {
  buildDailyStats,
  buildMonthlyStats,
  computeDaysOverdue,
  formatDateID,
  formatRupiah,
  getEffectiveFine,
  getEffectiveTransactionStatus,
} from '../utils/libraryHelpers';
import { BookCover } from './BookCover';
import { BorrowingChart, CategoryDistributionChart } from './Charts';
import { UserAvatar } from './UserAvatar';

interface MemberDashboardProps {
  currentUser: User;
  books: Book[];
  transactions: Transaction[];
  notifications: NotificationItem[];
  onNavigate: (section: NavSection) => void;
  onReturnBook: (txId: string) => void;
  onExtendBook: (txId: string) => void;
  onSelectBook: (book: Book) => void;
  onOpenAvatarModal: () => void;
}

export const MemberDashboard: React.FC<MemberDashboardProps> = ({
  currentUser,
  books,
  transactions,
  notifications,
  onNavigate,
  onReturnBook,
  onExtendBook,
  onSelectBook,
  onOpenAvatarModal,
}) => {
  const myTransactions = useMemo(
    () => transactions.filter((t) => t.userId === currentUser.id),
    [transactions, currentUser.id]
  );

  const activeLoans = useMemo(
    () =>
      myTransactions
        .filter((t) => !t.returnDate && t.status !== TransactionStatus.DIKEMBALIKAN)
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    [myTransactions]
  );

  const latestBooks = useMemo(
    () =>
      [...books]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [books]
  );

  const returnedCount = useMemo(
    () =>
      myTransactions.filter((t) => t.returnDate || t.status === TransactionStatus.DIKEMBALIKAN)
        .length,
    [myTransactions]
  );

  const totalPendingFine = useMemo(
    () => activeLoans.reduce((sum, tx) => sum + getEffectiveFine(tx), 0),
    [activeLoans]
  );

  const nearestDue = activeLoans[0] ?? null;

  const myNotifications = useMemo(
    () => notifications.filter((n) => n.userId === currentUser.id),
    [notifications, currentUser.id]
  );

  const monthlyData = useMemo(
    () => buildMonthlyStats(transactions, 6, currentUser.id),
    [transactions, currentUser.id]
  );
  const dailyData = useMemo(
    () => buildDailyStats(transactions, 7, currentUser.id),
    [transactions, currentUser.id]
  );

  const myCategories = useMemo(() => {
    const map = new Map<string, number>();
    myTransactions.forEach((tx) => {
      const book = books.find((b) => b.id === tx.bookId);
      if (book) {
        map.set(book.category, (map.get(book.category) || 0) + 1);
      }
    });
    return Array.from(map.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);
  }, [myTransactions, books]);

  return (
    <div className="space-y-6">
      {/* Header with clickable User Avatar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onOpenAvatarModal}
            title="Ubah foto wajah profil"
            className="relative group cursor-pointer shrink-0 rounded-full"
          >
            <UserAvatar user={currentUser} size="lg" />
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#004969] text-white flex items-center justify-center border-2 border-[#F2F6F9] group-hover:bg-[#019B97] transition-colors">
              <Camera className="w-3 h-3" />
            </span>
          </button>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#004969]">
              Halo, {currentUser.name}
            </h1>
            <p className="text-sm text-[#3D5A6C] mt-0.5">
              ID Pemustaka <span className="font-mono">{currentUser.memberCode}</span> · Kelola
              buku pinjaman, tenggat waktu, dan statistik baca Anda.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="px-4 py-2 text-xs font-medium text-white bg-[#004969] hover:bg-[#00364F] rounded-lg inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Search className="w-4 h-4" />
          Jelajahi Katalog Buku
        </button>
      </div>

      {/* Member Notifications Banner */}
      {myNotifications.length > 0 && (
        <div className="bg-white border border-[#D3DBE2] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#004969]">
            <AlertTriangle className="w-4 h-4 text-[#B45309]" />
            Pengingat Jatuh Tempo & Keterlambatan ({myNotifications.length})
          </div>
          <div className="divide-y divide-[#D3DBE2]">
            {myNotifications.map((notif) => (
              <div
                key={notif.id}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div>
                  <p className="text-xs font-semibold text-[#00364F]">{notif.bookTitle}</p>
                  <p
                    className={`text-xs mt-0.5 ${
                      notif.severity === 'overdue' ? 'text-[#B91C1C]' : 'text-[#B45309]'
                    }`}
                  >
                    {notif.message}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {notif.severity === 'due_soon' && (
                    <button
                      type="button"
                      onClick={() => onExtendBook(notif.transactionId)}
                      className="px-3 py-1.5 text-xs font-medium text-[#004969] bg-[#E8EFF5] hover:bg-[#DDDEE2] rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      Perpanjang +7 Hari
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onReturnBook(notif.transactionId)}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-[#004969] hover:bg-[#00364F] rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    Kembalikan Sekarang
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Personal KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#D3DBE2] rounded-xl p-5">
          <div className="flex items-center justify-between text-[#3D5A6C]">
            <span className="text-xs font-medium">Sedang Dipinjam</span>
            <BookOpen className="w-4 h-4 text-[#3086A4]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#004969]">
            {activeLoans.length} / 5
          </p>
          <p className="mt-1 text-xs text-[#3D5A6C]">Batas kuota peminjaman aktif</p>
        </div>

        <div className="bg-white border border-[#D3DBE2] rounded-xl p-5">
          <div className="flex items-center justify-between text-[#3D5A6C]">
            <span className="text-xs font-medium">Jatuh Tempo Terdekat</span>
            <Clock className="w-4 h-4 text-[#B45309]" />
          </div>
          <p className="mt-3 font-mono text-xl font-semibold tabular-nums text-[#004969]">
            {nearestDue ? formatDateID(nearestDue.dueDate) : 'Tidak ada'}
          </p>
          <p className="mt-1 text-xs text-[#3D5A6C] truncate">
            {nearestDue
              ? books.find((b) => b.id === nearestDue.bookId)?.title || 'Buku'
              : 'Belum ada pinjaman aktif'}
          </p>
        </div>

        <div className="bg-white border border-[#D3DBE2] rounded-xl p-5">
          <div className="flex items-center justify-between text-[#3D5A6C]">
            <span className="text-xs font-medium">Total Riwayat Selesai</span>
            <CheckCircle2 className="w-4 h-4 text-[#019B97]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#004969]">
            {returnedCount}
          </p>
          <p className="mt-1 text-xs text-[#3D5A6C]">Buku telah dikembalikan</p>
        </div>

        <div className="bg-white border border-[#D3DBE2] rounded-xl p-5">
          <div className="flex items-center justify-between text-[#3D5A6C]">
            <span className="text-xs font-medium">Estimasi Denda Aktif</span>
            <AlertTriangle
              className={`w-4 h-4 ${totalPendingFine > 0 ? 'text-[#B91C1C]' : 'text-[#019B97]'}`}
            />
          </div>
          <p
            className={`mt-3 font-mono text-2xl font-semibold tabular-nums ${
              totalPendingFine > 0 ? 'text-[#B91C1C]' : 'text-[#004969]'
            }`}
          >
            {formatRupiah(totalPendingFine)}
          </p>
          <p className="mt-1 text-xs text-[#3D5A6C]">
            {totalPendingFine > 0
              ? 'Segera kembalikan buku terlambat'
              : 'Bebas denda keterlambatan'}
          </p>
        </div>
      </div>

      {/* Latest Books Showcase */}
      <div className="bg-white border border-[#D3DBE2] rounded-xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#D3DBE2]">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#004969]">
              Koleksi Buku Terbaru
            </h2>
            <p className="text-xs text-[#3D5A6C] mt-0.5">
              Rekomendasi koleksi terbaru yang siap Anda pinjam hari ini
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="text-xs font-medium text-[#3086A4] hover:text-[#004969] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            Lihat Katalog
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

      {/* Active Borrowed Books List */}
      <div className="bg-white border border-[#D3DBE2] rounded-xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#D3DBE2]">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#004969]">
              Buku yang Sedang Dipinjam
            </h2>
            <p className="text-xs text-[#3D5A6C] mt-0.5">
              Pantau sisa masa pinjam dan lakukan pengembalian atau perpanjangan
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className="text-xs font-medium text-[#3086A4] hover:underline cursor-pointer whitespace-nowrap"
          >
            Lihat Semua Riwayat →
          </button>
        </div>

        {activeLoans.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-sm text-[#3D5A6C]">Anda belum meminjam buku saat ini.</p>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="px-4 py-2 text-xs font-medium text-white bg-[#004969] hover:bg-[#00364F] rounded-lg cursor-pointer"
            >
              Cari Buku untuk Dipinjam
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#D3DBE2] mt-2">
            {activeLoans.map((tx) => {
              const book = books.find((b) => b.id === tx.bookId);
              if (!book) return null;
              const status = getEffectiveTransactionStatus(tx);
              const overdueDays = computeDaysOverdue(tx.dueDate);
              const fine = getEffectiveFine(tx);

              return (
                <div
                  key={tx.id}
                  className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => onSelectBook(book)}
                      className="cursor-pointer shrink-0"
                    >
                      <BookCover book={book} size="sm" />
                    </button>
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs text-[#00726F] font-medium">{book.category}</p>
                      <button
                        type="button"
                        onClick={() => onSelectBook(book)}
                        className="text-left font-serif text-base font-semibold text-[#004969] hover:text-[#3086A4] cursor-pointer block truncate"
                      >
                        {book.title}
                      </button>
                      <p className="text-xs text-[#3D5A6C]">
                        {book.author} · <span className="font-mono">{tx.transactionCode}</span>
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs pt-1 font-mono tabular-nums">
                        <span className="text-[#3D5A6C]">
                          Pinjam: {formatDateID(tx.borrowDate)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            status === TransactionStatus.TERLAMBAT
                              ? 'text-[#B91C1C] font-semibold'
                              : overdueDays >= -2
                              ? 'text-[#B45309] font-semibold'
                              : 'text-[#00364F]'
                          }
                        >
                          Jatuh Tempo: {formatDateID(tx.dueDate)}
                          {overdueDays > 0
                            ? ` (Terlambat ${overdueDays} hari · ${formatRupiah(fine)})`
                            : overdueDays === 0
                            ? ' (Hari ini)'
                            : ` (${Math.abs(overdueDays)} hari lagi)`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    {status !== TransactionStatus.TERLAMBAT && tx.extendedCount < 2 && (
                      <button
                        type="button"
                        onClick={() => onExtendBook(tx.id)}
                        className="px-3 py-2 text-xs font-medium text-[#004969] bg-[#E8EFF5] hover:bg-[#DDDEE2] rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <CalendarClock className="w-3.5 h-3.5" />
                        Perpanjang
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onReturnBook(tx.id)}
                      className="px-3.5 py-2 text-xs font-medium text-white bg-[#004969] hover:bg-[#00364F] rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Kembalikan
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Member Statistics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <BorrowingChart
            monthlyData={monthlyData}
            dailyData={dailyData}
            title="Statistik Peminjaman Saya"
            subtitle="Tren aktivitas membaca dan pengembalian Anda"
          />
        </div>
        <div>
          <CategoryDistributionChart items={myCategories} title="Minat Kategori Bacaan" />
        </div>
      </div>
    </div>
  );
};
