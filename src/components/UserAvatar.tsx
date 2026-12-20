import React, { useState } from 'react';
import { User } from '../types/library';

interface UserAvatarProps {
  user: Pick<User, 'name' | 'avatarUrl' | 'role'>;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-7 h-7 text-[10px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const UserAvatar: React.FC<UserAvatarProps> = ({ user, size = 'sm', className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const isDefaultPortrait =
    user.avatarUrl === '/assets/aistudio/WhatsApp_Image_2026-08-04_at_3.12.27_PM_b50656db.jpeg';

  if (user.avatarUrl && !imgFailed) {
    return (
      <div
        className={`relative rounded-full overflow-hidden border border-[#B1D8FF] bg-[#EAF4FF] shrink-0 ${SIZE_MAP[size]} ${className}`}
      >
        <img
          src={user.avatarUrl}
          alt={`Foto profil ${user.name}`}
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover ${
            isDefaultPortrait ? 'scale-[2.25]' : 'object-center'
          }`}
          style={
            isDefaultPortrait
              ? { objectPosition: '46% 31%', transformOrigin: '46% 31%' }
              : undefined
          }
        />
      </div>
    );
  }

  const isAdmin = user.role === 'ADMIN';
  return (
    <div
      aria-label={`Inisial ${user.name}`}
      className={`rounded-full flex items-center justify-center font-semibold shrink-0 border ${
        isAdmin
          ? 'bg-[#004969] text-[#EAF4FF] border-[#3086A4]/50'
          : 'bg-[#E5F5F4] text-[#004969] border-[#019B97]/40'
      } ${SIZE_MAP[size]} ${className}`}
    >
      {getInitials(user.name)}
    </div>
  );
};
