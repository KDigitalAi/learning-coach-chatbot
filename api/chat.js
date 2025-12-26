/**
 * Serverless API endpoint for chat functionality
 * Handles all chatbot logic, OpenAI calls, and Supabase storage
 */

import { saveMessage, getRecentMessages } from '../lib/supabase.js';
import { generateResponse } from '../lib/openai.js';

export default async function handler(request) {
  // Only allow POST requests
  if (request.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = await request.json();
    const { message, sessionId } = body;

    // Validate input
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Message is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!sessionId || typeof sessionId !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Session ID is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get recent conversation history for context BEFORE saving new message
    // This avoids querying the message we just saved and reduces database calls
    const recentMessages = await getRecentMessages(sessionId, 10);

    // Save user message (fast operation, we wait to ensure it's saved)
    await saveMessage(sessionId, 'user', message.trim());

    // Generate chatbot response using OpenAI (slowest operation - this is the bottleneck)
    const response = await generateResponse(recentMessages, message.trim());

    // Save assistant message (wait to ensure it completes in serverless environment)
    await saveMessage(sessionId, 'assistant', response);

    // Return response to frontend
    return new Response(
      JSON.stringify({
        response: response,
        sessionId: sessionId,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({
        error: 'An error occurred while processing your message',
        details: error.message,
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

