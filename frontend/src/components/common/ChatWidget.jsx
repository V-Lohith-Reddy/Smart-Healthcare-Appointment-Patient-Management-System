import { useState, useRef, useEffect } from 'react';
import { FiMessageCircle, FiX, FiSend } from 'react-icons/fi';
import useAuth from '../../hooks/useAuth';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const roleConfig = {
  patient: {
    bg: 'bg-sky-600',
    hover: 'hover:bg-sky-700',
    light: 'bg-sky-50',
    text: 'text-sky-600',
    bubble: 'bg-sky-600',
    ring: 'focus:ring-sky-500',
    title: 'Health Assistant',
    greeting: (name) =>
      `Hi ${name}! 👋 I can help you with:\n• Analyzing your symptoms & suggesting doctors\n• Explaining your prescriptions & medications\n• Checking your appointment status\n• Health tips based on your conditions\n\nHow can I help you today?`,
  },
  doctor: {
    bg: 'bg-emerald-600',
    hover: 'hover:bg-emerald-700',
    light: 'bg-emerald-50',
    text: 'text-emerald-600',
    bubble: 'bg-emerald-600',
    ring: 'focus:ring-emerald-500',
    title: 'Clinical Assistant',
    greeting: (name) =>
      `Hello Dr. ${name}! 👋 I can assist you with:\n• Summarizing today's patient schedule\n• Flagging critical patients with multiple conditions\n• Analyzing patient medical history\n• Tracking your appointment statistics\n\nWhat would you like to know?`,
  },
  admin: {
    bg: 'bg-purple-600',
    hover: 'hover:bg-purple-700',
    light: 'bg-purple-50',
    text: 'text-purple-600',
    bubble: 'bg-purple-600',
    ring: 'focus:ring-purple-500',
    title: 'Analytics Assistant',
    greeting: (name) =>
      `Welcome ${name}! 👋 I can help you with:\n• Daily hospital stats & reports\n• Department utilization analysis\n• Doctor workload distribution\n• Identifying busiest days & trends\n\nWhat would you like to analyze?`,
  },
};

const ChatWidget = () => {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const config = user ? roleConfig[user.role] || roleConfig.patient : roleConfig.patient;

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Add greeting when first opened
  const handleOpen = () => {
    setIsOpen(true);
    if (messages.length === 0 && user) {
      setMessages([
        {
          role: 'assistant',
          content: config.greeting(user.name),
        },
      ]);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const res = await api.post('/chatbot/message', {
        message: userMessage,
        conversationHistory: newMessages.slice(-10),
      });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: res.data.data.reply },
      ]);
    } catch (err) {
      const errorMsg =
        err.response?.data?.error ||
        'Sorry, I encountered an error. Please try again.';
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: errorMsg },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: config.greeting(user?.name || 'User'),
      },
    ]);
  };

  if (!isAuthenticated) return null;

  return (
    <>
      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[calc(100vw-2rem)] sm:w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className={`${config.bg} text-white px-4 py-3 flex items-center justify-between shrink-0`}>
            <div>
              <h3 className="font-semibold text-sm">{config.title}</h3>
              <p className="text-xs opacity-80 capitalize">{user?.role} mode</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={clearChat}
                className="text-xs opacity-70 hover:opacity-100 px-2 py-1 rounded"
                title="Clear chat"
              >
                Clear
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/20 rounded"
              >
                <FiX size={18} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed ${
                    msg.role === 'user'
                      ? `${config.bubble} text-white rounded-br-md`
                      : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md shadow-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 border-t border-gray-200 bg-white shrink-0">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your message..."
                disabled={isLoading}
                className={`flex-1 px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 ${config.ring} focus:border-transparent outline-none disabled:opacity-50`}
              />
              <button
                onClick={sendMessage}
                disabled={isLoading || !input.trim()}
                className={`${config.bg} ${config.hover} text-white p-2.5 rounded-xl disabled:opacity-50 transition shrink-0`}
              >
                <FiSend size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => (isOpen ? setIsOpen(false) : handleOpen())}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 ${config.bg} ${config.hover} text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-105`}
        title={isOpen ? 'Close chat' : 'Open AI Assistant'}
      >
        {isOpen ? <FiX size={24} /> : <FiMessageCircle size={24} />}
      </button>
    </>
  );
};

export default ChatWidget;
