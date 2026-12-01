const { askLangflow } = require('../services/langflowService');
const Chat = require('../models/Chat');

// Save a user question and assistant reply to the user's chat history
async function saveChatTurn(userId, topic, userText, assistantText) {
  const existing = await Chat.findOne({ userId: userId, topic: topic });
  if (existing) {
    existing.messages.push({ role: 'user', text: userText });
    existing.messages.push({ role: 'assistant', text: assistantText });
    await existing.save();
    return;
  }

  await Chat.create({
    userId: userId,
    topic: topic,
    messages: [
      { role: 'user', text: userText },
      { role: 'assistant', text: assistantText },
    ],
  });
}

// Handle chat requests, forward to LangFlow, and save if logged in
async function sendChat(req, res) {
  try {
    const rawMessage = req.body.message;
    const rawTopic = req.body.topic;

    if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const message = rawMessage.trim();
    if (message.length > 500) {
      return res.status(400).json({ message: 'Message must be 500 characters or less' });
    }

    const topic = typeof rawTopic === 'string' ? rawTopic.trim() : '';
    const finalText = topic ? 'Current topic: ' + topic + '\n' + message : message;

    const reply = await askLangflow(finalText);
    if (req.user) {
      await saveChatTurn(req.user._id, topic, message, reply);
    }

    res.json({ reply: reply });
  } catch (error) {
    console.error('LangFlow chat error:', error.message);
    res.status(503).json({
      message: 'The assistant is unavailable right now. Please try again.',
    });
  }
}

// Return the latest 20 saved chats for the logged-in user
async function getChatHistory(req, res) {
  try {
    const chats = await Chat.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .limit(20);
    res.json(chats);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load chat history' });
  }
}

// Delete all saved chat history for the logged-in user
async function clearChatHistory(req, res) {
  try {
    await Chat.deleteMany({ userId: req.user._id });
    res.json({ message: 'Chat history cleared' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to clear chat history' });
  }
}

module.exports = {
  sendChat,
  getChatHistory,
  clearChatHistory,
};
