import React, { useRef, useState } from 'react';
import {
  BookMarked,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  Camera,
  X,
} from 'lucide-react';
import { Book, UserRole } from '../types/library';
import { BookCover } from './BookCover';

interface AuthViewProps {
  onLogin: (email: string, password: string) => { ok: boolean; message?: string };
  onRegister: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    affiliation: string;
    phone: string;
    avatarUrl?: string;
  }) => { ok: boolean; message?: string };
  totalBooks: number;
  totalMembers: number;
  latestBooks: Book[];
}

export const AuthView: React.FC<AuthViewProps> = ({
  onLogin,
  onRegister,
  totalBooks,
  totalMembers,
  latestBooks,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [previewBook, setPreviewBook] = useState<Book | null>(null);

  // Login fields (clean, no pre-filled demo credentials)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>(UserRole.MEMBER);
  const [regAffiliation, setRegAffiliation] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAvatar, setRegAvatar] = useState<string | undefined>(undefined);
  const [regAvatarName, setRegAvatarName] = useState('');
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const lower = file.name.toLowerCase();
    const extOk =
      lower.endsWith('.jpg') ||
      lower.endsWith('.jpeg') ||
      lower.endsWith('.png') ||
      lower.endsWith('.webp');
    if (!validTypes.includes(file.type) && !extOk) {
      setError('Format foto profil harus JPG, PNG, atau WebP.');
      e.target.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran foto profil maksimal 10 MB.');
      e.target.value = '';
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const size = 280;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#EAF4FF';
          ctx.fillRect(0, 0, size, size);
          const minSide = Math.min(img.width, img.height);
          const scale = size / minSide;
          const dw = img.width * scale;
          const dh = img.height * scale;
          ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
          setRegAvatar(canvas.toDataURL('image/jpeg', 0.85));
        } else {
          setRegAvatar(reader.result as string);
        }
        setRegAvatarName(file.name);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Mohon masukkan email dan kata sandi.');
      return;
    }
    const res = onLogin(email.trim(), password);
    if (!res.ok) {
      setError(res.message || 'Email atau kata sandi tidak cocok.');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!regName.trim() || !regEmail.trim() || regPassword.length < 6) {
      setError('Nama, email valid, dan kata sandi minimal 6 karakter wajib diisi.');
      return;
    }
    const res = onRegister({
      name: regName.trim(),
      email: regEmail.trim().toLowerCase(),
      password: regPassword,
      role: regRole,
      affiliation: regAffiliation.trim() || 'Anggota Umum',
      phone: regPhone.trim() || '-',
      avatarUrl: regAvatar,
    });
    if (!res.ok) {
      setError(res.message || 'Pendaftaran gagal.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F6F9] text-[#00364F] flex flex-col lg:flex-row">
      {/* Left Ocean Editorial Showcase with Latest Books */}
      <div className="lg:w-[54%] bg-[#004969] text-[#F2F6F9] p-8 sm:p-10 lg:p-12 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#019B97] flex items-center justify-center text-white shrink-0">
              <BookMarked className="w-5 h-5" />
            </div>
            <span className="font-serif text-2xl font-semibold tracking-tight text-white">
              Ilmie Library
            </span>
          </div>

          <div className="mt-10 max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#B1D8FF]">
              Sistem Manajemen Perpustakaan Digital
            </p>
            <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold leading-tight text-white">
              Jelajahi koleksi terbaru dan kelola sirkulasi baca dalam satu ruang.
            </h1>
            <p className="mt-3.5 text-sm text-[#DCEBF5] leading-relaxed">
              Ruang digital modern bagi pemustaka dan pustakawan untuk meminjam buku, memantau
              jatuh tempo secara real-time, serta mengekspor laporan PDF dan Excel.
            </p>
          </div>

          {/* 5 Latest Books Showcase */}
          <div className="mt-9">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-xs font-semibold tracking-wide text-[#B1D8FF]">
                Koleksi Buku Terbaru
              </h2>
              <span className="text-[11px] text-[#C5DCEB]">
                Klik sampul untuk melihat sinopsis
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {latestBooks.slice(0, 5).map((book) => (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => setPreviewBook(book)}
                  className="text-left group cursor-pointer space-y-2 focus:outline-none"
                >
                  <div className="aspect-[3/4] rounded-lg overflow-hidden border border-[#B1D8FF]/30 bg-[#00364F] transition-transform duration-200 group-hover:-translate-y-1">
                    <BookCover
                      book={book}
                      size="md"
                      className="!border-0 !rounded-none !w-full !h-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white leading-snug line-clamp-2 group-hover:text-[#B1D8FF] transition-colors">
                      {book.title}
                    </p>
                    <p className="text-[11px] text-[#C5DCEB] truncate mt-0.5">{book.author}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-wrap items-center gap-8 text-sm">
          <div>
            <p className="font-mono text-2xl font-semibold tabular-nums text-white">{totalBooks}</p>
            <p className="text-xs text-[#C5DCEB]">Judul Koleksi Terkurasi</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold tabular-nums text-white">{totalMembers}</p>
            <p className="text-xs text-[#C5DCEB]">Pemustaka Terdaftar</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#B1D8FF]">
              PDF / XLSX
            </p>
            <p className="text-xs text-[#C5DCEB]">Ekspor Laporan Otomatis</p>
          </div>
        </div>
      </div>

      {/* Right Auth Form Panel (No Quick Demo Block) */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-12">
        <div className="w-full max-w-md">
          <div className="bg-white border border-[#D3DBE2] rounded-2xl p-6 sm:p-8 shadow-xs">
            {/* Mode Tabs */}
            <div className="flex items-center gap-1 p-1 bg-[#E8EFF5] rounded-lg border border-[#D3DBE2]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white text-[#004969] shadow-xs'
                    : 'text-[#3D5A6C] hover:text-[#004969]'
                }`}
              >
                Masuk Akun
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white text-[#004969] shadow-xs'
                    : 'text-[#3D5A6C] hover:text-[#004969]'
                }`}
              >
                Daftar Baru
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 px-3.5 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]"
              >
                {error}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#004969]">
                    Selamat Datang di Ilmie Library
                  </h2>
                  <p className="text-xs text-[#3D5A6C] mt-1">
                    Masuk sebagai Pustakawan (Admin) atau Pemustaka (Member) menggunakan akun Anda.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#00364F] mb-1.5">
                    Alamat Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@ilmie.id"
                    autoComplete="email"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4] text-[#00364F]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#00364F] mb-1.5">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      autoComplete="current-password"
                      className="w-full px-3.5 py-2.5 pr-10 text-sm bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4] text-[#00364F]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3D5A6C] hover:text-[#004969] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-[#004969] hover:bg-[#00364F] text-white text-sm font-medium rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  Masuk ke Perpustakaan
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-3.5">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#004969]">
                    Registrasi Akun Baru
                  </h2>
                  <p className="text-xs text-[#3D5A6C] mt-1">
                    Buat akun Pemustaka (Member) atau Pustakawan (Admin) dan unggah foto wajah
                    Anda.
                  </p>
                </div>

                {/* Role Selection */}
                <div>
                  <label className="block text-xs font-medium text-[#00364F] mb-1">
                    Peran Akun
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRegRole(UserRole.MEMBER)}
                      className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                        regRole === UserRole.MEMBER
                          ? 'bg-[#E5F5F4] border-[#019B97] text-[#004969]'
                          : 'bg-[#F2F6F9] border-[#D3DBE2] text-[#3D5A6C]'
                      }`}
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Pemustaka
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegRole(UserRole.ADMIN)}
                      className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                        regRole === UserRole.ADMIN
                          ? 'bg-[#EAF4FF] border-[#3086A4] text-[#004969]'
                          : 'bg-[#F2F6F9] border-[#D3DBE2] text-[#3D5A6C]'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Pustakawan
                    </button>
                  </div>
                </div>

                {/* Optional Face / Character Avatar Upload */}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F2F6F9] border border-[#D3DBE2]">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={handleAvatarFile}
                    className="hidden"
                  />
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-[#3086A4]/50 bg-[#EAF4FF] flex items-center justify-center shrink-0">
                    {regAvatar ? (
                      <img
                        src={regAvatar}
                        alt="Pratinjau foto profil"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Camera className="w-4 h-4 text-[#3086A4]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        className="text-xs font-semibold text-[#004969] hover:text-[#3086A4] hover:underline cursor-pointer"
                      >
                        {regAvatar ? 'Ganti Foto Wajah' : 'Upload Foto Pribadi / Karakter'}
                      </button>
                      {regAvatar && (
                        <button
                          type="button"
                          onClick={() => {
                            setRegAvatar(undefined);
                            setRegAvatarName('');
                            if (avatarInputRef.current) avatarInputRef.current.value = '';
                          }}
                          className="text-[11px] text-[#B91C1C] hover:underline cursor-pointer"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-[#3D5A6C] truncate">
                      {regAvatarName || 'Pastikan wajah terlihat jelas (JPG/PNG/WebP)'}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#00364F] mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Contoh: Rania Putri"
                    className="w-full px-3.5 py-2 text-sm bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#00364F] mb-1">Email</label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="rania@ilmie.id"
                      className="w-full px-3.5 py-2 text-sm bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#00364F] mb-1">
                      Kata Sandi
                    </label>
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Min. 6 karakter"
                      className="w-full px-3.5 py-2 text-sm bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#00364F] mb-1">
                      Instansi / Jurusan
                    </label>
                    <input
                      type="text"
                      value={regAffiliation}
                      onChange={(e) => setRegAffiliation(e.target.value)}
                      placeholder="Fakultas / Profesi"
                      className="w-full px-3.5 py-2 text-sm bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#00364F] mb-1">
                      No. Telepon
                    </label>
                    <input
                      type="text"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="0812-xxxx-xxxx"
                      className="w-full px-3.5 py-2 text-sm bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-[#004969] hover:bg-[#00364F] text-white text-sm font-medium rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  Daftar & Masuk
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Book Synopsis Preview Modal on First Screen */}
      {previewBook && (
        <div
          className="fixed inset-0 z-50 bg-[#00364F]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#D3DBE2] rounded-2xl w-full max-w-xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#D3DBE2] flex items-center justify-between bg-[#F2F6F9]">
              <p className="text-xs font-medium text-[#3086A4]">Pratinjau Koleksi Terbaru</p>
              <button
                type="button"
                onClick={() => setPreviewBook(null)}
                aria-label="Tutup pratinjau buku"
                className="p-1.5 rounded-lg text-[#3D5A6C] hover:bg-[#E8EFF5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex flex-col sm:flex-row gap-5">
              <BookCover book={previewBook} size="lg" className="mx-auto sm:mx-0" />
              <div className="space-y-3 min-w-0">
                <div>
                  <p className="text-xs font-medium text-[#00726F]">{previewBook.category}</p>
                  <h3 className="font-serif text-xl font-semibold text-[#004969] mt-0.5 leading-snug">
                    {previewBook.title}
                  </h3>
                  <p className="text-xs text-[#3D5A6C] mt-1">
                    Oleh <span className="font-semibold text-[#00364F]">{previewBook.author}</span>
                  </p>
                </div>
                <p className="text-xs text-[#00364F] leading-relaxed">{previewBook.description}</p>
                <div className="pt-2 border-t border-[#D3DBE2] flex flex-wrap items-center gap-3 text-[11px] font-mono text-[#3D5A6C]">
                  <span>{previewBook.publisher}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Stok {previewBook.availableStock}/{previewBook.totalStock}
                  </span>
                </div>
                <p className="text-[11px] text-[#3086A4] font-medium">
                  Masuk atau daftar akun untuk meminjam buku ini.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
