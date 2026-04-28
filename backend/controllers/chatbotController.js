const { processMessage } = require('../services/chatbotService');
const { sendSuccess, sendError } = require('../utils/apiResponse');

exports.sendMessage = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message || !message.trim()) {
      return sendError(res, 'Message is required', 400);
    }

    const result = await processMessage(
      req.user._id,
      req.user.role,
      req.user.name,
      message.trim(),
      conversationHistory
    );

    sendSuccess(res, result, 'Response generated');
  } catch (error) {
    console.error('Chatbot error:', error.message);
    sendError(res, 'Failed to generate response. Please try again.');
  }
};
