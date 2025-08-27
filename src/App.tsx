// src/App.tsx
import { useState, useMemo, useEffect } from 'react';
import usePersistentState from './hooks/usePersistentState';
import type { Page, Book, User } from './types';
import AdminScreen from './screens/AdminScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import SearchScreen from './screens/SearchScreen';
import LibraryScreen from './screens/LibraryScreen';
import BookDetailScreen from './screens/BookDetailScreen';
import SettingsScreen from './screens/SettingsScreen';
import ContactUsScreen from './screens/ContactUsScreen';
import PDFViewerScreen from './screens/PDFViewerScreen';
import TabBar from './components/TabBar';
import Header from './components/Header';
import { getBooks, createOrder, viewBookPdf, addBookToLibrary } from './api';
import { db } from './db'; // Import db
import { decryptData } from './crypto'; // Import decryptData

// This tells TypeScript that the Razorpay object exists on the window
declare const window: any;

function App() {
  // --- STATE MANAGEMENT ---
  const [currentPage, setCurrentPage] = usePersistentState<Page>('app_current_page', 'Login');
  const [isLoggedIn, setIsLoggedIn] = usePersistentState('app_is_logged_in', false);
  const [purchasedBookIds, setPurchasedBookIds] = useState<number[]>([]);
  const [currentUser, setCurrentUser] = usePersistentState<User | null>('app_current_user', null);
  const [token, setToken] = usePersistentState<string | null>('app_auth_token', null);

  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [viewingPdf, setViewingPdf] = useState<{ url: string; title: string } | null>(null);

  // --- EVENT HANDLERS ---
  const handleLoginSuccess = (loginData: User & { token: string; purchasedBookIds: number[] }) => {
    setCurrentUser({ id: loginData.id, username: loginData.username, isAdmin: loginData.isAdmin });
    setToken(loginData.token);
    setPurchasedBookIds(loginData.purchasedBookIds);
    setIsLoggedIn(true);
    setCurrentPage('Home');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsLoggedIn(false);
    setToken(null);
    setPurchasedBookIds([]);
    setCurrentPage('Login');
  };
  
  // --- AUTH ERROR LISTENER ---
  useEffect(() => {
    const handleAuthError = () => {
      handleLogout();
    };

    window.addEventListener('auth-error', handleAuthError);
    return () => {
      window.removeEventListener('auth-error', handleAuthError);
    };
  }, []);

  // --- DATA FETCHING ---
  const fetchBooks = async () => {
    try {
      const data = await getBooks();
      setAllBooks(data);
    } catch (error) {
      console.error("Failed to fetch books:", error);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchBooks();
    } else {
      setAllBooks([]);
    }
  }, [isLoggedIn]);

  const handleAddBook = (newBook: Book) => {
    setAllBooks(prevBooks => [newBook, ...prevBooks]);
  };

  const handleSelectBook = (bookId: number) => { setSelectedBookId(bookId); };
  
  const handlePurchaseBook = async (book: Book) => {
    try {
      const orderData = await createOrder(book.id);
      if (!orderData) throw new Error('Failed to create order.');

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Nisha's PDF Store",
        description: `Purchase of ${book.title}`,
        image: book.coverImage,
        order_id: orderData.id,
        handler: async function (response: any) {
          console.log('Razorpay Response:', response);
          try {
            await addBookToLibrary(book.id);
            
            if (!purchasedBookIds.includes(book.id)) {
              setPurchasedBookIds(prevIds => [...prevIds, book.id]);
            }
            setSelectedBookId(null);
          } catch (saveError) {
            console.error("Failed to save purchase to library:", saveError);
            
          }
        },
        prefill: {
          name: currentUser?.username,
          email: `${currentUser?.username}@example.com`,
        },
        theme: {
          color: "#4f46e5"
        }
      };
      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      console.error('Purchase failed:', error);
      
    }
  };

  const handleViewPdf = async (book: Book) => {
    try {
      // 1. CHECK FOR OFFLINE VERSION FIRST
      const offlineBook = await db.offline_books.get(book.id);
      const token = JSON.parse(localStorage.getItem('app_auth_token') || 'null');

      if (offlineBook && token) {
        console.log("Loading PDF from offline storage...");
        const decryptedBuffer = await decryptData(offlineBook.data, token);
        const blob = new Blob([decryptedBuffer], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob); // Create a temporary local URL for the viewer
        setViewingPdf({ url: url, title: book.title });
        return; // Stop here, we don't need to fetch from the server
      }

      // 2. IF NOT OFFLINE, FALLBACK TO ONLINE STREAMING (existing logic)
      console.log("Loading PDF from server...");
      const data = await viewBookPdf(book.id);
      setViewingPdf({ url: data.signedUrl, title: book.title });
    } catch (error: any) {
      (`An error occurred: ${error.message}`);
    }
  };

  const handleClosePdfViewer = () => {
    // Clean up temporary blob URL to prevent memory leaks
    if (viewingPdf && viewingPdf.url.startsWith('blob:')) {
      URL.revokeObjectURL(viewingPdf.url);
    }
    setViewingPdf(null);
  };

  // --- DERIVED STATE ---
  const selectedBook = useMemo(() => allBooks.find(b => b.id === selectedBookId) || null, [selectedBookId, allBooks]);
  const purchasedBooks = useMemo(() => allBooks.filter(b => purchasedBookIds.includes(b.id)), [purchasedBookIds, allBooks]);

  // --- RENDER LOGIC ---
  if (viewingPdf) {
    return <PDFViewerScreen bookTitle={viewingPdf.title} pdfUrl={viewingPdf.url} onBack={handleClosePdfViewer} />;
  }
  if (selectedBook) {
    return <BookDetailScreen book={selectedBook} onBack={() => setSelectedBookId(null)} onPurchase={handlePurchaseBook} isPurchased={purchasedBookIds.includes(selectedBook.id)} onViewPdf={handleViewPdf} />;
  }
  if (!isLoggedIn) {
    switch (currentPage) {
      case 'Register': return <RegisterScreen setPage={setCurrentPage} />;
      default: return <LoginScreen setPage={setCurrentPage} onLoginSuccess={handleLoginSuccess} />;
    }
  }

  // --- PAGE LOGIC FOR LOGGED-IN USERS ---
  const getPageTitle = (page: Page): string => {
    switch (page) {
      case 'Home': return currentUser ? `Welcome, ${currentUser.username}!` : 'Discover';
      case 'Search': return 'Search';
      case 'Library': return 'My Library';
      case 'Admin': return 'Admin Panel';
      case 'Settings': return 'Settings';
      case 'ContactUs': return 'Contact Us';
      default: return 'PDF Store';
    }
  };
  
  const renderMainPage = () => {
    switch (currentPage) {
      case 'Search': return <SearchScreen allBooks={allBooks} onSelectBook={handleSelectBook} />;
      case 'Library': return <LibraryScreen purchasedBooks={purchasedBooks} onSelectBook={handleSelectBook} />;
      case 'Admin': return <AdminScreen onAddBook={handleAddBook} />;
      case 'Settings': return <SettingsScreen setPage={setCurrentPage} onLogout={handleLogout} user={currentUser} />;
      case 'ContactUs': return <ContactUsScreen />;
      default: return <HomeScreen allBooks={allBooks} onSelectBook={handleSelectBook} />;
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <Header 
        page={currentPage}
        user={currentUser}
        pageTitle={getPageTitle(currentPage)}
      />
      <main className="flex-grow">{renderMainPage()}</main>
      <TabBar 
        activePage={currentPage} 
        setPage={setCurrentPage} 
        isAdmin={currentUser?.isAdmin || false}
      />
    </div>
  );
}

export default App;