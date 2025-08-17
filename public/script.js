const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
// This function creates and appends a message to the chat box.
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box to show the latest message
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Return the message element to allow modification
}

/**
 * Formats the AI response text.
 * Converts simple markdown (bold, italics, newlines) to HTML.
 * This makes the response look more like a formatted article.
 * @param {string} text - The raw text from the AI response.
 * @returns {string} - The formatted HTML string.
 */
function formatResponse(text) {
  // First, escape any special HTML characters to prevent XSS attacks.
  const escapedText = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  // Then, convert markdown-like syntax to HTML tags.
  let html = escapedText
    // Convert **bold** to <b> tags
    .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
    // Convert *italic* to <i> tags
    .replace(/\*(.*?)\*/g, '<i>$1</i>')
    // Convert newlines to <br> tags for line breaks
    .replace(/\n/g, '<br>');

  return html;
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Add the user's message to the chat box
  appendMessage('user', userMessage);
  input.value = '';
  input.focus();

  // 2. Show a temporary "Thinking..." bot message
  const thinkingMessage = appendMessage('bot', 'Gemini is thinking...');

  try {
    // 3. Send the user's message to the backend API
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    // 4. Replace the "Thinking..." message with the AI's reply
    if (data && data.result) {
      // Use innerHTML to render formatted text (like an article)
      thinkingMessage.innerHTML = formatResponse(data.result);
    } else {
      // 5. Handle cases where no result is received
      thinkingMessage.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Failed to fetch:', error);
    // 5. Handle fetch errors
    thinkingMessage.textContent = 'Failed to get response from server.';
  }
});
