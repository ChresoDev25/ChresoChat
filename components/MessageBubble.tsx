import React from 'react';
import { Message, Sender } from '../types';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === Sender.USER;

  // Function to format text with simplified markdown-like rendering for links/bold
  const formatText = (text: string) => {
    return text.split('\n').map((line, i) => (
      <p key={i} className={`min-h-[1rem] ${i > 0 ? 'mt-2' : ''}`}>
        {line}
      </p>
    ));
  };

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-3 shadow-sm ${
          isUser
            ? 'bg-[#00a65a] text-white rounded-tr-sm'
            : 'bg-white text-gray-800 border border-gray-100 rounded-tl-sm'
        }`}
      >
        <div className={`text-sm leading-relaxed ${isUser ? 'text-white' : 'text-gray-800'}`}>
          {formatText(message.text)}
        </div>

        {/* Grounding Sources (Citations) */}
        {!isUser && message.groundingChunks && message.groundingChunks.length > 0 && (
          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Sources</p>
            <div className="flex flex-wrap gap-2">
              {message.groundingChunks.map((chunk, index) => (
                chunk.web?.uri ? (
                  <a
                    key={index}
                    href={chunk.web.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-xs bg-gray-50 text-[#00a65a] hover:bg-[#00a65a] hover:text-white border border-[#00a65a] px-2 py-1 rounded transition-colors duration-200 truncate max-w-full"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    {chunk.web.title || "Official Source"}
                  </a>
                ) : null
              ))}
            </div>
          </div>
        )}

        <div className={`text-[10px] mt-1 text-right opacity-70 ${isUser ? 'text-green-100' : 'text-gray-400'}`}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;