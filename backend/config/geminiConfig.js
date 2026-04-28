const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;

const getGenAI = () => {
  if (!genAI) {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key') {
      throw new Error('GEMINI_API_KEY is not configured. Please add your Gemini API key to the .env file.');
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
};

const getModel = () => {
  return getGenAI().getGenerativeModel({ model: 'gemini-2.5-flash' });
};

module.exports = { getModel };
