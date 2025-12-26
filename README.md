# Learning Coach Chatbot

A simple, adaptive chatbot that starts chatting immediately with no onboarding. Built with OpenAI, Supabase, and designed for Vercel deployment.

## Features

- 🚀 **Instant Start** - No forms, no setup, just start chatting
- 🧠 **Context-Aware** - Remembers conversation history within a session
- 💾 **Persistent Storage** - All conversations saved to Supabase
- 📱 **Responsive Design** - Works on desktop and mobile
- ⚡ **Vercel-Ready** - Structured for easy serverless deployment

## Project Structure

```
/
├── api/
│   └── chat.js              # Serverless backend (OpenAI + Supabase)
│
├── public/
│   ├── index.html           # Basic chat UI
│   ├── style.css            # Minimal styling
│   └── script.js            # Frontend JS (fetch only)
│
├── lib/
│   ├── openai.js            # OpenAI client
│   └── supabase.js          # Supabase client
│
├── .env.example
├── package.json
└── README.md
```

## Setup Instructions

### 1. Clone and Install

```bash
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required variables:
- `OPENAI_API_KEY` - Get from [OpenAI Platform](https://platform.openai.com/api-keys)
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_ANON_KEY` - Your Supabase anonymous key

### 3. Supabase Database Setup

Create a table in your Supabase project:

**Table: `messages`**

```sql
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Optional: Add index for faster queries
CREATE INDEX idx_messages_session_id ON messages(session_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
```

### 4. Local Development

```bash
npm run dev
```

This will start a local Express server at `http://localhost:3000`.

Open your browser and navigate to `http://localhost:3000` to start chatting!

### 5. Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

## How It Works

1. **Frontend** (`public/script.js`) - Handles UI interactions and sends POST requests to `/api/chat`
2. **Backend** (`api/chat.js`) - Processes messages, calls OpenAI, and saves to Supabase
3. **OpenAI** (`lib/openai.js`) - Generates natural responses using conversation context
4. **Supabase** (`lib/supabase.js`) - Stores all messages for persistence and context retrieval

## Conversation Flow

1. User types a message and clicks Send
2. Frontend sends POST request to `/api/chat` with message and session ID
3. Backend saves user message to Supabase
4. Backend retrieves recent conversation history
5. Backend calls OpenAI with conversation context
6. Backend saves assistant response to Supabase
7. Backend returns response to frontend
8. Frontend displays the response in the chat UI

## Session Management

- Each user gets a unique session ID stored in `localStorage`
- Session ID persists across page refreshes
- All messages are associated with a session ID for context retrieval

## Customization

### Change Chatbot Personality

Edit the system prompt in `lib/openai.js`:

```javascript
content: 'You are a friendly and helpful assistant...'
```

### Adjust Response Length

Modify `max_tokens` in `lib/openai.js`:

```javascript
max_tokens: 300, // Increase for longer responses
```

### Change OpenAI Model

Update the model in `lib/openai.js`:

```javascript
model: 'gpt-3.5-turbo', // or 'gpt-4', 'gpt-4-turbo', etc.
```

## Security Notes

- ✅ API keys are stored in environment variables (never exposed to frontend)
- ✅ All backend logic runs server-side
- ✅ Supabase uses row-level security (configure as needed)
- ⚠️ Session IDs are stored client-side (consider server-side sessions for production)

## Troubleshooting

### Messages not saving to Supabase
- Check that your Supabase credentials are correct
- Verify the `messages` table exists and has the correct schema
- Check Supabase logs for errors

### OpenAI API errors
- Verify your API key is valid and has credits
- Check OpenAI API status
- Review error messages in Vercel function logs

### CORS issues
- Vercel handles CORS automatically for serverless functions
- If deploying elsewhere, configure CORS headers

## License

MIT

