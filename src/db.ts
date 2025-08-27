// src/db.ts
import Dexie, { type Table } from 'dexie';

export interface OfflineBook {
  id: number;
  data: ArrayBuffer;
}

// We extend Dexie and declare the table property inside the class
export class AppDB extends Dexie {
  offline_books!: Table<OfflineBook>; // '!' tells TS it will be initialized in the constructor

  constructor() {
    super('PDFStoreDB');
    this.version(1).stores({
      offline_books: 'id' // Primary key is the book ID.
    });
  }
}

export const db = new AppDB();