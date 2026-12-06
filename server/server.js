import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';

const PORT = process.env.PORT || 5000;

const start = async () => {
  // Connect to database (skipped in test env where in-memory DB is set up)
  if (process.env.NODE_ENV !== 'test') {
    await connectDB();
  }

  app.listen(PORT, () => {
    console.log(`🚀 BlogSphere API running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  });
};

start();
