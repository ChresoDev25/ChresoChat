import React, { useState, useRef, useEffect } from 'react';
import { Message, Sender, QuickLink } from './types';
import { sendMessageToGemini } from './services/geminiService';
import MessageBubble from './components/MessageBubble';

const QUICK_LINKS: QuickLink[] = [
  { label: 'Apply Now', url: 'https://chresouniversity.edu.zm/apply', icon: '📝' },
  { label: 'Student Portal', url: 'https://chremis.chresouniversity.edu.zm/', icon: '🎓' },
  { label: 'Fees', url: 'https://chresouniversity.edu.zm/fees', icon: '💰' },
  { label: 'Programmes', url: 'https://chresouniversity.edu.zm/programmes', icon: '📚' },
];

const SUGGESTED_QUESTIONS = [
  "How do I apply online?",
  "What are the nursing entry requirements?",
  "How much are tuition fees?",
  "I forgot my portal password."
];

function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: "Hello! I am the Chreso University AI Assistant. I can help you with admissions, fees, portal issues, and program details using information from our official website. How can I assist you today?",
      sender: Sender.BOT,
      timestamp: new Date(),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: text,
      sender: Sender.USER,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Prepare history for API (convert internal Message format to API format)
      // Limit history to last 10 messages to save tokens/context
      const apiHistory = messages.slice(-10).map(m => ({
        role: m.sender === Sender.USER ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const response = await sendMessageToGemini(text, apiHistory);

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.text,
        sender: Sender.BOT,
        timestamp: new Date(),
        groundingChunks: response.groundingChunks
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm having trouble connecting to the university information right now. Please try again later or contact admissions@chresouniversity.edu.zm.",
        sender: Sender.BOT,
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      // Keep focus on input for desktop users
      if (window.innerWidth > 768) {
        inputRef.current?.focus();
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputValue);
    }
  };

  const startNewChat = () => {
    setMessages([
      {
        id: 'welcome',
        text: "Hello! I am the Chreso University AI Assistant. I can help you with admissions, fees, portal issues, and program details using information from our official website. How can I assist you today?",
        sender: Sender.BOT,
        timestamp: new Date(),
      }
    ]);
    setInputValue('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      {/* Header */}
      <header className="bg-white shadow-sm z-10 px-4 py-3 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#00a65a] rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
            CU
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-800 leading-tight">Chreso University</h1>
            <p className="text-xs text-green-600 font-medium">Official AI Assistant</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex gap-2">
             {QUICK_LINKS.map((link) => (
               <a 
                 key={link.label}
                 href={link.url}
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="text-xs bg-gray-100 hover:bg-green-50 hover:text-[#00a65a] text-gray-600 px-3 py-1.5 rounded-full transition-colors font-medium flex items-center gap-1"
               >
                 <span>{link.icon}</span> {link.label}
               </a>
             ))}
          </div>
          
          <button
            onClick={startNewChat}
            className="flex items-center justify-center p-2 text-gray-500 hover:bg-green-50 hover:text-[#00a65a] rounded-full transition-colors border border-transparent hover:border-green-100"
            title="Start New Chat"
            aria-label="Start New Chat"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto px-4 py-6 scrollbar-hide relative max-w-4xl mx-auto w-full">
        <div className="space-y-2">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-start mb-4">
               <div className="bg-white border border-gray-100 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm">
                 <div className="flex gap-1">
                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s'}}></div>
                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s'}}></div>
                 </div>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Footer / Input Area */}
      <footer className="bg-white border-t border-gray-200 p-4 pb-6 md:pb-6 z-10">
        <div className="max-w-4xl mx-auto w-full space-y-4">
          
          {/* Suggestions (only show if few messages or idle) */}
          {messages.length < 3 && !isLoading && (
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {SUGGESTED_QUESTIONS.map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(q)}
                  className="whitespace-nowrap px-4 py-2 bg-green-50 text-[#00a65a] text-sm rounded-full border border-green-100 hover:bg-[#00a65a] hover:text-white transition-colors flex-shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <div className="relative flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask about admissions, fees, or programs..."
              className="flex-1 bg-gray-50 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#00a65a] focus:border-transparent transition-all shadow-sm"
              disabled={isLoading}
            />
            <button
              onClick={() => handleSendMessage(inputValue)}
              disabled={!inputValue.trim() || isLoading}
              className={`p-3.5 rounded-xl flex items-center justify-center transition-all shadow-sm ${
                !inputValue.trim() || isLoading
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-[#00a65a] text-white hover:bg-green-700 active:scale-95'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
              </svg>
            </button>
          </div>
          <p className="text-center text-[10px] text-gray-400">
            Information provided by AI based on official Chreso University sources. Verify details with admissions.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;