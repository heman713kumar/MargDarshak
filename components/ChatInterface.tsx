import React, { useState, useRef, useEffect } from 'react';
import { Message, UserRole, UserProfile, PathwayData } from '../types';
import { Send, User, Bot, Sparkles, AlertCircle, Menu, RefreshCcw } from 'lucide-react';
import { sendMessageToGemini } from '../services/geminiService';
import { SUGGESTED_QUESTIONS } from '../constants';
import ReactMarkdown from 'react-markdown';

interface ChatInterfaceProps {
  user: UserProfile;
  onPathwayGenerated: (data: PathwayData) => void;
  onReset: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ user, onPathwayGenerated, onReset }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Initial greeting handled by parent state triggering the API call, 
  // but we can add a local fake one if history is empty for immediate feedback
  useEffect(() => {
    if (messages.length === 0) {
        // Wait for the actual API response from App.tsx, usually
    }
  }, []);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await sendMessageToGemini(text);
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        timestamp: new Date(),
        structuredData: response.pathway
      };

      setMessages(prev => [...prev, aiMsg]);

      if (response.pathway) {
        onPathwayGenerated(response.pathway);
      }
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "I'm having trouble connecting to the server. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestions = SUGGESTED_QUESTIONS[user.role] || [];

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <div className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm z-10">
        <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
                <h1 className="font-bold text-slate-800">Margdarshak AI</h1>
                <p className="text-xs text-slate-500">Career Guide for {user.role}s</p>
            </div>
        </div>
        <button 
            onClick={onReset}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
            title="Start Over"
        >
            <RefreshCcw className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 space-y-4">
               <Bot className="w-12 h-12 text-indigo-300" />
               <p>Start conversation with Margdarshak...</p>
            </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[85%] md:max-w-[75%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              
              {/* Avatar */}
              <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center mt-1 mx-2 shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-white border border-slate-200 text-indigo-600'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-5 h-5" />}
              </div>

              {/* Bubble */}
              <div className={`p-4 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'
              }`}>
                <div className="prose prose-sm max-w-none prose-p:my-1 prose-headings:text-inherit prose-a:text-blue-300">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
                
                {/* Structured Data Indicator */}
                {msg.structuredData && (
                  <div className="mt-3 pt-3 border-t border-slate-100/20">
                    <button 
                        onClick={() => onPathwayGenerated(msg.structuredData!)}
                        className="flex items-center text-xs font-semibold bg-indigo-50 text-indigo-700 px-3 py-2 rounded-lg hover:bg-indigo-100 transition-colors w-full justify-center"
                    >
                        <Sparkles className="w-3 h-3 mr-2" />
                        View Generated Pathway
                    </button>
                  </div>
                )}
                
                <span className={`text-[10px] block mt-2 opacity-70 ${msg.role === 'user' ? 'text-indigo-100' : 'text-slate-400'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex w-full justify-start">
            <div className="flex max-w-[75%] flex-row">
              <div className="flex-shrink-0 h-8 w-8 rounded-full bg-white border border-slate-200 text-indigo-600 flex items-center justify-center mt-1 mx-2">
                 <Bot className="w-5 h-5" />
              </div>
              <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center space-x-2">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-200">
        
        {/* Quick Suggestions */}
        {messages.length < 2 && (
            <div className="flex overflow-x-auto gap-2 mb-3 pb-2 scrollbar-hide">
                {suggestions.map((q, idx) => (
                    <button
                        key={idx}
                        onClick={() => handleSend(q)}
                        className="whitespace-nowrap px-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 transition-colors"
                    >
                        {q}
                    </button>
                ))}
            </div>
        )}

        <div className="relative flex items-end bg-slate-50 border border-slate-300 rounded-2xl focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Type your message..."
            className="w-full bg-transparent border-none focus:ring-0 resize-none p-4 max-h-32 text-slate-800 placeholder-slate-400 text-sm"
            rows={1}
            style={{ minHeight: '52px' }}
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className={`p-3 m-1.5 rounded-xl transition-all ${
              input.trim() && !isLoading
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-center text-[10px] text-slate-400 mt-2">
          Margdarshak AI can make mistakes. Please verify important career information.
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;