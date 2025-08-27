// src/api.ts

const API_BASE_URL = 'http://localhost:4000/api';

// A generic function to handle all requests that return JSON
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const tokenString = localStorage.getItem('app_auth_token');
  // Safely parse the token, which might be a JSON string (e.g., "your-token-here")
  const token = tokenString ? JSON.parse(tokenString) : null;

  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // Let the browser automatically set the correct Content-Type for FormData
  if (!(options.body instanceof FormData)) {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      // Dispatch a global event that App.tsx can listen for to trigger a logout
      window.dispatchEvent(new Event('auth-error'));
    }
    // Try to parse the error message from the server's JSON response
    const errorData = await response.json().catch(() => ({ error: 'An unknown error occurred' }));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }
  
  // Handle "204 No Content" responses gracefully
  if (response.status === 204) {
      return undefined as T;
  }

  return response.json();
}

// Now we export specific, easy-to-use functions for each endpoint
import type { Book, Category, User } from './types';

// --- Auth ---
export const login = async (credentials: {username: string, password: string}): Promise<User & {token: string; purchasedBookIds: number[]}> => {
    const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Login failed');
    return data;
}

export const register = async (credentials: {username: string, password: string}): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Registration failed');
    return data;
}


// --- Books ---
export const getBooks = (): Promise<Book[]> => request('/books');
export const viewBookPdf = (bookId: number): Promise<{ signedUrl: string }> => request(`/books/${bookId}/view`);
export const addBook = (formData: FormData): Promise<Book> => request('/books', { method: 'POST', body: formData });


// --- Categories ---
export const getCategories = (): Promise<Category[]> => request('/categories');
export const addCategory = (name: string): Promise<Category> => request('/categories', { 
    method: 'POST', 
    body: JSON.stringify({ name }) 
});

// --- Library ---
export const addBookToLibrary = (bookId: number): Promise<{ message: string }> => request('/library/add', {
    method: 'POST',
    body: JSON.stringify({ bookId })
});

// This function is special because it expects a Blob, not JSON
export async function downloadBookForOffline(bookId: number): Promise<Blob> {
  const tokenString = localStorage.getItem('app_auth_token');
  const token = tokenString ? JSON.parse(tokenString) : null;

  if (!token) {
    throw new Error('Not authorized');
  }

  const response = await fetch(`${API_BASE_URL}/library/download/${bookId}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (!response.ok) {
     if (response.status === 401 || response.status === 403) {
      window.dispatchEvent(new Event('auth-error'));
    }
    const errorData = await response.json().catch(() => ({ error: 'Failed to download file' }));
    throw new Error(errorData.error);
  }

  return response.blob();
}


// --- Payment ---
export const createOrder = (bookId: number): Promise<any> => request('/payment/create-order', {
    method: 'POST',
    body: JSON.stringify({ bookId })
});