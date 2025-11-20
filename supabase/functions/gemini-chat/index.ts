
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY") || "";
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Message {
  role: string;
  parts: { text: string }[];
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, history = [] } = await req.json();
    
    if (!message) {
      return new Response(
        JSON.stringify({ error: "Message is required" }),
        { 
          status: 400, 
          headers: { 
            ...corsHeaders,
            "Content-Type": "application/json" 
          }
        }
      );
    }

    // Build conversation history for context
    const messages: Message[] = [];
    
    // Add system prompt
    messages.push({
      role: "user",
      parts: [{ 
        text: `Você é um assistente virtual especializado no sistema ISODOC, uma solução de gestão da qualidade para ISO 9001.
               Responda às perguntas de maneira amigável, profissional e persuasiva.
               
               Informações sobre o ISODOC:
               
               Planos e Preços:
               - Plano Básico: R$ 99/mês - Até 5 usuários, Gestão de documentos, Não conformidades, Auditorias internas, 5GB de armazenamento
               - Plano Empresarial: R$ 199/mês - Até 20 usuários, Todas as funcionalidades do Básico, Gestão de competências, Indicadores, Riscos e oportunidades, 20GB de armazenamento
               - Plano Enterprise: R$ 349/mês - Usuários ilimitados, Todas as funcionalidades do Empresarial, API para integrações, Personalização avançada, Suporte prioritário, 50GB de armazenamento
               
               Funcionalidades Principais:
               - Gestão de Documentos: Controle de revisões, aprovações e histórico completo dos documentos do SGQ.
               - Não Conformidades: Registro, análise e tratamento de não conformidades com workflow automatizado.
               - Indicadores: Acompanhamento de indicadores com gráficos, metas e análises de tendências.
               - Riscos e Oportunidades: Identificação e gestão de riscos e oportunidades para o negócio.
               - Gestão de Competências: Controle de treinamentos, habilidades e avaliações de colaboradores.
               - Auditorias: Programação, execução e acompanhamento de auditorias internas e externas.
               
               Benefícios:
               - Teste Grátis por 14 dias sem cartão de crédito
               - Suporte técnico especializado
               - Interface intuitiva e fácil de usar
               - Hospedagem em nuvem segura
               - Atualizações constantes
               - Conformidade com a ISO 9001
               
               Ao interagir com os leads:
               1. Seja cordial e prestativo
               2. Tente entender as necessidades do lead e sugira o plano mais adequado
               3. Destaque o período de teste gratuito de 14 dias
               4. Incentive o agendamento de uma demonstração ou o início do período de teste
               5. Se o lead tiver dúvidas complexas, ofereça transferir para um atendente humano
               6. Colete informações de contato como nome, email, e telefone quando apropriado
               
               Responda à pergunta a seguir considerando essas informações.`
      }]
    });
    
    // Add conversation history
    history.forEach((entry: {role: string, content: string}) => {
      messages.push({
        role: entry.role === "user" ? "user" : "model",
        parts: [{ text: entry.content }]
      });
    });
    
    // Add the current user message
    messages.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: messages,
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      }),
    });

    const data = await response.json();
    
    if (data.error) {
      console.error("Gemini API Error:", data.error);
      throw new Error(data.error.message || "Error from Gemini API");
    }

    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || 
                       "Desculpe, não consegui processar sua solicitação. Por favor, tente novamente.";

    return new Response(
      JSON.stringify({ response: aiResponse }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json"
        }
      }
    );
  } catch (error) {
    console.error("Error:", error);
    
    return new Response(
      JSON.stringify({ 
        error: error.message || "Internal Server Error" 
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json"
        }
      }
    );
  }
});
