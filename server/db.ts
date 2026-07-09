import dotenv from 'dotenv';
import mongoose, { Schema } from 'mongoose';
import { promises as fs } from 'fs';
import path from 'path';

// Load environment variables immediately to ensure availability during db initialization
dotenv.config();

// --- MONGODB SCHEMAS AND MODELS ---

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  fullName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Analysis {
  id: string;
  userId: string | null;
  text: string;
  type: 'email' | 'sms' | 'whatsapp' | 'job' | 'general' | 'url' | 'screenshot' | 'qrcode';
  riskScore: number;
  threatLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  explanation: string;
  highlights: string[];
  safeReply?: string;
  safetyTips: string[];
  createdAt: string;
}

// User Schema
const UserSchema = new Schema({
  id: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  fullName: { type: String, required: true },
  createdAt: { type: String, required: true },
  updatedAt: { type: String, required: true },
});

export const UserModel = (mongoose.models.User || mongoose.model('User', UserSchema)) as any;

// Analysis Schema
const AnalysisSchema = new Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, default: null },
  text: { type: String, required: true },
  type: { type: String, enum: ['email', 'sms', 'whatsapp', 'job', 'general', 'url', 'screenshot', 'qrcode'], required: true },
  riskScore: { type: Number, required: true },
  threatLevel: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], required: true },
  explanation: { type: String, required: true },
  highlights: { type: [String], default: [] },
  safeReply: { type: String },
  safetyTips: { type: [String], default: [] },
  createdAt: { type: String, required: true },
});

export const AnalysisModel = (mongoose.models.Analysis || mongoose.model('Analysis', AnalysisSchema)) as any;

// --- CONNECTION HELPER ---

let mongoConnected = false;

export async function connectDB() {
  if (mongoConnected) return true;
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.warn('⚠️  MONGODB_URI is not set. Falling back to local file database for persistence.');
    return false;
  }

  try {
    await mongoose.connect(mongoUri);
    mongoConnected = true;
    console.log('✅ Connected to MongoDB Atlas successfully using Mongoose.');
    try {
      const db = mongoose.connection.db;
      if (db) {
        const collections = await db.listCollections({ name: 'users' }).toArray();
        if (collections.length > 0) {
          const indexes = await db.collection('users').indexes();
          const hasEmailIndex = indexes.some(idx => idx.name === 'email_1');
          if (hasEmailIndex) {
            await db.collection('users').dropIndex('email_1');
            console.log('🗑️ Successfully dropped duplicate email_1 index from users collection');
          }
        }
      }
    } catch (dropErr) {
      console.warn('⚠️ Non-fatal: failed to clean up legacy email index:', dropErr);
    }
    return true;
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB Atlas:', err);
    return false;
  }
}

// --- FILE FALLBACK SYSTEM ---
const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

interface DatabaseSchema {
  users: User[];
  analyses: Analysis[];
}

const defaultData: DatabaseSchema = {
  users: [],
  analyses: [],
};

