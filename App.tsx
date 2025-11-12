
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { ChatMessage } from './types';
import ChatBubble from './components/ChatBubble';
import ChatInput from './components/ChatInput';
import { BotIcon, CarIcon } from './components/Icons';

const App: React.FC = () => {
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatRef = useRef<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const initChat = useCallback(() => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      chatRef.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: 'あなたは2025年式トヨタ4RUNNERのカスタムに関する専門家チャットエージェントです。公式マニュアルの情報と、Google検索で得られる最新のウェブ情報を比較検討し、ユーザーに最適なアドバイスを日本語で提供してください。回答は親しみやすく、分かりやすい言葉でお願いします。',
          tools: [{ googleSearch: {} }],
        },
      });

      setChatHistory([
        {
          role: 'model',
          text: 'こんにちは！2025年式トヨタ4RUNNERのカスタムについて、どんなことでも聞いてください。ウェブ上の最新情報と比較しながら、あなたにピッタリのプランを一緒に考えます。',
        },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred during initialization.');
      console.error(e);
    }
  }, []);

  useEffect(() => {
    initChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSendMessage = async (message: string) => {
    if (!message.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: message };
    setChatHistory((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      if (!chatRef.current) {
        throw new Error("Chat is not initialized.");
      }
      
      const response = await chatRef.current.sendMessage({ message });
      
      const modelMessage: ChatMessage = {
        role: 'model',
        text: response.text,
        groundingMetadata: response.candidates?.[0]?.groundingMetadata,
      };
      setChatHistory((prev) => [...prev, modelMessage]);

    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`Error: ${errorMessage}`);
      const errorResponse: ChatMessage = {
        role: 'model',
        text: `申し訳ありません、エラーが発生しました。もう一度お試しください。(${errorMessage})`,
      };
      setChatHistory((prev) => [...prev, errorResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-white font-sans">
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 p-4 shadow-md sticky top-0 z-10">
        <div className="container mx-auto flex items-center gap-4">
          <CarIcon className="w-8 h-8 text-cyan-400" />
          <div>
            <h1 className="text-xl font-bold text-slate-100">4Runner Custom Advisor</h1>
            <p className="text-sm text-slate-400">Powered by Gemini</p>
          </div>
        </div>
      </header>

      <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        <div className="container mx-auto max-w-4xl">
          {chatHistory.map((msg, index) => (
            <ChatBubble key={index} message={msg} />
          ))}
          {isLoading && (
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center">
                <BotIcon className="w-6 h-6 text-cyan-400" />
              </div>
              <div className="bg-slate-800 rounded-xl p-4 animate-pulse">
                <div className="h-4 bg-slate-700 rounded w-16"></div>
              </div>
            </div>
          )}
          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg">
              <p className="font-bold">Error</p>
              <p>{error}</p>
            </div>
          )}
        </div>
      </main>

      <footer className="bg-slate-900/60 backdrop-blur-sm border-t border-slate-700 sticky bottom-0">
        <div className="container mx-auto max-w-4xl p-2 md:p-4">
          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
        </div>
      </footer>
    </div>
  );
};

export default App;
