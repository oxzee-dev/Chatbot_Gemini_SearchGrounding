import React from 'react';
import { Message, Role } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  // Basic formatter to handle bold text and code blocks from markdown
  const formatText = (text: string) => {
    // Split by code blocks first to avoid formatting inside code
    const parts = text.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('```')) {
        // Code block
        const content = part.replace(/^```.*\n?|```$/g, '');
        return (
          <div key={index} className="bg-slate-950 p-3 rounded-md my-2 overflow-x-auto border border-slate-800 font-mono text-xs text-slate-300">
            <pre>{content}</pre>
          </div>
        );
      }
      
      // Inline formatting
      const lines = part.split('\n');
      return (
        <div key={index} className="whitespace-pre-wrap">
           {lines.map((line, lineIdx) => (
             <p key={lineIdx} className={lineIdx > 0 ? "mt-1" : ""}>
               {line.split(/(\*\*.*?\*\*)/g).map((segment, segIdx) => {
                 if (segment.startsWith('**') && segment.endsWith('**')) {
                   return <strong key={segIdx} className="text-blue-200 font-semibold">{segment.slice(2, -2)}</strong>;
                 }
                 return segment;
               })}
             </p>
           ))}
        </div>
      );
    });
  };

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6 group animate-fade-in`}>
      <div className={`flex flex-col max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
        
        {/* Avatar / Label */}
        <span className="text-xs text-slate-500 mb-1 px-1">
          {isUser ? 'You' : 'Gemini'}
        </span>

        {/* Message Bubble */}
        <div 
          className={`
            relative px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm
            ${isUser 
              ? 'bg-primary-600 text-white rounded-br-none' 
              : 'bg-slate-800/80 text-slate-200 rounded-bl-none border border-slate-700/50 backdrop-blur-sm'
            }
          `}
        >
          {formatText(message.text)}
          {message.isThinking && (
            <div className="flex items-center space-x-1 mt-2">
               <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
               <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
               <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          )}
        </div>

        {/* Grounding Sources */}
        {!isUser && message.groundingMetadata && message.groundingMetadata.length > 0 && (
          <div className="mt-3 px-1 w-full">
             <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-2">Sources</div>
             <div className="flex flex-wrap gap-2">
                {message.groundingMetadata.map((chunk, i) => {
                  if (chunk.web?.uri && chunk.web?.title) {
                    return (
                      <a 
                        key={i}
                        href={chunk.web.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-1 px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-blue-500/50 hover:text-blue-400 transition-colors text-xs text-slate-400 truncate max-w-[200px]"
                      >
                        <span className="truncate">{chunk.web.title}</span>
                        <svg className="w-3 h-3 opacity-50 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                      </a>
                    );
                  }
                  return null;
                })}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
