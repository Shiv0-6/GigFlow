import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { config } from './index';
import logger from '../utils/logger';

let memoryServer: MongoMemoryServer | null = null;

const connectWithUri = async (uri: string): Promise<void> => {
  const conn = await mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });

  logger.info(`MongoDB Connected: ${conn.connection.host}`);

  mongoose.connection.on('error', (err) => {
    logger.error(`MongoDB connection error: ${err}`);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected. Attempting to reconnect...');
  });
};

export const connectDB = async (): Promise<void> => {
  try {
    await connectWithUri(config.mongoUri);
  } catch (error) {
    logger.warn(`MongoDB connection failed: ${error}`);
    logger.warn('Starting an in-memory MongoDB instance for local development...');

    memoryServer = await MongoMemoryServer.create();
    await connectWithUri(memoryServer.getUri('gigflow'));
  }
};
