// server/index.ts
import express from 'express';
import cors from 'cors';
import db from './db';
import bcrypt from 'bcrypt';
import multer from 'multer';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import dotenv from 'dotenv';
import Razorpay from 'razorpay';
import jwt from 'jsonwebtoken';
import { protect, adminOnly } from './authMiddleware';

dotenv.config();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

// --- S3 and Multer Setup ---
const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  }
});
const upload = multer({ storage: multer.memoryStorage() }).fields([
  { name: 'coverImage', maxCount: 1 },
  { name: 'pdfFile', maxCount: 1 }
]);

const app = express();
const port = 4000;

app.use(cors());
app.use(express.json());

// --- CATEGORY API ROUTES ---
app.get('/api/categories', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM categories ORDER BY name ASC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

app.post('/api/categories', protect, adminOnly, async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  try {
    const result = await db.query('INSERT INTO categories (name) VALUES ($1) RETURNING *', [name]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// --- BOOK API ROUTES ---
app.get('/api/books', protect, async (req, res) => {
  const query = `
    SELECT id, title, description, price, 
           category_id AS "categoryId", 
           cover_image_url AS "coverImage",
           pdf_url AS "pdfUrl"
    FROM books 
    ORDER BY created_at DESC
  `;
  const result = await db.query(query);
  const books = result.rows.map(book => ({ ...book, price: +book.price }));
  res.json(books);
});

app.post('/api/books', protect, adminOnly, upload, async (req, res) => {
  try {
    if (!req.files) {
      return res.status(400).json({ error: 'Files are missing.' });
    }
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const coverImageFile = files['coverImage']?.[0];
    const pdfFile = files['pdfFile']?.[0];
    const { title, description, price, categoryId } = req.body;

    if (!title || !price || !categoryId || !coverImageFile || !pdfFile) {
      return res.status(400).json({ error: 'Missing required fields or files.' });
    }

    const coverImageName = `covers/${Date.now()}_${coverImageFile.originalname.replace(/\s/g, '_')}`;
    await s3.send(new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME!,
      Key: coverImageName,
      Body: coverImageFile.buffer,
      ContentType: coverImageFile.mimetype,
    }));
    const coverImageUrl = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${coverImageName}`;

    const pdfFileName = `pdfs/${Date.now()}_${pdfFile.originalname.replace(/\s/g, '_')}`;
    await s3.send(new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME!,
      Key: pdfFileName,
      Body: pdfFile.buffer,
      ContentType: pdfFile.mimetype,
    }));
    const pdfFileUrl = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${pdfFileName}`;

    const insertQuery = `
      INSERT INTO books (title, description, price, category_id, cover_image_url, pdf_url)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *;
    `;
    const values = [title, description, parseFloat(price), parseInt(categoryId), coverImageUrl, pdfFileUrl];
    const result = await db.query(insertQuery, values);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating book:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/books/:bookId/view', protect, async (req, res) => {
  const { bookId } = req.params;
  try {
    const bookResult = await db.query('SELECT pdf_url FROM books WHERE id = $1', [bookId]);
    if (bookResult.rows.length === 0 || !bookResult.rows[0].pdf_url) {
      return res.status(404).json({ error: 'PDF not available for this book.' });
    }
    
    const fullPdfUrl = bookResult.rows[0].pdf_url;
    const key = new URL(fullPdfUrl).pathname.substring(1);
    const bucketName = process.env.AWS_S3_BUCKET_NAME;

    if (!bucketName) {
        throw new Error("AWS_S3_BUCKET_NAME is not set in .env file");
    }

    const command = new GetObjectCommand({ Bucket: bucketName, Key: key });
    const signedUrl = await getSignedUrl(s3, command, { expiresIn: 300 });

    res.json({ signedUrl });
  } catch (error) {
    console.error('[VIEW PDF] CRITICAL ERROR:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- AUTH ROUTES ---
app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const result = await db.query(
      'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username, is_admin, created_at',
      [username, passwordHash]
    );
    return res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Username already exists.' });
    }
    return res.status(500).json({ error: 'Internal server error during registration.' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const result = await db.query('SELECT * FROM users WHERE username = $1', [username]);
    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordMatch) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    // Fetch the user's library from the database
    const libraryResult = await db.query('SELECT book_id FROM user_library WHERE user_id = $1', [user.id]);
    
    // Map the array of objects [{ book_id: 1 }, { book_id: 5 }] to a simple array [1, 5]
    const purchasedBookIds = libraryResult.rows.map(row => row.book_id);

    const payload = {
      id: user.id,
      username: user.username,
      isAdmin: user.is_admin,
    };
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET!,
      { expiresIn: '1d' }
    );
    
    res.status(200).json({
      id: user.id,
      username: user.username,
      isAdmin: user.is_admin,
      token: token,
      purchasedBookIds: purchasedBookIds, // <-- SEND THE LIBRARY DATA
    });

  } catch (error: any) {
    console.error('[Login] An unexpected error occurred:', error);
    return res.status(500).json({ error: 'Internal server error during login.' });
  }
});


// --- LIBRARY ROUTES ---
app.post('/api/library/add', protect, async (req, res) => {
  const userId = req.user!.id;
  const { bookId } = req.body;

  if (!bookId) {
    return res.status(400).json({ error: 'Book ID is required.' });
  }

  try {
    const query = `
      INSERT INTO user_library (user_id, book_id) 
      VALUES ($1, $2) 
      ON CONFLICT (user_id, book_id) DO NOTHING;
    `;
    await db.query(query, [userId, bookId]);

    res.status(201).json({ message: 'Book added to library successfully.' });
  } catch (error) {
    console.error('Error adding book to library:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/library/download/:bookId', protect, async (req, res) => {
  const userId = req.user!.id;
  const { bookId } = req.params;

  try {
    const ownershipCheck = await db.query(
      'SELECT * FROM user_library WHERE user_id = $1 AND book_id = $2',
      [userId, bookId]
    );

    if (ownershipCheck.rows.length === 0) {
      return res.status(403).json({ error: 'You do not own this book.' });
    }
    
    const bookResult = await db.query('SELECT pdf_url FROM books WHERE id = $1', [bookId]);
    if (bookResult.rows.length === 0 || !bookResult.rows[0].pdf_url) {
        return res.status(404).json({ error: 'PDF file not found for this book.' });
    }

    const fullPdfUrl = bookResult.rows[0].pdf_url;
    const s3Key = new URL(fullPdfUrl).pathname.substring(1);

    const command = new GetObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME!,
        Key: s3Key,
    });
    const s3Object = await s3.send(command);

    res.setHeader('Content-Type', 'application/pdf');
    
    if (s3Object.Body) {
        (s3Object.Body as any).pipe(res);
    } else {
        throw new Error('S3 object body is empty.');
    }

  } catch (error) {
    console.error(`[DOWNLOAD PDF] Error for book ${bookId}:`, error);
    res.status(500).json({ error: 'Failed to download PDF.' });
  }
});

// --- PAYMENT ROUTES ---
app.post('/api/payment/create-order', protect, async (req, res) => {
  const { bookId } = req.body;
  try {
    const bookResult = await db.query('SELECT title, price FROM books WHERE id = $1', [bookId]);
    if (bookResult.rows.length === 0) {
      return res.status(404).json({ error: 'Book not found.' });
    }
    const book = bookResult.rows[0];

    const options = {
      amount: Math.round(Number(book.price) * 100),
      currency: "INR", 
      receipt: `receipt_book_${bookId}_${Date.now()}`,
      notes: { bookId: String(bookId), title: book.title }
    };
    const order = await razorpay.orders.create(options);
    
    if (!order) {
      return res.status(500).json({ error: 'Error creating order.' });
    }
    res.json(order);
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(port, () => {
  console.log(`🚀 Backend server is running at http://localhost:${port}`);
});