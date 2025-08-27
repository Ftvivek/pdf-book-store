// src/screens/AdminScreen.tsx
import React, { useState, useEffect } from 'react';
import type { Book, Category } from '../types';
import { addBook, addCategory, getCategories } from '../api'; // Use new specific functions

interface AdminScreenProps {
  onAddBook: (book: Book) => void;
}

const AdminScreen: React.FC<AdminScreenProps> = ({ onAddBook }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
        if (data.length > 0 && !categoryId) {
          setCategoryId(String(data[0].id));
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };
    fetchCats();
  }, []);

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setShowNewCategory(value === 'add_new');
    setCategoryId(value);
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setFeedback('Processing...');

    let finalCategoryId = categoryId;

    if (showNewCategory) {
      if (!newCategoryName) {
        setFeedback('Please provide a Name for the new category.');
        setIsLoading(false);
        return;
      }
      try {
        const newCategory = await addCategory(newCategoryName);
        setCategories([...categories, newCategory]);
        finalCategoryId = String(newCategory.id);
        setNewCategoryName('');
        setShowNewCategory(false);
      } catch (error) {
        setFeedback('Error creating category.');
        setIsLoading(false);
        return;
      }
    }

    if (!title || !price || !finalCategoryId || !coverImage || !pdfFile) {
      setFeedback('Please fill all fields and select both a cover image and a PDF file.');
      setIsLoading(false);
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('categoryId', finalCategoryId);
    formData.append('coverImage', coverImage);
    formData.append('pdfFile', pdfFile);

    try {
      const newBook = await addBook(formData); // Much cleaner!
      onAddBook(newBook);
      setFeedback('Book added successfully!');
      (e.target as HTMLFormElement).reset();
      setTitle(''); setDescription(''); setPrice(''); setCoverImage(null); setPdfFile(null);
      setCategoryId(categories.length > 0 ? String(categories[0].id) : '');
    } catch (error: any) {
      setFeedback(error.message || 'An error occurred during book upload.');
    } finally {
      setIsLoading(false);
      setTimeout(() => setFeedback(''), 5000);
    }
  };

  return (
    <div className="p-4 text-white pb-24 space-y-8">
      <section>
        <h2 className="text-2xl font-bold mb-6">Add New Book</h2>
        <form onSubmit={handleBookSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-bold text-gray-400 block mb-2">Name of PDF</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg" required />
          </div>
          <div>
            <label className="text-sm font-bold text-gray-400 block mb-2">Cover Image</label>
            <input type="file" accept="image/*" onChange={(e) => setCoverImage(e.target.files ? e.target.files[0] : null)} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer" required />
          </div>
          <div>
            <label className="text-sm font-bold text-gray-400 block mb-2">PDF File</label>
            <input type="file" accept=".pdf" onChange={(e) => setPdfFile(e.target.files ? e.target.files[0] : null)} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer" required />
          </div>
          <div>
            <label className="text-sm font-bold text-gray-400 block mb-2">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-400 block mb-2">Price ($)</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg" step="0.01" required />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-400 block mb-2">Category</label>
              <select value={categoryId} onChange={handleCategoryChange} className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg">
                <option value="" disabled>Select...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
                <option value="add_new" className="font-bold text-indigo-400">-- Add New Category --</option>
              </select>
            </div>
          </div>
          {showNewCategory && (
            <div className="p-4 bg-gray-700/50 rounded-lg">
              <label className="text-sm font-bold text-gray-400 block mb-2">New Category Name</label>
              <input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} className="w-full p-2 bg-gray-800 border border-gray-700 rounded-lg" />
            </div>
          )}
          <button type="submit" disabled={isLoading} className="w-full p-3 bg-indigo-600 rounded-lg font-semibold hover:bg-indigo-500 disabled:bg-gray-500">
            {isLoading ? 'Uploading...' : 'Add Book to Store'}
          </button>
          {feedback && <p className="text-center text-green-400 mt-4">{feedback}</p>}
        </form>
      </section>
    </div>
  );
};

export default AdminScreen;