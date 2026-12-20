import React, { useEffect, useRef, useState } from 'react';
import { Camera, Upload, Trash2, X, CheckCircle2, RotateCcw } from 'lucide-react';
import { User } from '../types/library';
import { UserAvatar } from './UserAvatar';

interface AvatarUploadModalProps {
  isOpen: boolean;
  user: User;
  onClose: () => void;
  onSaveAvatar: (avatarDataUrl: string | undefined) => void;
}

export const AvatarUploadModal: React.FC<AvatarUploadModalProps> = ({
  isOpen,
  user,
  onClose,
  onSaveAvatar,
}) => {
  const [sourceImg, setSourceImg] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetY, setOffsetY] = useState(0); // -40 to 40 (% shift)
  const [offsetX, setOffsetX] = useState(0);
  const [err, setErr] = useState('');
  const [fileName, setFileName] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSourceImg(null);
      setZoom(1);
      setOffsetY(0);
      setOffsetX(0);
      setErr('');
      setFileName('');
      if (fileRef.current) fileRef.current.value = '';
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const lower = file.name.toLowerCase();
    const isExtValid =
      lower.endsWith('.jpg') ||
      lower.endsWith('.jpeg') ||
      lower.endsWith('.png') ||
      lower.endsWith('.webp');

    if (!validTypes.includes(file.type) && !isExtValid) {
      setErr('Format foto harus JPG, JPEG, PNG, atau WebP.');
      e.target.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErr('Ukuran foto maksimal 10 MB.');
      e.target.value = '';
      return;
    }

    setErr('');
    const reader = new FileReader();
    reader.onload = () => {
      setSourceImg(reader.result as string);
      setZoom(1.1);
      setOffsetX(0);
      setOffsetY(-5);
      setFileName(file.name);
    };
    reader.onerror = () => {
      setErr('Gagal membaca file gambar. Coba pilih foto lain.');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!sourceImg) {
      onClose();
      return;
    }

    const img = new window.Image();
    img.onload = () => {
      const size = 320;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // White/mist backdrop in case image has transparency
      ctx.fillStyle = '#EAF4FF';
      ctx.fillRect(0, 0, size, size);

      const minSide = Math.min(img.width, img.height);
      const baseScale = size / minSide;
      const totalScale = baseScale * zoom;
      const drawW = img.width * totalScale;
      const drawH = img.height * totalScale;

      const cx = (size - drawW) / 2 + (offsetX / 100) * size;
      const cy = (size - drawH) / 2 + (offsetY / 100) * size;

      ctx.drawImage(img, cx, cy, drawW, drawH);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      onSaveAvatar(dataUrl);
      onClose();
    };
    img.onerror = () => {
      setErr('Tidak dapat memproses gambar. Silakan pilih file foto lain.');
    };
    img.src = sourceImg;
  };

  const roleLabel = user.role === 'ADMIN' ? 'Pustakawan (Admin)' : 'Pemustaka (Member)';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#00364F]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-modal-title"
    >
      <div className="bg-white border border-[#D3DBE2] rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#D3DBE2] flex items-center justify-between bg-[#F2F6F9]">
          <div>
            <h2 id="avatar-modal-title" className="font-serif text-lg font-semibold text-[#004969]">
              Foto Profil Akun
            </h2>
            <p className="text-[11px] text-[#3D5A6C]">
              {user.name} · {roleLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan foto"
            className="p-1.5 rounded-lg text-[#3D5A6C] hover:bg-[#E8EFF5] hover:text-[#004969] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {err && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]"
            >
              {err}
            </div>
          )}

          {/* Face Framing Preview */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative w-40 h-40 rounded-full overflow-hidden border-2 border-[#3086A4] bg-[#EAF4FF] shadow-inner">
              {sourceImg ? (
                <>
                  <img
                    src={sourceImg}
                    alt="Pratinjau posisi wajah"
                    className="w-full h-full object-cover pointer-events-none select-none"
                    style={{
                      transform: `translate(${offsetX}%, ${offsetY}%) scale(${zoom})`,
                      transformOrigin: 'center center',
                    }}
                  />
                  {/* Subtle face guide oval */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <div className="w-24 h-28 rounded-full border border-dashed border-white/80 shadow-[0_0_0_999px_rgba(0,73,105,0.14)]" />
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <UserAvatar user={user} size="xl" className="!w-full !h-full !text-4xl !border-0" />
                </div>
              )}
            </div>

            <p className="text-[11px] text-[#3D5A6C] text-center max-w-xs leading-relaxed">
              Unggah foto pribadi atau karakter wajah sesuai keinginan. Pastikan{' '}
              <span className="font-semibold text-[#004969]">wajah terlihat jelas</span> di tengah
              bingkai lingkaran.
            </p>
          </div>

          {/* Crop / Position Controls when new image is selected */}
          {sourceImg && (
            <div className="space-y-3 p-4 rounded-xl bg-[#F2F6F9] border border-[#D3DBE2]">
              <div className="flex items-center justify-between text-xs font-medium text-[#004969]">
                <span>Atur Posisi & Perbesaran Wajah</span>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setOffsetX(0);
                    setOffsetY(0);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-[#3086A4] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] text-[#3D5A6C]">
                  <span>Zoom Wajah</span>
                  <span className="font-mono tabular-nums">{Math.round(zoom * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={2.4}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-[#004969] cursor-pointer"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px] text-[#3D5A6C]">
                    <span>Geser Horizontal</span>
                  </div>
                  <input
                    type="range"
                    min={-35}
                    max={35}
                    step={1}
                    value={offsetX}
                    onChange={(e) => setOffsetX(Number(e.target.value))}
                    className="w-full accent-[#004969] cursor-pointer"
                  />
                </label>
                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px] text-[#3D5A6C]">
                    <span>Geser Vertikal</span>
                  </div>
                  <input
                    type="range"
                    min={-35}
                    max={35}
                    step={1}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
                    className="w-full accent-[#004969] cursor-pointer"
                  />
                </label>
              </div>
              {fileName && (
                <p className="text-[11px] text-[#3D5A6C] truncate">File: {fileName}</p>
              )}
            </div>
          )}

          {/* Hidden File Input */}
          <input
            ref={fileRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-4 py-2 text-xs font-medium text-[#004969] bg-[#EAF4FF] hover:bg-[#D8ECFF] border border-[#B1D8FF] rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              {sourceImg ? <Upload className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
              {sourceImg ? 'Pilih Foto Lain' : 'Pilih Foto Wajah (JPG/PNG)'}
            </button>

            {(user.avatarUrl || sourceImg) && (
              <button
                type="button"
                onClick={() => {
                  onSaveAvatar(undefined);
                  onClose();
                }}
                className="px-3 py-2 text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Foto
              </button>
            )}
          </div>

          <div className="pt-3 border-t border-[#D3DBE2] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#3D5A6C] bg-[#E8EFF5] hover:bg-[#DDDEE2] rounded-lg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={!sourceImg}
              onClick={handleSave}
              className="px-4 py-2 text-xs font-medium text-white bg-[#004969] hover:bg-[#00364F] disabled:opacity-40 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Simpan Foto Profil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
