import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, Languages, Info, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { sendMessage, Message } from './services/geminiService';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: 'Hujambo! Mimi ni Msaidizi wako wa AI. Unaweza kuniuliza chochote kwa Kiswahili. Nitakusaidia kwa maswali, maelezo, au hata kupiga soga tu. Nikusaidie nini leo?'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const history = [...messages, userMessage];
      const stream = await sendMessage(history);
      
      let fullResponse = '';
      setMessages(prev => [...prev, { role: 'model', content: '' }]);

      for await (const chunk of stream) {
        const text = chunk.text;
        fullResponse += text;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = { role: 'model', content: fullResponse };
          return newMessages;
        });
      }
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, { 
        role: 'model', 
        content: 'Samahani, kuna hitilafu imetokea wakati wa kuchakata ujumbe wako. Tafadhali jaribu tena baada ya muda kidogo.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'model',
        content: 'Mazungumzo yamefutwa. Ninaweza kukusaidia vipi tena?'
      }
    ]);
  };

  return (
    <div className="flex flex-col h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E5E5E5] sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#4A90E2] rounded-xl flex items-center justify-center text-white shadow-lg">
            <Bot size={24} />
          </div>
          <div>
            <h1 className="font-semibold text-lg tracking-tight">Msaidizi AI</h1>
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-[#4A90E2]">
              <Sparkles size={10} />
              <span>Kiswahili Sanifu</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={clearChat}
            className="p-2 text-[#9E9E9E] hover:text-[#FF4A4A] transition-colors rounded-lg hover:bg-red-50"
            title="Futa Mazungumzo"
          >
            <Trash2 size={20} />
          </button>
          <div className="hidden md:flex flex-col items-end">
            <span className="text-xs font-medium text-[#9E9E9E]">Alternative ya ChatGPT</span>
            <span className="text-[10px] text-[#4A90E2] font-bold uppercase tracking-wider">Toleo la 1.0</span>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 max-w-4xl mx-auto w-full scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              id={`msg-${idx}`}
            >
              <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                msg.role === 'user' ? 'bg-[#1A1A1A] text-white' : 'bg-[#E5E5E5] text-[#4A4A4A]'
              }`}>
                {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
              </div>
              
              <div className={`max-w-[85%] px-4 py-3 rounded-2xl shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-[#1A1A1A] text-white rounded-tr-none' 
                  : 'bg-white text-[#1A1A1A] border border-[#E5E5E5] rounded-tl-none'
              }`}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="flex gap-4"
          >
            <div className="shrink-0 w-8 h-8 rounded-lg bg-[#E5E5E5] text-[#4A4A4A] flex items-center justify-center">
              <Bot size={18} />
            </div>
            <div className="flex items-center gap-2 text-[#9E9E9E] bg-white px-4 py-3 rounded-2xl border border-[#E5E5E5] shadow-sm">
              <Loader2 className="animate-spin" size={16} />
              <span className="text-xs font-medium italic">Inafikiri...</span>
            </div>
          </motion.div>
        )}
      </main>

      {/* Input Area */}
      <footer className="p-4 md:p-6 bg-white border-t border-[#E5E5E5]">
        <form 
          onSubmit={handleSubmit}
          className="max-w-4xl mx-auto relative flex items-center gap-3"
        >
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Andika ujumbe wako kwa Kiswahili hapa..."
              className="w-full pl-4 pr-12 py-3.5 bg-[#F8F9FA] border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4A90E2] focus:border-transparent transition-all placeholder:text-[#9E9E9E] text-sm"
              disabled={isLoading}
              id="chat-input"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[#1A1A1A] text-white rounded-lg hover:bg-[#333] transition-all disabled:bg-[#E5E5E5] disabled:text-[#9E9E9E] shadow-sm"
              id="send-button"
            >
              <Send size={18} />
            </button>
          </div>
        </form>
        <div className="max-w-4xl mx-auto mt-3 flex items-center justify-center gap-4 text-[10px] text-[#9E9E9E] font-medium uppercase tracking-widest">
          <div className="flex items-center gap-1">
            <Languages size={12} />
            <span>Kiswahili Pekee</span>
          </div>
          <div className="flex items-center gap-1">
            <Info size={12} />
            <span>Imewezeshwa na Gemini AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

