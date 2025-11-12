
import React from 'react';
import { ChatMessage } from '../types';
import { UserIcon, BotIcon, LinkIcon } from './Icons';

interface ChatBubbleProps {
  message: ChatMessage;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  
  const formattedText = message.text.split('\n').map((line, i) => (
    <React.Fragment key={i}>
      {line}
      <br />
    </React.Fragment>
  ));

  return (
    <div className={`flex items-start gap-4 mb-6 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600">
          <BotIcon className="w-6 h-6 text-cyan-400" />
        </div>
      )}
      <div className={`max-w-xl ${isUser ? 'order-1' : 'order-2'}`}>
        <div
          className={`px-5 py-3 rounded-2xl shadow-md ${
            isUser
              ? 'bg-blue-600 text-white rounded-br-none'
              : 'bg-slate-800 text-slate-200 rounded-bl-none'
          }`}
        >
          <p className="whitespace-pre-wrap">{formattedText}</p>
        </div>
        {!isUser && message.groundingMetadata?.groundingChunks && message.groundingMetadata.groundingChunks.length > 0 && (
          <div className="mt-3 text-xs text-slate-500">
            <h4 className="font-semibold text-slate-400 mb-2">参照ソース:</h4>
            <ul className="space-y-1.5">
              {message.groundingMetadata.groundingChunks.map((chunk, index) => (
                <li key={index}>
                  <a
                    href={chunk.web.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 hover:text-cyan-400 transition-colors"
                  >
                    <LinkIcon className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{chunk.web.title || chunk.web.uri}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center border border-slate-500 order-2">
          <UserIcon className="w-6 h-6 text-slate-300" />
        </div>
      )}
    </div>
  );
};

export default ChatBubble;
