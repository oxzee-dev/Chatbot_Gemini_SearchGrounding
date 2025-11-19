import React, { useState, useRef, useEffect } from 'react';
import ChatMessage from './components/ChatMessage';
import AgentGraph from './components/AgentGraph';
import { Message, Role, AgentState } from './types';
import { streamGeminiResponse } from './services/geminiService';
import { GroundingChunk } from '@google/genai';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: Role.MODEL,
      text: "Hello! I'm your Gemini RAG assistant. I use Google Search to ground my answers. Ask me anything about current events, coding, or general knowledge.",
      timestamp: Date.now()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [agentState, setAgentState] = useState<AgentState>(AgentState.IDLE);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || agentState !== AgentState.IDLE) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      text: inputValue,
      timestamp: Date.now()
    };

    // Add User Message
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    
    // Add Placeholder Model Message
    const modelMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: modelMsgId,
      role: Role.MODEL,
      text: '',
      timestamp: Date.now(),
      isThinking: true
    }]);

    try {
      // Call API
      const history = messages; // Current history excluding the new one pending
      
      await streamGeminiResponse(
        history.concat(userMsg),
        userMsg.text,
        (streamedText) => {
           setMessages(prev => prev.map(msg => 
             msg.id === modelMsgId 
               ? { ...msg, text: streamedText, isThinking: false } 
               : msg
           ));
        },
        (groundingChunks: GroundingChunk[]) => {
            setMessages(prev => prev.map(msg => 
                msg.id === modelMsgId 
                  ? { ...msg, groundingMetadata: groundingChunks } 
                  : msg
              ));
        },
        (newStateStr) => {
          const newState = AgentState[newStateStr as keyof typeof AgentState];
          if(newState) setAgentState(newState);
        }
      );

    } catch (error) {
      console.error("Chat error", error);
      setMessages(prev => prev.map(msg => 
        msg.id === modelMsgId 
          ? { ...msg, text: "Sorry, I encountered an error. Please check your API key configuration.", isThinking: false } 
          : msg
      ));
      setAgentState(AgentState.IDLE); // Reset state on error
    } finally {
       // Ensure we return to IDLE after a short delay if complete
       setTimeout(() => {
           setAgentState(prev => prev === AgentState.COMPLETE ? AgentState.IDLE : prev);
       }, 2000);
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-200 overflow-hidden">
      {/* Left: Chat Area */}
      <div className="flex-1 flex flex-col h-full relative">
        
        {/* Header */}
        <header className="h-16 border-b border-slate-800 flex items-center px-6 bg-slate-950/50 backdrop-blur z-20">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
               <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <h1 className="font-bold text-lg tracking-tight">GraphRAG <span className="text-blue-500 font-light">Gemini</span></h1>
          </div>
          <div className="ml-auto flex items-center space-x-4 text-xs text-slate-500">
            <span className="flex items-center"><span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>Online</span>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth pb-32">
           <div className="max-w-3xl mx-auto">
             {messages.map(msg => (
               <ChatMessage key={msg.id} message={msg} />
             ))}
             <div ref={messagesEndRef} />
           </div>
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-slate-950 via-slate-950 to-transparent z-20">
          <div className="max-w-3xl mx-auto">
             <form 
               onSubmit={handleSendMessage}
               className={`relative flex items-center bg-slate-900/90 border rounded-xl transition-all duration-300 shadow-xl
                 ${agentState !== AgentState.IDLE ? 'border-blue-500/30 ring-1 ring-blue-500/20 cursor-wait' : 'border-slate-700 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/50'}
               `}
             >
                <input 
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={agentState !== AgentState.IDLE ? "Agent is working..." : "Ask anything..."}
                  disabled={agentState !== AgentState.IDLE}
                  className="flex-1 bg-transparent border-none text-sm px-4 py-4 focus:outline-none text-slate-200 placeholder-slate-500 disabled:opacity-50"
                />
                <button 
                  type="submit"
                  disabled={!inputValue.trim() || agentState !== AgentState.IDLE}
                  className="p-2 mr-2 text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                   {agentState !== AgentState.IDLE ? (
                     <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                     </svg>
                   ) : (
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                   )}
                </button>
             </form>
             <div className="text-center mt-3 text-[10px] text-slate-600">
                Powered by Gemini 2.5 Flash & Google Search Grounding
             </div>
          </div>
        </div>
      </div>

      {/* Right: Agent Graph / RAG Visualizer */}
      <div className="w-[320px] hidden lg:block h-full">
        <AgentGraph currentState={agentState} />
      </div>
    </div>
  );
};

export default App;
