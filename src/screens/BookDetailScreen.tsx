// src/screens/BookDetailScreen.tsx
import React, { useState, useEffect } from 'react';
import type { Book } from '../types';
import { ChevronLeftIcon } from '../components/Icons';
import { db, type OfflineBook } from '../db'; // Import our Dexie DB and the new type
import { encryptData } from '../crypto'; // Import our crypto functions
import { downloadBookForOffline } from '../api'; // Import our new API function

interface BookDetailScreenProps {
  book: Book;
  onBack: () => void;
  onPurchase: (book: Book) => void;
  isPurchased: boolean;
  onViewPdf: (book: Book) => void;
}

const BookDetailScreen: React.FC<BookDetailScreenProps> = ({ book, onBack, onPurchase, isPurchased, onViewPdf }) => {
  const [isOffline, setIsOffline] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState('');

  // Check if the book is already saved offline when the component mounts
  useEffect(() => {
    // V--- ADD THE TYPE HERE ---V
    db.offline_books.get(book.id).then((foundBook: OfflineBook | undefined) => {
      if (foundBook) {
        setIsOffline(true);
      }
    });
  }, [book.id]);
  
  const handleSaveOffline = async () => {
    setIsDownloading(true);
    setDownloadProgress('Downloading...');
    try {
      const token = JSON.parse(localStorage.getItem('app_auth_token') || 'null');
      if (!token) throw new Error('Not logged in');

      const pdfBlob = await downloadBookForOffline(book.id);
      setDownloadProgress('Encrypting...');
      
      const pdfBuffer = await pdfBlob.arrayBuffer();
      const encryptedBuffer = await encryptData(pdfBuffer, token);

      setDownloadProgress('Saving...');
      await db.offline_books.put({ id: book.id, data: encryptedBuffer });

      setIsOffline(true);
    } catch (error) {
      console.error("Offline save failed:", error);
      
    } finally {
      setIsDownloading(false);
      setDownloadProgress('');
    }
  };

  return (
    <div className="text-white h-screen flex flex-col bg-gray-900">
      <header className="relative flex-shrink-0">
        <button 
          onClick={onBack} 
          className="absolute top-4 left-4 z-10 p-2 bg-black/30 rounded-full hover:bg-black/50 transition-colors"
          aria-label="Back"
        >
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <img src={book.coverImage} alt={book.title} className="w-full h-80 object-cover" />
        <div className="absolute bottom-0 left-0 w-full h-2/3 bg-gradient-to-t from-gray-900 to-transparent" />
      </header>

      <div className="p-6 space-y-4 flex-grow -mt-20 relative z-10 overflow-y-auto">
        <h1 className="text-3xl font-bold">{book.title}</h1>
        {isPurchased && ( // Only show offline options if purchased
          <div className="pt-2">
            {isOffline ? (
              <p className="text-green-400 font-semibold">✓ Available Offline</p>
            ) : (
              <button
                onClick={handleSaveOffline}
                disabled={isDownloading}
                className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 disabled:opacity-50"
              >
                {isDownloading ? downloadProgress : 'Save for Offline'}
              </button>
            )}
          </div>
        )}
        <p className="text-gray-300 leading-relaxed">{book.description}</p>
      </div>

      <div className="p-6 flex-shrink-0 border-t border-gray-700">
        <button
          onClick={() => {
            if (isPurchased) {
              onViewPdf(book); // This will now handle both online and offline
            } else {
              onPurchase(book);
            }
          }}
          className="w-full p-4 rounded-lg font-semibold text-lg transition-colors bg-indigo-600 hover:bg-indigo-500 text-white"
        >
          {isPurchased ? 'View PDF' : `Purchase for ₹${book.price.toFixed(2)}`}
        </button>
      </div>
    </div>
  );
};

export default BookDetailScreen;