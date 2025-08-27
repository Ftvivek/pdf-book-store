// src/components/BookCard.tsx
import React from 'react';
import type { Book } from '../types';

interface BookCardProps {
  book: Book;
  className?: string; // Optional className for layout adjustments
  onClick: () => void;
}

const BookCard: React.FC<BookCardProps> = ({ book, className = '', onClick }) => {
  return (
    <div 
      className={`bg-gray-800 rounded-lg shadow-lg overflow-hidden cursor-pointer transform hover:-translate-y-1 transition-transform duration-200 ${className}`}
      onClick={onClick}
    >
      <img src={book.coverImage} alt={book.title} className="w-full h-48 object-cover" />
      <div className="p-3">
        <h3 className="font-bold text-md text-white truncate">{book.title}</h3>
        <p className="text-sm text-green-400 font-semibold mt-1">₹{book.price.toFixed(2)}</p>
      </div>
    </div>
  );
};

export default BookCard;