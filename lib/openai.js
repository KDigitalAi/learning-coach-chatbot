/**
 * OpenAI client for generating chatbot responses
 * Reads API key from environment variables
 */

import OpenAI from 'openai';

// Lazy initialization - only create client when needed
let openaiClient = null;

function getOpenAIClient() {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error('Missing OPENAI_API_KEY environment variable');
    }

    openaiClient = new OpenAI({
      apiKey: apiKey,
    });
  }
  return openaiClient;
}

/**
 * Generate a chatbot response based on conversation history
 * @param {Array} messages - Array of previous messages with role and content
 * @param {string} userMessage - Current user message
 * @returns {Promise<string>} Generated response text
 */
export async function generateResponse(messages, userMessage) {
  try {
    // Build conversation history for context
    const conversationHistory = messages.map(msg => ({
      role: msg.role,
      content: msg.content,
    }));

    // Add current user message
    conversationHistory.push({
      role: 'user',
      content: userMessage,
    });

    // Generate response using OpenAI
    const openai = getOpenAIClient();
    
    // Optimized settings for better performance
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo', // Fast model
      messages: [
        {
          role: 'system',
          content: 'You are a friendly and helpful assistant. Respond naturally and conversationally. Keep responses clear and concise. Use previous messages to stay context-aware. Only ask follow-up questions when it feels natural, not after every reply.',
        },
        ...conversationHistory,
      ],
      temperature: 0.7,
      max_tokens: 300, // Limit response length for faster generation
    });

    const responseText = completion.choices[0]?.message?.content || 'I apologize, but I could not generate a response.';

    return responseText.trim();
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to generate response');
  }
}

