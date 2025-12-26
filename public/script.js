/**
 * Frontend JavaScript - UI only, no chatbot logic
 * Handles user interactions and API communication
 */

// Generate or retrieve session ID
function getSessionId() {
    let sessionId = localStorage.getItem('chatSessionId');
    if (!sessionId) {
        sessionId = generateUUID();
        localStorage.setItem('chatSessionId', sessionId);
    }
    return sessionId;
}

// Generate a simple UUID
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// DOM elements
const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');

// Initialize session
const sessionId = getSessionId();

// Format date for display
function formatDate(date) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = date.getDate();
    return `${month} ${day}`;
}

// Add a message to the chat UI
function addMessage(content, role) {
    const messageWrapper = document.createElement('div');
    messageWrapper.className = `message-wrapper ${role}`;
    
    // Add profile picture for assistant messages
    if (role === 'assistant') {
        const profilePic = document.createElement('div');
        profilePic.className = 'profile-pic';
        profilePic.textContent = 'LC';
        messageWrapper.appendChild(profilePic);
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = content;
    
    const dateDiv = document.createElement('div');
    dateDiv.className = 'message-date';
    dateDiv.textContent = formatDate(new Date());
    
    messageDiv.appendChild(contentDiv);
    messageDiv.appendChild(dateDiv);
    messageWrapper.appendChild(messageDiv);
    
    messagesContainer.appendChild(messageWrapper);
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Show typing indicator
function showTypingIndicator() {
    const typingWrapper = document.createElement('div');
    typingWrapper.className = 'typing-indicator';
    typingWrapper.id = 'typingIndicator';
    
    const profilePic = document.createElement('div');
    profilePic.className = 'profile-pic';
    profilePic.textContent = 'LC';
    typingWrapper.appendChild(profilePic);
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message assistant';
    messageDiv.innerHTML = '<span></span><span></span><span></span>';
    typingWrapper.appendChild(messageDiv);
    
    messagesContainer.appendChild(typingWrapper);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Remove typing indicator
function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Send message to backend
async function sendMessage() {
    const message = messageInput.value.trim();
    
    if (!message) {
        return;
    }
    
    // Disable input while processing
    messageInput.disabled = true;
    
    // Add user message to UI
    addMessage(message, 'user');
    messageInput.value = '';
    
    // Show typing indicator
    showTypingIndicator();
    
    try {
        // POST to API endpoint
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                sessionId: sessionId,
            }),
        });
        
        const data = await response.json();
        
        // Remove typing indicator
        removeTypingIndicator();
        
        if (!response.ok) {
            throw new Error(data.error || 'Failed to get response');
        }
        
        // Add assistant response to UI
        addMessage(data.response, 'assistant');
    } catch (error) {
        removeTypingIndicator();
        console.error('Error sending message:', error);
        addMessage('Sorry, I encountered an error. Please try again.', 'assistant');
    } finally {
        // Re-enable input
        messageInput.disabled = false;
        messageInput.focus();
    }
}

// Event listeners
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Focus input on load
messageInput.focus();

// Optional: Show a greeting message on first visit
if (!localStorage.getItem('hasSeenGreeting')) {
    setTimeout(() => {
        addMessage('Hello! I\'m here to help. What would you like to know?', 'assistant');
        localStorage.setItem('hasSeenGreeting', 'true');
    }, 500);
}

