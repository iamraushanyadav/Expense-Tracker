import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import incomeRoutes from './routes/incomeRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import budgetRoutes from './routes/budgetRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

dotenv.config();
connectDB().catch((err) => console.error('[DB Initialization Error]:', err.message));

const app = express();

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch {
    res.status(500).json({
      success: false,
      message: 'Database connection error. Please check server logs or environment variables.',
    });
  }
});

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

app.get('/', (req, res) =>
  res.json({
    status: 'success',
    message: 'SpendFlow Expense Tracker API is live and running!',
    healthCheck: '/api/health',
    endpoints: '/api',
  })
);

app.get('/api/health', (req, res) =>
  res.json({
    status: 'success',
    message: 'SpendFlow Expense Tracker API is running smoothly',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  })
);

const apiRoutes = {
  auth: authRoutes,
  expenses: expenseRoutes,
  income: incomeRoutes,
  transactions: transactionRoutes,
  budgets: budgetRoutes,
  categories: categoryRoutes,
  analytics: analyticsRoutes,
};

app.get('/api', (req, res) =>
  res.json({
    status: 'success',
    message: 'Welcome to SpendFlow API',
    endpoints: {
      health: '/api/health',
      ...Object.fromEntries(Object.keys(apiRoutes).map((k) => [k, `/api/${k}`])),
    },
  })
);

for (const [path, router] of Object.entries(apiRoutes)) app.use(`/api/${path}`, router);

app.use(notFound, errorHandler);

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`[Server] Running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`));
}

export default app;
