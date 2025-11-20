
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type ChatRole = "user" | "assistant";

type ChatHistory = Array<{
  role: ChatRole;
  content: string;
}>;

export const useGeminiAI = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatHistory>([]);

  const sendMessage = async (message: string) => {
    if (!message.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    // Add user message to chat history
    const updatedHistory: ChatHistory = [
      ...chatHistory,
      { role: "user", content: message }
    ];
    
    setChatHistory(updatedHistory);
    
    try {
      const { data, error } = await supabase.functions.invoke("gemini-chat", {
        body: {
          message,
          history: chatHistory
        },
      });
      
      if (error) throw new Error(error.message);
      
      // Add AI response to chat history
      setChatHistory([
        ...updatedHistory,
        { role: "assistant", content: data.response }
      ]);
      
      return data.response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erro desconhecido";
      setError(errorMessage);
      console.error("Erro ao usar a API Gemini:", err);
      return "Desculpe, ocorreu um erro ao processar sua mensagem.";
    } finally {
      setIsLoading(false);
    }
  };

  const clearChatHistory = () => {
    setChatHistory([]);
  };

  return {
    sendMessage,
    chatHistory,
    clearChatHistory,
    isLoading,
    error,
  };
};
