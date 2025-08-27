// src/screens/SearchScreen.tsx
import React, { useState } from 'react';
import type { Book } from '../types';
import BookCard from '../components/BookCard';
import { MagnifyingGlassIcon } from '../components/Icons';

interface SearchScreenProps {
  allBooks: Book[];
  onSelectBook: (bookId: number) => void; // Expects number
}

const SearchScreen: React.FC<SearchScreenProps> = ({ allBooks, onSelectBook }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBooks = allBooks.filter(book =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 text-white space-y-6 h-full flex flex-col pb-24">
      <div className="relative flex-shrink-0">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by title or description..."
          className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label="Search books"
        />
        <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
      </div>

      {searchQuery && filteredBooks.length > 0 && (
        <p className="text-sm text-gray-400 flex-shrink-0">Found {filteredBooks.length} result{filteredBooks.length > 1 ? 's' : ''}.</p>
      )}

      <div className="flex-grow overflow-y-auto">
        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {filteredBooks.map((book) => (
              <BookCard 
                key={book.id} 
                book={book}
                onClick={() => onSelectBook(book.id)}
              />
            ))}
          </div>
        ) : searchQuery ? (
            <div className="text-center py-10">
                <p className="text-gray-400">No books match your search.</p>
            </div>
        ) : (
            <div className="text-center py-10">
                <p className="text-gray-400">Start typing to find your next favorite book.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default SearchScreen;