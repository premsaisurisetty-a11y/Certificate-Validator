import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, XCircle, Bot, ChevronRight, Loader2 } from 'lucide-react';
import { generateChatResponse } from '../services/geminiService';
import { ChatMessage } from '../types';

export const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { sender: 'bot', text: 'Hello! I am CertBot. I help verify document authenticity.' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userText = input;
    setInput('');
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setIsLoading(true);

    // Prepare history for API (simplified for this demo to just last message context if needed, but service handles single turn well)
    const reply = await generateChatResponse([], userText);
    
    setMessages(prev => [...prev, { sender: 'bot', text: reply }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="bg-white border rounded-xl shadow-2xl w-80 h-96 flex flex-col mb-4 overflow-hidden animate-[fadeIn_0.3s_ease-out]">
          <div className="bg-indigo-600 p-3 text-white flex justify-between items-center shadow-md">
            <span className="font-bold flex items-center gap-2">
              <Bot size={18} className="animate-pulse" /> CertBot AI
            </span>
            <button onClick={() => setIsOpen(false)} className="hover:bg-indigo-700 rounded p-1 transition-colors">
              <XCircle size={18} />
            </button>
          </div>
          
          <div className="flex-1 p-3 overflow-y-auto bg-slate-50 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div 
                  className={`max-w-[85%] p-2.5 rounded-2xl text-xs shadow-sm leading-relaxed ${
                    msg.sender === 'user' 
                      ? 'bg-indigo-600 text-white rounded-br-none' 
                      : 'bg-white border text-gray-700 rounded-bl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border text-gray-500 p-2 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2">
                   <Loader2 size={12} className="animate-spin"/> <span className="text-xs">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 border-t bg-white flex gap-2">
            <input 
              className="flex-1 text-xs p-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" 
              value={input} 
              placeholder="Ask about verification..."
              onChange={e => setInput(e.target.value)} 
              onKeyPress={e => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend} 
              disabled={isLoading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg transition-colors disabled:opacity-50"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95 group"
      >
        <MessageSquare size={24} className="group-hover:rotate-12 transition-transform" />
      </button>
    </div>
  );
};
