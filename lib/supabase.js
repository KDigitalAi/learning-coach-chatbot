/**
 * Supabase client for storing chat messages
 * Reads credentials from environment variables
 */

import { createClient } from '@supabase/supabase-js';

// Lazy initialization - only create client when needed
let supabaseClient = null;

function getSupabaseClient() {
  if (!supabaseClient) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Missing Supabase environment variables');
    }

    supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
  }
  return supabaseClient;
}

/**
 * Save a message to the database
 * @param {string} sessionId - Unique session identifier
 * @param {string} role - 'user' or 'assistant'
 * @param {string} content - Message content
 * @returns {Promise<Object>} Inserted message data
 */
export async function saveMessage(sessionId, role, content) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('messages')
    .insert([
      {
        session_id: sessionId,
        role: role,
        content: content,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error('Error saving message:', error);
    throw error;
  }

  return data;
}

/**
 * Get recent messages for a session (for context)
 * @param {string} sessionId - Session identifier
 * @param {number} limit - Number of recent messages to fetch (default: 10)
 * @returns {Promise<Array>} Array of message objects
 */
export async function getRecentMessages(sessionId, limit = 10) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching messages:', error);
    throw error;
  }

  // Return in chronological order (oldest first)
  return data ? data.reverse() : [];
}

