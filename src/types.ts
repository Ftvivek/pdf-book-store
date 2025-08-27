// src/types.ts
import type React from 'react';

export type Page = 'Login' | 'Register' | 'Home' | 'Search' | 'Library' | 'Admin' | 'Settings' | 'ContactUs';

export interface Book {
  id: number;
  title: string;
  description: string;
  price: number;
  categoryId: number;
  coverImage: string;
  pdfUrl?: string;
}

export interface Category {
  id: number;
  name: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
}

export interface User {
  id: number;
  username: string;
  isAdmin: boolean;
}