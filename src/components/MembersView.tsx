import React, { useMemo, useRef, useState } from 'react';
import { Search, UserPlus, X, Camera } from 'lucide-react';
import { Transaction, User, UserRole } from '../types/library';
import { formatDateID } from '../utils/libraryHelpers';
import { UserAvatar } from './UserAvatar';

interface MembersViewProps {
  users: User[];
  transactions: Transaction[];
  onToggleMemberStatus: (userId: string) => void;
  onUpdateMemberAvatar: (userId: string, avatarUrl: string | undefined) => void;
  onOpenAvatarForUser: (user: User) => void;
  onAddMember: (payload: {
    name: string;
    email: string;
    affiliation: string;
    phone: string;
    password: string;
    avatarUrl?: string;
  }) => { ok: boolean; message?: string };
}

export const MembersView: React.FC<MembersViewProps> = ({
  users,
  transactions,
  onToggleMemberStatus,
  onOpenAvatarForUser,
  onAddMember,
}) => {
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [affiliation, setAffiliation] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('member123');
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);
  const [avatarName, setAvatarName] = useState('');
  const [err, setErr] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const members = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users
      .filter((u) => u.role === UserRole.MEMBER)
      .filter(
        (u) =>
          !q ||
          u.name.toLowerCase().includes(q) ||
          u.memberCode.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.affiliation.toLowerCase().includes(q)
      );
  }, [users, search]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const lower = file.name.toLowerCase();
    const ok =
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      lower.endsWith('.jpg') ||
      lower.endsWith('.jpeg') ||
      lower.endsWith('.png') ||
      lower.endsWith('.webp');
    if (!ok) {
      setErr('Format foto harus JPG, PNG, atau WebP.');
      e.target.value = '';
      return;
    }
    setErr('');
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
          setAvatarPreview(canvas.toDataURL('image/jpeg', 0.85));
        }
        setAvatarName(file.name);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (!name.trim() || !email.trim()) {
      setErr('Nama dan email wajib diisi.');
      return;
    }
    const res = onAddMember({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      affiliation: affiliation.trim() || 'Anggota Umum',
      phone: phone.trim() || '-',
      password: password.trim() || 'member123',
      avatarUrl: avatarPreview,
    });
    if (!res.ok) {
      setErr(res.message || 'Gagal menambah anggota.');
      return;
    }
    setName('');
    setEmail('');
    setAffiliation('');
    setPhone('');
    setAvatarPreview(undefined);
    setAvatarName('');
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#004969]">
            Direktori Pemustaka
          </h1>
          <p className="text-sm text-[#3D5A6C] mt-1">
            Kelola keanggotaan pemustaka, foto profil wajah, status aktif, dan beban pinjaman.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2.5 text-xs font-medium text-white bg-[#004969] hover:bg-[#00364F] rounded-lg inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Daftarkan Pemustaka
        </button>
      </div>

      <div className="bg-white border border-[#D3DBE2] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#3D5A6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, ID pemustaka, email, atau fakultas..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4]"
          />
        </div>
        <p className="text-xs text-[#3D5A6C] font-mono tabular-nums">
          Total: {members.length} pemustaka
        </p>
      </div>

      <div className="bg-white border border-[#D3DBE2] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D3DBE2] bg-[#F2F6F9] text-[11px] font-semibold text-[#3D5A6C]">
                <th className="py-3 px-4">ID Pemustaka</th>
                <th className="py-3 px-4">Foto & Nama</th>
                <th className="py-3 px-4">Afiliasi</th>
                <th className="py-3 px-4">Bergabung</th>
                <th className="py-3 px-4 text-right">Pinjam Aktif</th>
                <th className="py-3 px-4 text-right">Total Riwayat</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D3DBE2] text-xs">
              {members.map((m) => {
                const mTxs = transactions.filter((t) => t.userId === m.id);
                const activeCount = mTxs.filter((t) => !t.returnDate).length;

                return (
                  <tr key={m.id} className="hover:bg-[#F2F6F9]/80">
                    <td className="py-3.5 px-4 font-mono tabular-nums text-[#3D5A6C] whitespace-nowrap">
                      {m.memberCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onOpenAvatarForUser(m)}
                          title={`Ubah foto profil ${m.name}`}
                          className="relative group cursor-pointer shrink-0 rounded-full"
                        >
                          <UserAvatar user={m} size="sm" />
                          <span className="absolute inset-0 rounded-full bg-[#004969]/55 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                            <Camera className="w-3.5 h-3.5" />
                          </span>
                        </button>
                        <div className="min-w-0">
                          <p className="font-medium text-[#00364F]">{m.name}</p>
                          <p className="text-[11px] text-[#3D5A6C]">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#3D5A6C]">{m.affiliation}</td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-[#3D5A6C] whitespace-nowrap">
                      {formatDateID(m.joinedAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#004969]">
                      {activeCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#3D5A6C]">
                      {mTxs.length}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`font-medium ${
                          m.isActive ? 'text-[#00726F]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {m.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenAvatarForUser(m)}
                          className="px-2.5 py-1 text-[11px] font-medium text-[#3086A4] hover:bg-[#EAF4FF] rounded cursor-pointer"
                        >
                          Foto
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleMemberStatus(m.id)}
                          className="px-2.5 py-1 text-[11px] font-medium text-[#004969] bg-[#E8EFF5] hover:bg-[#DDDEE2] rounded cursor-pointer"
                        >
                          {m.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#00364F]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#D3DBE2] rounded-2xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#D3DBE2]">
              <h2 className="font-serif text-lg font-semibold text-[#004969]">
                Daftarkan Pemustaka Baru
              </h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-1.5 rounded-lg text-[#3D5A6C] hover:bg-[#E8EFF5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-3.5">
              {err && (
                <div className="p-2.5 rounded-lg bg-[#FEF2F2] text-xs text-[#991B1B]">{err}</div>
              )}

              {/* Avatar upload */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F2F6F9] border border-[#D3DBE2]">
                <input
                  ref={fileRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-full overflow-hidden border border-[#3086A4]/50 bg-[#EAF4FF] flex items-center justify-center shrink-0">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Pratinjau foto pemustaka"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Camera className="w-4 h-4 text-[#3086A4]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="text-xs font-semibold text-[#004969] hover:underline cursor-pointer"
                  >
                    {avatarPreview ? 'Ganti Foto Wajah' : 'Upload Foto Pribadi / Karakter'}
                  </button>
                  <p className="text-[11px] text-[#3D5A6C] truncate">
                    {avatarName || 'Pastikan wajah terlihat jelas (JPG/PNG)'}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#00364F] mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#00364F] mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#00364F] mb-1">
                  Fakultas / Instansi
                </label>
                <input
                  type="text"
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#00364F] mb-1">Telepon</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#00364F] mb-1">
                    Sandi Awal
                  </label>
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F2F6F9] border border-[#D3DBE2] rounded-lg focus:outline-none focus:border-[#3086A4]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#D3DBE2] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#3D5A6C] bg-[#E8EFF5] rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#004969] hover:bg-[#00364F] rounded-lg cursor-pointer"
                >
                  Simpan Pemustaka
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
