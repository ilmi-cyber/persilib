import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { Book } from '../types/library';

interface BookCoverProps {
  book: Pick<Book, 'title' | 'author' | 'category' | 'coverImage' | 'accentTone'>;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const TONE_MAP: Record<Book['accentTone'], { bg: string; spine: string; text: string }> = {
  ocean: { bg: 'bg-[#E8EFF5]', spine: 'bg-[#004969]', text: 'text-[#00364F]' },
  cerulean: { bg: 'bg-[#EAF4FF]', spine: 'bg-[#3086A4]', text: 'text-[#00364F]' },
  turquoise: { bg: 'bg-[#E5F5F4]', spine: 'bg-[#019B97]', text: 'text-[#00364F]' },
  sky: { bg: 'bg-[#EEF6FF]', spine: 'bg-[#5A9BD5]', text: 'text-[#00364F]' },
};

const SIZE_MAP = {
  xs: 'w-10 h-14 rounded',
  sm: 'w-14 h-20 rounded-md',
  md: 'w-full aspect-[3/4] rounded-lg',
  lg: 'w-44 sm:w-52 aspect-[3/4] rounded-xl',
};

export const BookCover: React.FC<BookCoverProps> = ({ book, size = 'md', className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const tone = TONE_MAP[book.accentTone] || TONE_MAP.ocean;

  if (book.coverImage && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden border border-[#D3DBE2] bg-[#E8EFF5] shrink-0 ${SIZE_MAP[size]} ${className}`}
      >
        <img
          src={book.coverImage}
          alt={`Sampul buku ${book.title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden border border-[#D3DBE2] flex flex-col justify-between p-3 shrink-0 ${tone.bg} ${SIZE_MAP[size]} ${className}`}
    >
      <div className={`absolute inset-y-0 left-0 w-1.5 ${tone.spine}`} aria-hidden="true" />
      <div className="pl-2 flex items-center justify-between text-[#3D5A6C]">
        <BookOpen className="w-3.5 h-3.5 opacity-75" />
      </div>
      <div className="pl-2 space-y-1">
        {size !== 'xs' && (
          <>
            <p className={`font-serif font-semibold leading-snug line-clamp-3 text-xs ${tone.text}`}>
              {book.title}
            </p>
            <p className="text-[11px] text-[#3D5A6C] truncate">{book.author}</p>
          </>
        )}
      </div>
    </div>
  );
};
