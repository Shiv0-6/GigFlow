import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { config } from './index';
import logger from '../utils/logger';
import User from '../models/User';
import Lead from '../models/Lead';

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

const seedDemoData = async (): Promise<void> => {
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  const hashedAdmin = await bcrypt.hash('Admin@123', config.bcryptRounds);
  const hashedSales = await bcrypt.hash('Sales@123', config.bcryptRounds);

  const [admin, sales] = await User.insertMany([
    { name: 'Admin User', email: 'admin@gigflow.dev', password: hashedAdmin, role: 'admin' },
    { name: 'Sales User', email: 'sales@gigflow.dev', password: hashedSales, role: 'sales' },
  ]);

  await Lead.insertMany([
    {
      name: 'Priya Sharma',
      email: 'priya@techcorp.in',
      phone: '+91 98765 43210',
      company: 'TechCorp India',
      status: 'Qualified',
      source: 'Website',
      notes: 'Interested in enterprise plan',
      createdBy: admin._id,
    },
    {
      name: 'Rahul Gupta',
      email: 'rahul@startup.io',
      phone: '+91 87654 32109',
      company: 'Startup.io',
      status: 'Contacted',
      source: 'Instagram',
      notes: 'Following up next week',
      createdBy: sales._id,
    },
  ]);

  logger.info('Seeded demo users and sample leads in memory');
};

export const connectDB = async (): Promise<void> => {
  try {
    await connectWithUri(config.mongoUri);
  } catch (error) {
    logger.warn(`MongoDB connection failed: ${error}`);
    logger.warn('Starting an in-memory MongoDB instance for local development...');

    memoryServer = await MongoMemoryServer.create();
    await connectWithUri(memoryServer.getUri('gigflow'));
    await seedDemoData();
  }
};
