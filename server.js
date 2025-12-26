/**
 * Local development server
 * Serves static files and handles API routes
 */

// Load environment variables FIRST, before any other imports
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import chatHandler from './api/chat.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(join(__dirname, 'public')));

// API route - handle chat requests
app.post('/api/chat', async (req, res) => {
  try {
    // Convert Express req/res to Web API format for chat handler compatibility
    const request = {
      method: req.method,
      json: async () => req.body,
    };
    
    const response = await chatHandler(request);
    
    // Convert Web API Response to Express response
    const data = await response.json();
    const status = response.status;
    res.status(status).json(data);
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📝 Chat interface: http://localhost:${PORT}`);
});

