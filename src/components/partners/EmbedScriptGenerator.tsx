
import React, { useState, useRef } from "react";
import { Partner } from "@/types/auth";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ColorPicker } from "./ColorPicker";
import { Check, Copy, EyeIcon } from "lucide-react";
import { toast } from "sonner";

interface EmbedScriptGeneratorProps {
  partner: Partner;
}

export function EmbedScriptGenerator({ partner }: EmbedScriptGeneratorProps) {
  const [embedType, setEmbedType] = useState<string>("container");
  const [mainColor, setMainColor] = useState<string>("#0f172a");
  const [secondaryColor, setSecondaryColor] = useState<string>("#2563eb");
  const [buttonText, setButtonText] = useState<string>("Teste Grátis");
  const [containerTitle, setContainerTitle] = useState<string>("Experimente o Sistema ISODOC");
  const [copied, setCopied] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(false);
  
  const scriptRef = useRef<HTMLTextAreaElement>(null);

  const handleCopyScript = () => {
    if (scriptRef.current) {
      scriptRef.current.select();
      document.execCommand('copy');
      setCopied(true);
      toast.success("Script copiado para a área de transferência");
      
      setTimeout(() => {
        setCopied(false);
      }, 3000);
    }
  };

  const generateContainerScript = () => {
    return `<div id="isodoc-lead-container" style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; max-width: 500px;">
  <style>
    #isodoc-lead-container {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    }
    #isodoc-lead-form input, #isodoc-lead-form textarea {
      width: 100%;
      padding: 8px 12px;
      margin-bottom: 12px;
      border-radius: 4px;
      border: 1px solid #cbd5e1;
      font-size: 14px;
    }
    #isodoc-lead-form button {
      background-color: ${secondaryColor};
      color: white;
      border: none;
      border-radius: 4px;
      padding: 10px 16px;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s;
    }
    #isodoc-lead-form button:hover {
      opacity: 0.9;
    }
    #isodoc-lead-title {
      color: ${mainColor};
      font-size: 1.25rem;
      margin-bottom: 16px;
      font-weight: 600;
    }
    #isodoc-lead-success {
      display: none;
      color: #16a34a;
      font-weight: 500;
      text-align: center;
      padding: 16px;
    }
    #isodoc-lead-error {
      display: none;
      color: #dc2626;
      font-size: 14px;
      margin-bottom: 16px;
    }
    .isodoc-partner-label {
      display: block;
      margin-top: 16px;
      font-size: 11px;
      color: #64748b;
      text-align: center;
    }
  </style>

  <div id="isodoc-lead-title">${containerTitle}</div>
  
  <form id="isodoc-lead-form">
    <input type="text" name="name" placeholder="Nome completo" required>
    <input type="email" name="email" placeholder="E-mail" required>
    <input type="tel" name="phone" placeholder="Telefone">
    <input type="text" name="company" placeholder="Empresa">
    
    <div id="isodoc-lead-error"></div>
    <button type="submit">${buttonText}</button>
  </form>
  
  <div id="isodoc-lead-success">
    Obrigado! Entraremos em contato em breve.
  </div>
  
  <div class="isodoc-partner-label">
    Sistema ISODOC | Parceiro autorizado
  </div>

  <script>
    document.getElementById('isodoc-lead-form').addEventListener('submit', function(e) {
      e.preventDefault();
      
      var form = this;
      var errorEl = document.getElementById('isodoc-lead-error');
      
      var data = {
        name: form.elements.name.value,
        email: form.elements.email.value,
        phone: form.elements.phone.value,
        company: form.elements.company.value,
        partner_id: '${partner.id}'
      };
      
      fetch('https://otbnzdpcdeokjlhcsbce.supabase.co/functions/v1/register-partner-lead', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      })
      .then(function(response) {
        return response.json();
      })
      .then(function(result) {
        if (result.success) {
          form.style.display = 'none';
          document.getElementById('isodoc-lead-success').style.display = 'block';
        } else {
          errorEl.style.display = 'block';
          errorEl.textContent = result.message || 'Ocorreu um erro. Tente novamente.';
        }
      })
      .catch(function(error) {
        errorEl.style.display = 'block';
        errorEl.textContent = 'Ocorreu um erro. Tente novamente.';
        console.error('Error:', error);
      });
    });
  </script>
</div>`;
  };

  const generatePopupScript = () => {
    return `<div>
  <style>
    #isodoc-lead-button {
      background-color: ${secondaryColor};
      color: white;
      border: none;
      border-radius: 4px;
      padding: 10px 16px;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s;
    }
    #isodoc-lead-button:hover {
      opacity: 0.9;
    }
    #isodoc-lead-modal {
      display: none;
      position: fixed;
      z-index: 9999;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      overflow: auto;
      background-color: rgba(0,0,0,0.4);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    }
    #isodoc-lead-modal-content {
      background-color: #fff;
      margin: 10% auto;
      padding: 24px;
      border-radius: 8px;
      width: 90%;
      max-width: 500px;
    }
    #isodoc-lead-close {
      color: #aaa;
      float: right;
      font-size: 24px;
      font-weight: bold;
      cursor: pointer;
    }
    #isodoc-lead-close:hover {
      color: black;
    }
    #isodoc-lead-modal-title {
      color: ${mainColor};
      font-size: 1.25rem;
      margin-bottom: 16px;
      font-weight: 600;
    }
    #isodoc-modal-form input, #isodoc-modal-form textarea {
      width: 100%;
      padding: 8px 12px;
      margin-bottom: 12px;
      border-radius: 4px;
      border: 1px solid #cbd5e1;
      font-size: 14px;
    }
    #isodoc-modal-form button {
      background-color: ${secondaryColor};
      color: white;
      border: none;
      border-radius: 4px;
      padding: 10px 16px;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s;
    }
    #isodoc-modal-form button:hover {
      opacity: 0.9;
    }
    #isodoc-modal-error {
      display: none;
      color: #dc2626;
      font-size: 14px;
      margin-bottom: 16px;
    }
    #isodoc-modal-success {
      display: none;
      color: #16a34a;
      font-weight: 500;
      text-align: center;
      padding: 16px;
    }
    .isodoc-partner-modal-label {
      display: block;
      margin-top: 16px;
      font-size: 11px;
      color: #64748b;
      text-align: center;
    }
  </style>

  <button id="isodoc-lead-button">${buttonText}</button>

  <div id="isodoc-lead-modal">
    <div id="isodoc-lead-modal-content">
      <span id="isodoc-lead-close">&times;</span>
      
      <div id="isodoc-lead-modal-title">${containerTitle}</div>
      
      <form id="isodoc-modal-form">
        <input type="text" name="name" placeholder="Nome completo" required>
        <input type="email" name="email" placeholder="E-mail" required>
        <input type="tel" name="phone" placeholder="Telefone">
        <input type="text" name="company" placeholder="Empresa">
        
        <div id="isodoc-modal-error"></div>
        <button type="submit">${buttonText}</button>
      </form>
      
      <div id="isodoc-modal-success">
        Obrigado! Entraremos em contato em breve.
      </div>
      
      <div class="isodoc-partner-modal-label">
        Sistema ISODOC | Parceiro autorizado
      </div>
    </div>
  </div>

  <script>
    // Get modal elements
    var modal = document.getElementById("isodoc-lead-modal");
    var btn = document.getElementById("isodoc-lead-button");
    var span = document.getElementById("isodoc-lead-close");
    
    // Open modal on button click
    btn.onclick = function() {
      modal.style.display = "block";
    }
    
    // Close modal on X click
    span.onclick = function() {
      modal.style.display = "none";
    }
    
    // Close modal when clicking outside
    window.onclick = function(event) {
      if (event.target == modal) {
        modal.style.display = "none";
      }
    }
    
    // Form submission
    document.getElementById('isodoc-modal-form').addEventListener('submit', function(e) {
      e.preventDefault();
      
      var form = this;
      var errorEl = document.getElementById('isodoc-modal-error');
      
      var data = {
        name: form.elements.name.value,
        email: form.elements.email.value,
        phone: form.elements.phone.value,
        company: form.elements.company.value,
        partner_id: '${partner.id}'
      };
      
      fetch('https://otbnzdpcdeokjlhcsbce.supabase.co/functions/v1/register-partner-lead', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      })
      .then(function(response) {
        return response.json();
      })
      .then(function(result) {
        if (result.success) {
          form.style.display = 'none';
          document.getElementById('isodoc-modal-success').style.display = 'block';
        } else {
          errorEl.style.display = 'block';
          errorEl.textContent = result.message || 'Ocorreu um erro. Tente novamente.';
        }
      })
      .catch(function(error) {
        errorEl.style.display = 'block';
        errorEl.textContent = 'Ocorreu um erro. Tente novamente.';
        console.error('Error:', error);
      });
    });
  </script>
</div>`;
  };

  const getEmbedScript = () => {
    return embedType === "container" ? generateContainerScript() : generatePopupScript();
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="container" value={embedType} onValueChange={setEmbedType}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="container">Container Embutido</TabsTrigger>
          <TabsTrigger value="popup">Botão com Popup</TabsTrigger>
        </TabsList>
        
        <TabsContent value="container" className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Um formulário que pode ser embutido diretamente em uma área ou <i>container</i> do seu site.
          </p>
        </TabsContent>
        
        <TabsContent value="popup" className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Um botão que, quando clicado, abre um modal com o formulário de captura.
          </p>
        </TabsContent>
      </Tabs>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <h3 className="font-medium mb-4">Cores e Textos</h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mainColor">Cor Principal</Label>
              <ColorPicker value={mainColor} onChange={setMainColor} />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="secondaryColor">Cor do Botão</Label>
              <ColorPicker value={secondaryColor} onChange={setSecondaryColor} />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="containerTitle">Título do Formulário</Label>
              <Input
                id="containerTitle"
                value={containerTitle}
                onChange={(e) => setContainerTitle(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="buttonText">Texto do Botão</Label>
              <Input
                id="buttonText"
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
              />
            </div>
          </div>
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-medium">Código HTML</h3>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowPreview(!showPreview)}
            >
              <EyeIcon className="h-4 w-4 mr-2" />
              {showPreview ? "Esconder" : "Visualizar"}
            </Button>
          </div>
          
          <div className="space-y-4">
            <Textarea
              ref={scriptRef}
              rows={12}
              value={getEmbedScript()}
              readOnly
              className="font-mono text-xs"
            />
            
            <Button 
              onClick={handleCopyScript} 
              className="w-full"
              variant="secondary"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 mr-2" /> Copiado
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" /> Copiar Código
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {showPreview && (
        <Card>
          <CardContent className="p-6">
            <h3 className="font-medium mb-4">Prévia</h3>
            <div className="border rounded-md p-4 bg-background">
              <div dangerouslySetInnerHTML={{ __html: getEmbedScript() }} />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
