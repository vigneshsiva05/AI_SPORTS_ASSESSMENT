import dns from 'dns';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config();

// Prefer reliable public DNS for mongodb+srv SRV lookups
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore if DNS override is unsupported
}

let retryTimer = null;
let lastDbError = '';

export const getDbError = () => lastDbError;

export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sports_ai';

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
    });
    lastDbError = '';
    if (retryTimer) {
      clearInterval(retryTimer);
      retryTimer = null;
    }
    console.log(`[MongoDB] Connected successfully to host: ${conn.connection.host}`);
    return true;
  } catch (error) {
    lastDbError = error.message || 'Unknown MongoDB connection error';
    console.warn(`[MongoDB Warning] Could not connect to MongoDB: ${lastDbError}`);
    console.warn(`[MongoDB Note] If using MongoDB Atlas, ensure your current IP (or 0.0.0.0/0) is whitelisted in Atlas Network Access.`);

    if (!retryTimer) {
      retryTimer = setInterval(async () => {
        if (mongoose.connection.readyState === 1) {
          lastDbError = '';
          clearInterval(retryTimer);
          retryTimer = null;
          return;
        }
        try {
          const conn = await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 5000 });
          lastDbError = '';
          console.log(`[MongoDB] Reconnected successfully to host: ${conn.connection.host}`);
          clearInterval(retryTimer);
          retryTimer = null;
        } catch (retryErr) {
          lastDbError = retryErr?.message || lastDbError;
        }
      }, 10000);
    }
    return false;
  }
};

export const isDbReady = () => mongoose.connection.readyState === 1;
