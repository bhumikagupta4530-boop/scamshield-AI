import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { db } from './server/db.ts';

// Print Startup configuration logs as required
const envFileExists = fs.existsSync(path.join(process.cwd(), '.env'));
const isEnvLoaded = envFileExists ? 'Yes' : 'No';
console.log('=== STARTUP ENVIRONMENT CHECKS ===');
console.log(`Environment loaded: ${isEnvLoaded}`);
console.log(`MongoDB URI detected: ${process.env.MONGODB_URI ? 'Yes' : 'No'}`);
console.log(`Gemini API Key detected: ${process.env.GEMINI_API_KEY ? 'Yes' : 'No'}`);
console.log('=================================');

const JWT_SECRET = process.env.JWT_SECRET || 'scamshield-super-secret-key-123!';

// Lazy-initialized Gemini client helper
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY' || apiKey.trim() === '') {
      throw new Error('Gemini API is not configured. To enable live scans, please configure the GEMINI_API_KEY environment variable. You can add it in the Secrets panel in AI Studio Settings (or in your local .env file), then restart the application to apply the changes.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Resilient wrapper with automatic retry for 503/429/overloaded errors
async function callGeminiWithRetry(aiClientInstance: GoogleGenAI, options: any, maxAttempts = 3, delayMs = 1500): Promise<any> {
  let lastError: any = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(`Gemini API call attempt ${attempt} of ${maxAttempts}...`);
      const response = await aiClientInstance.models.generateContent(options);
      return response;
    } catch (err: any) {
      lastError = err;
      const errMsg = (err.message || '').toLowerCase();
      const isRetryable = 
        errMsg.includes('503') || 
        errMsg.includes('unavailable') || 
        errMsg.includes('rate limit') || 
        errMsg.includes('overloaded') || 
        errMsg.includes('exhausted') || 
        errMsg.includes('429');
        
      if (isRetryable && attempt < maxAttempts) {
        console.warn(`[RETRY SYSTEM] Gemini API returned retryable error (attempt ${attempt}): ${err.message}. Retrying in ${delayMs}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        delayMs *= 1.5; // Exponential backoff
      } else {
        throw err;
      }
    }
  }
  throw lastError;
}

// Authentication Middleware
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication token is required' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ error: 'Token is invalid or expired' });
    }
    req.user = user;
    next();
  });
}

// Optional Authentication Middleware
function optionalAuthenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = null;
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      req.user = null;
    } else {
      req.user = user;
    }
    next();
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON Body Parser
  app.use(express.json());

  // Log API requests
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // --- API ROUTES ---

  // Auth: Signup
  app.post('/api/auth/signup', async (req, res) => {
    try {
      const { username, password, fullName } = req.body;

      if (!username || !password || !fullName) {
        return res.status(400).json({ error: 'Username, password, and full name are required' });
      }

      if (username.length < 3) {
        return res.status(400).json({ error: 'Username must be at least 3 characters long' });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long' });
      }

      const existingUser = await db.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: 'Username is already taken' });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const user = await db.createUser({
        username,
        passwordHash,
        fullName,
      });

      const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });

      res.status(201).json({
        token,
        user: {
          id: user.id,
          username: user.username,
          fullName: user.fullName,
          createdAt: user.createdAt,
        },
      });
    } catch (err: any) {
      console.error('Signup error:', err);
      res.status(500).json({ error: 'Internal server error during registration' });
    }
  });

  // Auth: Login
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
      }

      const user = await db.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          fullName: user.fullName,
          createdAt: user.createdAt,
        },
      });
    } catch (err: any) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Internal server error during login' });
    }
  });

  // Auth: Get Profile
  app.get('/api/auth/me', authenticateToken, async (req: any, res) => {
    try {
      const user = await db.getUserById(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        createdAt: user.createdAt,
      });
    } catch (err: any) {
      console.error('Get profile error:', err);
      res.status(500).json({ error: 'Internal server error fetching profile' });
    }
  });

  // Auth: Update Profile & Change Password
  app.put('/api/auth/profile', authenticateToken, async (req: any, res) => {
    try {
      const { fullName, currentPassword, newPassword } = req.body;
      const user = await db.getUserById(req.user.userId);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const updates: any = {};

      if (fullName) {
        updates.fullName = fullName;
      }

      if (newPassword) {
        if (!currentPassword) {
          return res.status(400).json({ error: 'Current password is required to set a new password' });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!isMatch) {
          return res.status(401).json({ error: 'Incorrect current password' });
        }

        if (newPassword.length < 6) {
          return res.status(400).json({ error: 'New password must be at least 6 characters long' });
        }

        const salt = await bcrypt.genSalt(10);
        updates.passwordHash = await bcrypt.hash(newPassword, salt);
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'No updates provided' });
      }

      const updatedUser = await db.updateUser(user.id, updates);

      res.json({
        message: 'Profile updated successfully',
        user: {
          id: updatedUser?.id,
          username: updatedUser?.username,
          fullName: updatedUser?.fullName,
          createdAt: updatedUser?.createdAt,
        },
      });
    } catch (err: any) {
      console.error('Update profile error:', err);
      res.status(500).json({ error: 'Internal server error updating profile' });
    }
  });

  // Detector: Analyze message using Gemini AI with Multimodal (OCR/QR Code), URL, and Text scanning with retries
  app.post('/api/detector/analyze', optionalAuthenticateToken, async (req: any, res) => {
    try {
      const { text, type, image } = req.body;

      if ((!text || !text.trim()) && !image) {
        return res.status(400).json({ error: 'Either suspicious text or a screenshot/QR-code image is required for security analysis.' });
      }

      const validTypes = ['email', 'sms', 'whatsapp', 'job', 'general', 'url', 'screenshot', 'qrcode'];
      const messageType = validTypes.includes(type) ? type : 'general';

      let aiClientInstance;
      try {
        aiClientInstance = getGeminiClient();
      } catch (geminiInitErr: any) {
        console.error('Gemini init failure:', geminiInitErr);
        return res.status(500).json({
          error: geminiInitErr.message || 'Gemini API is not configured. Please add GEMINI_API_KEY to your Secrets.',
        });
      }

      // Build specific prompt instructions based on the threat vector channel
      let prompt = `You are a world-class cybersecurity expert specializing in digital forensics, social engineering, phishing, SMS spoofing, QR code malicious links, and recruitment scams.
Analyze the provided content carefully for any indicators of scams, fraud, phishing, malware, credential harvesting, or malicious intent.

`;

      if (messageType === 'screenshot') {
        prompt += `The user has uploaded a SCREENSHOT or IMAGE of a message, email, or layout:
1. Perform high-precision optical character recognition (OCR) to extract all text visible in this image.
2. Carefully analyze this extracted text for social engineering, high-pressure urgency, requests for sensitive details, or brand spoofing.
3. Assess the visual trust signals.
`;
      } else if (messageType === 'qrcode') {
        prompt += `The user has uploaded a QR CODE image:
1. Decode the QR code to extract the target URL, domain link, or plain text it points to.
2. Perform domain reputational and threat analysis on that decoded target link (checking for typosquatting, suspicious TLDs, redirect tricks).
3. State clearly in your explanation what target link or text the QR code contains.
`;
      } else if (messageType === 'url') {
        prompt += `The user has submitted a website URL link: "${text}".
1. Perform reputational forensics on this link: look for typosquatting (e.g., paypaI-security.com, fedex-fees-verify.info), suspicious subdomains, deceptive Top Level Domains, or credential harvesting landing pages.
2. Detail if this link mimics a major trusted brand (UPS, Netflix, Amazon, Banks) to trick users.
3. Recommend whether it is safe or a malicious threat.
`;
      } else {
        prompt += `The user has submitted text communication content (Type: ${messageType}):
"${text}"
Analyze the language for high-pressure urgencies, payment redirections, bank credential requests, emotional manipulation, and standard phishing heuristics.
`;
      }

      prompt += `
Formulate a comprehensive scan report in strict JSON format matching this schema:
{
  "riskScore": 75, // (integer between 0 and 100 representing probability of scam)
  "threatLevel": "High", // (Must be one of: 'Low', 'Medium', 'High', 'Critical')
  "explanation": "A detailed explanation of why this content is considered safe or a threat. For screenshots/images, clearly start by stating what text was read/OCR'd or what link was decoded from the QR code, followed by the forensic analysis.",
  "highlights": ["exact phrase 1", "exact phrase 2"], // (An array of the exact suspicious substrings, keywords, phone numbers, or domain links present in the text. Return empty array if safe or if it is a pure image scan with no text matches)
  "safeReply": "A helpful action step, suggested secure reply, or safe action. If it's a scam, recommend blocking, deleting, reporting, and NOT replying. If it's a website or URL, suggest a safe direct path to the official site.",
  "safetyTips": ["Tip 1", "Tip 2", "Tip 3"] // (An array of exactly 3-4 highly specific security tips directly relevant to this specific threat or communication channel)
}

Strict rules:
1. Ensure the JSON is perfectly valid and matches the format above.
2. The riskScore must accurately represent the threat (0-15 Low, 16-50 Medium, 51-85 High, 86-100 Critical).
3. If the content is 100% legitimate (e.g. standard newsletter, clean direct URL, safe image), set riskScore below 10.
4. "highlights" must be exact, letter-for-letter substrings of the text. If no specific text highlights are found, return empty array.
`;

      console.log('Preparing Gemini contents payload...');
      const contents: any[] = [prompt];
      if (image) {
        const matches = image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
        if (matches) {
          const mimeType = matches[1];
          const base64Data = matches[2];
          contents.push({
            inlineData: {
              mimeType,
              data: base64Data,
            },
          });
          console.log(`Included visual payload (${mimeType}) in Gemini request`);
        }
      }

      console.log('Sending security analysis request to Gemini with retry fallback...');
      const response = await callGeminiWithRetry(aiClientInstance, {
        model: 'gemini-3.5-flash',
        contents,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskScore: {
                type: Type.INTEGER,
                description: 'A score from 0 to 100 representing the risk of this text being a scam or phish.',
              },
              threatLevel: {
                type: Type.STRING,
                description: "One of 'Low', 'Medium', 'High', 'Critical' based on the risk score.",
              },
              explanation: {
                type: Type.STRING,
                description: 'A detailed but direct explanation of why this is or isn\'t a scam, highlighting specific scam indicators.',
              },
              highlights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'A list of specific exact suspicious phrases or words from the analyzed text.',
              },
              safeReply: {
                type: Type.STRING,
                description: 'Suggested safe reply or action the user can take.',
              },
              safetyTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'A list of 3-4 specific educational tips to protect the user.',
              },
            },
            required: ['riskScore', 'threatLevel', 'explanation', 'highlights', 'safetyTips'],
          },
        },
      });

      const resultText = response.text;
      if (!resultText) {
        throw new Error('Gemini returned an empty response');
      }

      const analysisResult = JSON.parse(resultText);

      // Determine proper representation of scanned content in history log
      let dbText = text || '';
      if (!dbText.trim() && image) {
        dbText = messageType === 'qrcode' ? '[QR Code Image Scan]' : '[Screenshot Image Scan]';
      }

      // Save to database
      const savedAnalysis = await db.createAnalysis({
        userId: req.user ? req.user.userId : null,
        text: dbText,
        type: messageType as any,
        riskScore: analysisResult.riskScore,
        threatLevel: analysisResult.threatLevel,
        explanation: analysisResult.explanation,
        highlights: analysisResult.highlights || [],
        safeReply: analysisResult.safeReply,
        safetyTips: analysisResult.safetyTips || [],
      });

      res.status(200).json(savedAnalysis);
    } catch (err: any) {
      console.error('Analysis API error:', err);
      res.status(500).json({ error: err.message || 'Failed to analyze content using Gemini AI' });
    }
  });

  // Detector: Fetch user analysis history
  app.get('/api/detector/history', authenticateToken, async (req: any, res) => {
    try {
      const { search, type, threat } = req.query;
      let history = await db.getAnalysesByUserId(req.user.userId);

      // Apply search filter (case-insensitive search in text or explanation)
      if (search) {
        const query = (search as string).toLowerCase();
        history = history.filter(
          (item) => item.text.toLowerCase().includes(query) || item.explanation.toLowerCase().includes(query)
        );
      }

      // Apply type filter
      if (type && type !== 'all') {
        history = history.filter((item) => item.type === type);
      }

      // Apply threat level filter
      if (threat && threat !== 'all') {
        history = history.filter((item) => item.threatLevel.toLowerCase() === (threat as string).toLowerCase());
      }

      // Sort by creation date descending (newest first)
      history.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      res.json(history);
    } catch (err: any) {
      console.error('Fetch history error:', err);
      res.status(500).json({ error: 'Internal server error fetching analysis history' });
    }
  });

  // Detector: Delete analysis record from history
  app.delete('/api/detector/history/:id', authenticateToken, async (req: any, res) => {
    try {
      const success = await db.deleteAnalysis(req.params.id, req.user.userId);
      if (!success) {
        return res.status(404).json({ error: 'Analysis record not found or unauthorized' });
      }
      res.json({ message: 'Analysis history record deleted successfully' });
    } catch (err: any) {
      console.error('Delete history error:', err);
      res.status(500).json({ error: 'Internal server error deleting history record' });
    }
  });

  // Detector: User stats for Dashboard charts
  app.get('/api/detector/stats', authenticateToken, async (req: any, res) => {
    try {
      const history = await db.getAnalysesByUserId(req.user.userId);

      // 1. Calculations: total scans, average risk score
      const totalScans = history.length;
      const averageRisk = totalScans > 0 ? Math.round(history.reduce((sum, item) => sum + item.riskScore, 0) / totalScans) : 0;

      // 2. Threat counts
      const threatCounts = {
        Low: history.filter((h) => h.threatLevel === 'Low').length,
        Medium: history.filter((h) => h.threatLevel === 'Medium').length,
        High: history.filter((h) => h.threatLevel === 'High').length,
        Critical: history.filter((h) => h.threatLevel === 'Critical').length,
      };

      // 3. Type distribution
      const typeCounts = {
        email: history.filter((h) => h.type === 'email').length,
        sms: history.filter((h) => h.type === 'sms').length,
        whatsapp: history.filter((h) => h.type === 'whatsapp').length,
        job: history.filter((h) => h.type === 'job').length,
        general: history.filter((h) => h.type === 'general').length,
      };

      // 4. Over time data (last 7 analyses or group by day/week)
      // For charting, let's return the last 10 scans (sorted ascending) with their score and date
      const recentScansTrend = [...history]
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        .slice(-10)
        .map((h) => ({
          date: new Date(h.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          riskScore: h.riskScore,
          type: h.type,
        }));

      res.json({
        totalScans,
        averageRisk,
        threatCounts,
        typeCounts,
        recentScansTrend,
      });
    } catch (err: any) {
      console.error('Get stats error:', err);
      res.status(500).json({ error: 'Internal server error calculating dashboard statistics' });
    }
  });

  // --- VITE MIDDLEWARE SETUP ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Error starting server:', err);
});
