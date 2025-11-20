
import { useState } from "react";

const HF_API_KEY = (import.meta as any)?.env?.VITE_HF_TOKEN || "";
const HF_API_SUMMARY_URL = "https://api-inference.huggingface.co/models/facebook/bart-large-cnn";
const HF_API_SENTIMENT_URL = "https://api-inference.huggingface.co/models/distilbert-base-uncased-finetuned-sst-2-english";

export const useHuggingFaceAI = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const summarizeText = async (text: string) => {
    if (!text.trim()) return "";
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(HF_API_SUMMARY_URL, {
        method: "POST",
        headers: {
          ...(HF_API_KEY ? { "Authorization": `Bearer ${HF_API_KEY}` } : {}),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          inputs: text,
          parameters: {
            max_length: 100,
            min_length: 30,
          }
        }),
      });
      
      if (!response.ok) {
        throw new Error("Failed to get summary from Hugging Face API");
      }
      
      const result = await response.json();
      return Array.isArray(result) && result.length > 0 
        ? result[0].summary_text 
        : "Não foi possível gerar um resumo.";
        
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
      setError(errorMessage);
      console.error("Error using Hugging Face API:", err);
      return "Erro ao processar com IA";
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeSentiment = async (text: string) => {
    if (!text.trim()) return "";
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(HF_API_SENTIMENT_URL, {
        method: "POST",
        headers: {
          ...(HF_API_KEY ? { "Authorization": `Bearer ${HF_API_KEY}` } : {}),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inputs: text }),
      });
      
      if (!response.ok) {
        throw new Error("Failed to analyze sentiment with Hugging Face API");
      }
      
      const result = await response.json();
      
      if (Array.isArray(result) && result.length > 0) {
        // Find the positive sentiment score
        const positiveScore = result[0].find((item: any) => item.label === "POSITIVE")?.score ?? 0;
        
        // Determine sentiment based on positive score
        if (positiveScore > 0.75) return "Muito Positivo";
        if (positiveScore > 0.6) return "Positivo";
        if (positiveScore > 0.4) return "Neutro";
        if (positiveScore > 0.25) return "Negativo";
        return "Muito Negativo";
      }
      
      return "Sentimento Indeterminado";
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
      setError(errorMessage);
      console.error("Error using Hugging Face API:", err);
      return "Erro ao processar sentimento com IA";
    } finally {
      setIsLoading(false);
    }
  };

  const isApiAvailable = async () => {
    try {
      const response = await fetch(HF_API_SUMMARY_URL, {
        method: "HEAD",
        headers: HF_API_KEY ? { "Authorization": `Bearer ${HF_API_KEY}` } : {},
      });
      return response.ok;
    } catch (err) {
      console.error("Error checking API availability:", err);
      return false;
    }
  };

  return {
    summarizeText,
    analyzeSentiment,
    isApiAvailable,
    isLoading,
    error,
  };
};
