// src/screens/HomeScreen.tsx

import React, { useState, useMemo, useEffect } from 'react';
// We NO LONGER import categories from data.ts
import type { Book, Category } from '../types';
import BookCard from '../components/BookCard';
import { ChevronLeftIcon } from '../components/Icons';

interface HomeScreenProps {
  allBooks: Book[];
  onSelectBook: (bookId: number) => void;
}

// Category Button Component
const CategoryButton: React.FC<{ category: Category; onClick: () => void; }> = ({ category, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center p-4 rounded-lg shadow-md transition-colors duration-200 bg-gray-800 hover:bg-gray-700`}
  >
    {/* The API data for categories doesn't include an icon, so we'll just show the name. */}
    <span className="font-semibold text-white">{category.name}</span>
  </button>
);

const HomeScreen: React.FC<HomeScreenProps> = ({ allBooks, onSelectBook }) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  // State to hold the categories fetched from our API
  const [categories, setCategories] = useState<Category[]>([]);

  // useEffect to fetch categories when the component loads
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('http://localhost:4000/api/categories');
        if (!response.ok) {
          throw new Error('Failed to fetch categories');
        }
        const data: Category[] = await response.json();
        setCategories(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchCategories();
  }, []); // The empty array [] means this effect runs only once

  const selectedCategory = useMemo(() => {
    return categories.find(c => c.id === selectedCategoryId);
  }, [selectedCategoryId, categories]);

  const displayedBooks = useMemo(() => {
    if (!selectedCategoryId) return [];
    return allBooks.filter(book => book.categoryId === selectedCategoryId);
  }, [selectedCategoryId, allBooks]);

  // If a category is selected, show the view for its books
  if (selectedCategory) {
    return (
      <div className="p-4 text-white pb-24">
        <div className="flex items-center mb-4">
          <button onClick={() => setSelectedCategoryId(null)} className="p-2 mr-2 rounded-full hover:bg-gray-700/50">
            <ChevronLeftIcon className="w-6 h-6" />
          </button>
          <h2 className="text-2xl font-bold">{selectedCategory.name}</h2>
        </div>
        
        {displayedBooks.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {displayedBooks.map((book) => (
              <BookCard key={book.id} book={book} onClick={() => onSelectBook(book.id)} />
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-center mt-8">No books found in this category.</p>
        )}
      </div>
    );
  }

  // If NO category is selected, show the default home screen
  const newBooks = allBooks.slice(0, 5);

  return (
    <div className="p-4 text-white space-y-8 pb-24">
      <div>
        <h2 className="text-2xl font-bold mb-4">New Pdf's</h2>
        <div className="flex overflow-x-auto pb-4 -mx-4 px-4 space-x-4">
          {newBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              className={'flex-shrink-0 w-40'}
              onClick={() => onSelectBook(book.id)}
            />
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Browse Categories</h2>
        <div className="grid grid-cols-2 gap-4">
          {categories.map((category) => (
            <CategoryButton
              key={category.id}
              category={category}
              onClick={() => setSelectedCategoryId(category.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;