async function ensureDb() {
  try {
    await fs.mkdir(DB_DIR, { recursive: true });
    try {
      await fs.access(DB_FILE);
    } catch {
      await fs.writeFile(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('Failed to initialize database folder', err);
  }
}

async function readDb(): Promise<DatabaseSchema> {
  await ensureDb();
  try {
    const data = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading db.json, returning default data', err);
    return defaultData;
  }
}

async function writeDb(data: DatabaseSchema): Promise<void> {
  await ensureDb();
  try {
    await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to db.json', err);
    throw new Error('Database write failure');
  }
}

// --- REIFIED DB OPERATIONS ---

export const db = {
  // User operations
  async getUsers(): Promise<User[]> {
    const useMongo = await connectDB();
    if (useMongo) {
      const users = await UserModel.find({});
      return users.map((u: any) => ({
        id: u.id,
        username: u.username,
        passwordHash: u.passwordHash,
        fullName: u.fullName,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      }));
    } else {
      const data = await readDb();
      return data.users;
    }
  },

  async getUserById(id: string): Promise<User | undefined> {
    const useMongo = await connectDB();
    if (useMongo) {
      const user = await UserModel.findOne({ id });
      return user ? {
        id: user.id,
        username: user.username,
        passwordHash: user.passwordHash,
        fullName: user.fullName,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      } : undefined;
    } else {
      const users = await this.getUsers();
      return users.find((u) => u.id === id);
    }
  },

  async getUserByUsername(username: string): Promise<User | undefined> {
    const useMongo = await connectDB();
    if (useMongo) {
      const user = await UserModel.findOne({ username: username.toLowerCase() });
      return user ? {
        id: user.id,
        username: user.username,
        passwordHash: user.passwordHash,
        fullName: user.fullName,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      } : undefined;
    } else {
      const users = await this.getUsers();
      return users.find((u) => u.username.toLowerCase() === username.toLowerCase());
    }
  },

  async createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const useMongo = await connectDB();
    const id = 'usr_' + Math.random().toString(36).substring(2, 11);
    const createdAt = new Date().toISOString();
    const updatedAt = new Date().toISOString();

    const newUser: User = {
      ...user,
      id,
      createdAt,
      updatedAt,
    };

    if (useMongo) {
      const created = await UserModel.create(newUser);
      return {
        id: created.id,
        username: created.username,
        passwordHash: created.passwordHash,
        fullName: created.fullName,
        createdAt: created.createdAt,
        updatedAt: created.updatedAt,
      };
    } else {
      const data = await readDb();
      data.users.push(newUser);
      await writeDb(data);
      return newUser;
    }
  },

  async updateUser(id: string, updates: Partial<Pick<User, 'fullName' | 'passwordHash'>>): Promise<User | undefined> {
    const useMongo = await connectDB();
    const updatedAt = new Date().toISOString();

    if (useMongo) {
      const updated = await UserModel.findOneAndUpdate(
        { id },
        { $set: { ...updates, updatedAt } },
        { new: true }
      );
      if (!updated) return undefined;
      // Handle both raw doc or mongoose ModifyResult
      const doc = updated.value || updated;
      return {
        id: doc.id,
        username: doc.username,
        passwordHash: doc.passwordHash,
        fullName: doc.fullName,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
      };
    } else {
      const data = await readDb();
      const userIndex = data.users.findIndex((u) => u.id === id);
      if (userIndex === -1) return undefined;

      const updatedUser: User = {
        ...data.users[userIndex],
        ...updates,
        updatedAt,
      };
      data.users[userIndex] = updatedUser;
      await writeDb(data);
      return updatedUser;
    }
  },

  // Analysis operations
  async getAnalyses(): Promise<Analysis[]> {
    const useMongo = await connectDB();
    if (useMongo) {
      const analyses = await AnalysisModel.find({});
      return analyses.map((a: any) => ({
        id: a.id,
        userId: a.userId,
        text: a.text,
        type: a.type,
        riskScore: a.riskScore,
        threatLevel: a.threatLevel,
        explanation: a.explanation,
        highlights: a.highlights,
        safeReply: a.safeReply,
        safetyTips: a.safetyTips,
        createdAt: a.createdAt,
      }));
    } else {
      const data = await readDb();
      return data.analyses;
    }
  },

  async getAnalysesByUserId(userId: string): Promise<Analysis[]> {
    const useMongo = await connectDB();
    if (useMongo) {
      const analyses = await AnalysisModel.find({ userId });
      return analyses.map((a: any) => ({
        id: a.id,
        userId: a.userId,
        text: a.text,
        type: a.type,
        riskScore: a.riskScore,
        threatLevel: a.threatLevel,
        explanation: a.explanation,
        highlights: a.highlights,
        safeReply: a.safeReply,
        safetyTips: a.safetyTips,
        createdAt: a.createdAt,
      }));
    } else {
      const analyses = await this.getAnalyses();
      return analyses.filter((a) => a.userId === userId);
    }
  },

  async createAnalysis(analysis: Omit<Analysis, 'id' | 'createdAt'>): Promise<Analysis> {
    const useMongo = await connectDB();
    const id = 'anl_' + Math.random().toString(36).substring(2, 11);
    const createdAt = new Date().toISOString();

    const newAnalysis: Analysis = {
      ...analysis,
      id,
      createdAt,
    };

    if (useMongo) {
      const created = await AnalysisModel.create(newAnalysis);
      return {
        id: created.id,
        userId: created.userId,
        text: created.text,
        type: created.type,
        riskScore: created.riskScore,
        threatLevel: created.threatLevel,
        explanation: created.explanation,
        highlights: created.highlights,
        safeReply: created.safeReply,
        safetyTips: created.safetyTips,
        createdAt: created.createdAt,
      };
    } else {
      const data = await readDb();
      data.analyses.push(newAnalysis);
      await writeDb(data);
      return newAnalysis;
    }
  },

  async deleteAnalysis(id: string, userId: string): Promise<boolean> {
    const useMongo = await connectDB();
    if (useMongo) {
      const res = await AnalysisModel.deleteOne({ id, userId });
      return res.deletedCount > 0;
    } else {
      const data = await readDb();
      const index = data.analyses.findIndex((a) => a.id === id && a.userId === userId);
      if (index === -1) return false;

      data.analyses.splice(index, 1);
      await writeDb(data);
      return true;
    }
  },
};
