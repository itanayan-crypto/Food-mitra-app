import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, Bot, User, Utensils, Gift, MapPin, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import api from '../api/axios';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatbotProps {
  isFooterVisible?: boolean;
}

export default function Chatbot({ isFooterVisible = false }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Namaste! I am **MitraAI**, your personal FoodMitra assistant. Cravings, tracking, or flat 50% discounts—ask me anything! 🍕🍔',
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToBottom, 100);
    }
  }, [messages, isOpen]);

  // Handle message sending
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const history = [...messages, userMessage].map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const res = await api.post('/gemini/chat', { messages: history });
      const data = res.data;
      const botMessage: Message = {
        role: 'assistant',
        content: data.text || 'Sorry, I am having trouble understanding that right now. Try again!',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('Chatbot API error:', error);
      // Soft local helper warning
      const botMessage: Message = {
        role: 'assistant',
        content: "Oh, it looks like my culinary connection is slightly busy. No worries! Our automatic flat **50% discount** is active across all menus right now, and you can live-track any active order directly in the 'Orders' tab. What food are you craving? 🥘",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickReplies = [
    { text: 'Recommend best-sellers 🍛', value: 'Recommend me some best-sellers' },
    { text: 'Any discounts? 🎁', value: 'What promo codes or discounts are active?' },
    { text: 'How do I track order? 🛵', value: 'How do I track my live order?' },
    { text: 'Show spicy food! 🌶️', value: 'Recommend some spicy options' },
  ];

  // Render text containing markdown-like bold (**text**)
  const renderMessageContent = (content: string) => {
    const parts = content.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-bold text-slate-800">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div
      className="fixed bottom-14 right-3 sm:bottom-20 sm:right-6 z-[60] font-sans transition-all duration-300"
    >
      {/* Floating Action Button - styled exactly like the cute mascot in the footer image */}
      <motion.button
        id="chatbot-fab"
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 sm:w-16 sm:h-16 bg-[#ff8a3d] hover:bg-[#e87528] text-white rounded-2xl flex items-center justify-center shadow-xl shadow-orange-950/20 hover:shadow-orange-950/35 transition-all cursor-pointer relative border-2 border-white/10"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 45, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5]" />
            </motion.div>
          ) : (
            <motion.div
              key="mascot-face"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative w-full h-full flex flex-col items-center justify-center"
            >
              {/* Cute Mascot Eyes */}
              <div className="flex gap-2 mb-1 mt-0.5">
                {/* Left Eye */}
                <div className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 bg-white rounded-full flex items-center justify-center relative shadow-3xs">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-black rounded-full absolute bottom-0.5 right-0.5 sm:bottom-1 sm:right-1" />
                </div>
                {/* Right Eye */}
                <div className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 bg-white rounded-full flex items-center justify-center relative shadow-3xs">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-black rounded-full absolute bottom-0.5 right-0.5 sm:bottom-1 sm:right-1" />
                </div>
              </div>
              
              {/* Cute Mascot Smile */}
              <svg className="w-6 h-2.5 sm:w-7 sm:h-3 text-black mt-0.5" viewBox="0 0 24 10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <path d="M2 2c5 6 15 6 20 0" />
              </svg>

              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-green-500 border border-white"></span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="chatbot-window"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="absolute bottom-14 right-0 w-[290px] xs:w-[320px] sm:w-[370px] max-w-[calc(100vw-1rem)] h-[370px] sm:h-[460px] max-h-[calc(100vh-90px)] bg-white rounded-2xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-4 text-white flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center border border-white/10">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
                    MitraAI <span className="inline-block w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  </h3>
                  <p className="text-[11px] text-orange-100 font-mono tracking-wider">YOUR CULINARY SIDEKICK</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Message Pane */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
              {messages.map((msg, index) => {
                const isBot = msg.role === 'assistant';
                return (
                  <div
                    key={index}
                    className={`flex gap-2.5 ${isBot ? 'justify-start' : 'justify-end'}`}
                  >
                    {isBot && (
                      <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 self-end border border-orange-200/50">
                        <Utensils className="w-4 h-4" />
                      </div>
                    )}
                    <div
                      className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed shadow-xs ${
                        isBot
                          ? 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'
                          : 'bg-orange-500 text-white rounded-br-none font-medium'
                      }`}
                    >
                      {renderMessageContent(msg.content)}
                      <p
                        className={`text-[9px] mt-1 text-right ${
                          isBot ? 'text-slate-400' : 'text-orange-100'
                        }`}
                      >
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    {!isBot && (
                      <div className="w-7 h-7 rounded-lg bg-orange-500 text-white flex items-center justify-center shrink-0 self-end border border-orange-600/20">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Loader */}
              {isLoading && (
                <div className="flex gap-2.5 justify-start">
                  <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 self-end border border-orange-200/50 animate-bounce">
                    <Utensils className="w-4 h-4" />
                  </div>
                  <div className="bg-white text-slate-500 border border-slate-100 px-4 py-3 rounded-2xl rounded-bl-none text-xs flex items-center gap-1.5 shadow-xs">
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Replies */}
            <div className="px-4 py-2 bg-white border-t border-slate-50 flex gap-2 overflow-x-auto scrollbar-none shrink-0">
              {quickReplies.map((reply, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(reply.value)}
                  className="shrink-0 px-3 py-1.5 bg-slate-50 hover:bg-orange-50 hover:text-orange-600 text-slate-600 border border-slate-100 hover:border-orange-200 rounded-full text-xs font-semibold transition-all cursor-pointer shadow-2xs"
                >
                  {reply.text}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="p-3 bg-white border-t border-slate-100 flex gap-2 items-center"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask about food, offers, tracking..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-700"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className="w-10 h-10 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-100 text-white disabled:text-slate-400 rounded-xl flex items-center justify-center shadow-md shadow-orange-100 disabled:shadow-none transition-all cursor-pointer"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
