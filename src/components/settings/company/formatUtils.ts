
import { supabase } from "@/integrations/supabase/client";

export const formatInputs = {
  formatCNPJ: (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/^(\d{2})(\d)/, "$1.$2")
      .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d)/, ".$1/$2")
      .replace(/(\d{4})(\d)/, "$1-$2")
      .slice(0, 18);
  },

  formatCEP: (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/^(\d{5})(\d)/, "$1-$2")
      .slice(0, 9);
  },

  formatPhone: (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/^(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d)/, "$1-$2")
      .slice(0, 14);
  },

  formatCellphone: (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/^(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d)/, "$1-$2")
      .slice(0, 15);
  }
};

export const resizeImage = (file: File): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 200;
      canvas.height = 200;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Não foi possível obter o contexto do canvas'));
        return;
      }
      
      // Desenhar a imagem mantendo a proporção
      const aspectRatio = img.width / img.height;
      let drawWidth = 200;
      let drawHeight = 200;
      let offsetX = 0;
      let offsetY = 0;
      
      if (aspectRatio > 1) {
        // Imagem mais larga que alta
        drawHeight = 200 / aspectRatio;
        offsetY = (200 - drawHeight) / 2;
      } else {
        // Imagem mais alta que larga
        drawWidth = 200 * aspectRatio;
        offsetX = (200 - drawWidth) / 2;
      }
      
      // Preencher o fundo com branco (opcional)
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, 200, 200);
      
      // Desenhar a imagem centralizada
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      
      // Converter para blob
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Falha ao converter canvas para blob'));
        }
      }, file.type);
    };
    
    img.onerror = () => {
      reject(new Error('Erro ao carregar a imagem'));
    };
  });
};

export const checkBucketExists = async (bucketName: string): Promise<boolean> => {
  try {
    console.log(`Verificando se o bucket '${bucketName}' existe...`);
    
    // Primeiro tentar listar arquivos no bucket para verificar se ele existe
    const { data: listData, error: listError } = await supabase.storage
      .from(bucketName)
      .list();
    
    if (!listError) {
      console.log(`Bucket '${bucketName}' existe e pode ser acessado.`);
      return true;
    }
    
    console.log(`Erro ao listar arquivos:`, listError);
    
    // Se houver erro na listagem, verificar se o bucket existe
    const { data: bucketData, error: bucketError } = await supabase.storage
      .getBucket(bucketName);
    
    if (bucketError) {
      console.log(`Erro ao verificar bucket ${bucketName}:`, bucketError);
      return false;
    }
    
    console.log(`Bucket '${bucketName}' existe.`);
    return !!bucketData;
  } catch (error) {
    console.error(`Exceção ao verificar bucket ${bucketName}:`, error);
    return false;
  }
};
