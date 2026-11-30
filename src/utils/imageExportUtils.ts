/**
 * Utilities for exporting images at specific resolutions and DPI.
 */

/**
 * Injects or replaces the EXIF/JFIF DPI headers in a base64 JPEG string.
 * @param base64 Output of canvas.toDataURL('image/jpeg')
 * @param dpi The DPI to set (e.g., 300)
 */
export const changeDpiDataUrl = (base64: string, dpi: number): string => {
  const dataParts = base64.split(',');
  if (dataParts.length !== 2) return base64;
  
  const headerString = dataParts[0];
  const isJpeg = headerString.includes('image/jpeg') || headerString.includes('image/jpg');
  
  if (!isJpeg) return base64; // DPI injection primarily implemented for JPEG here

  const binaryString = atob(dataParts[1]);
  const length = binaryString.length;
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  // JFIF marker check (FF E0 00 10 4A 46 49 46 00)
  if (
    bytes[0] === 0xFF && bytes[1] === 0xD8 && 
    bytes[2] === 0xFF && bytes[3] === 0xE0 &&
    bytes[6] === 0x4A && bytes[7] === 0x46 && bytes[8] === 0x49 && bytes[9] === 0x46 && bytes[10] === 0x00
  ) {
    // Modify JPEG JFIF headers in place
    // Byte 13: Units (1 = pixels/inch, 2 = pixels/cm)
    bytes[13] = 1; // dots per inch
    
    // Bytes 14/15: X density
    bytes[14] = Math.floor(dpi / 256);
    bytes[15] = dpi % 256;
    
    // Bytes 16/17: Y density
    bytes[16] = Math.floor(dpi / 256);
    bytes[17] = dpi % 256;
    
    // Reconstruct base64
    let modifiedBinary = '';
    const chunk = 8192;
    for (let i = 0; i < length; i += chunk) {
      modifiedBinary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunk)));
    }
    return `${headerString},${btoa(modifiedBinary)}`;
  }
  
  return base64; // Fallback if no valid JFIF block
};

const blobToDataUrl = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to convert blob to data URL"));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read image blob"));
    reader.readAsDataURL(blob);
  });
};

/**
 * Loads an image from a URL or Base64 string, downscales only if larger than
 * maxDimension (never artificially upscaling on canvas), optionally draws a
 * watermark, and applies DPI metadata without unnecessary JPEG re-encoding.
 */
export const resizeAndFormatImage = async (
  sourceUrl: string,
  maxDimension: number,
  dpi: number = 300,
  watermarkText?: string
): Promise<string> => {
  let src = sourceUrl;
  let fetchedBlob: Blob | null = null;
  const isHttp = src.startsWith('http');
  let isBlob = false;

  if (isHttp) {
    try {
      const response = await fetch(src, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`HTTP fetch failed: ${response.status}`);
      fetchedBlob = await response.blob();
      src = URL.createObjectURL(fetchedBlob);
      isBlob = true;
    } catch (err) {
      // Fallback to CORS proxy
      try {
        const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(src)}`;
        const response = await fetch(proxyUrl);
        if (!response.ok) throw new Error(`Proxy HTTP fetch failed: ${response.status}`);
        fetchedBlob = await response.blob();
        src = URL.createObjectURL(fetchedBlob);
        isBlob = true;
      } catch (proxyErr) {
        throw proxyErr;
      }
    }
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    // Only apply crossOrigin if it's a raw HTTP URL that we are directly hot-loading
    // Never apply crossOrigin to a synthetic Blob URL, as it throws browser security errors!
    if (isHttp && !isBlob) {
      img.crossOrigin = "anonymous";
    }
    
    img.onload = async () => {
      if (isHttp && src.startsWith('blob:')) {
        URL.revokeObjectURL(src);
      }
      
      let { width, height } = img;
      const needsDownscale = width > maxDimension || height > maxDimension;

      // Avoid unnecessary lossy canvas re-encoding when the source is already a JPEG
      // within target dimensions and no watermark needs to be drawn.
      if (!needsDownscale && !watermarkText) {
        if (!isHttp && /^data:image\/jpe?g;base64,/i.test(sourceUrl)) {
          return resolve(changeDpiDataUrl(sourceUrl, dpi));
        }
        if (isHttp && fetchedBlob && /^image\/jpe?g$/i.test(fetchedBlob.type)) {
          try {
            const rawJpegDataUrl = await blobToDataUrl(fetchedBlob);
            return resolve(changeDpiDataUrl(rawJpegDataUrl, dpi));
          } catch (err) {
            // Fall through to canvas encoding
          }
        }
      }
      
      // Only downscale if the image exceeds maxDimension — never upscale smaller images on canvas
      if (needsDownscale) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }
      
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return resolve(sourceUrl); // Fallback
      }
      
      // Maximize canvas scaling algorithms
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      
      ctx.drawImage(img, 0, 0, width, height);
      
      if (watermarkText) {
        ctx.save();
        const baseFontSize = Math.max(16, Math.floor(width * 0.012)); 
        ctx.font = `900 ${baseFontSize}px sans-serif`;
        
        const textMetrics = ctx.measureText(watermarkText);
        const textWidth = textMetrics.width;
        
        const paddingX = baseFontSize * 1.5;
        const paddingY = baseFontSize * 0.8;
        const buttonWidth = textWidth + paddingX * 2;
        const buttonHeight = baseFontSize + paddingY * 2;
        
        const margin = width * 0.02; // 2% margin from edges
        const x = width - buttonWidth - margin;
        const y = height - buttonHeight - margin;
        
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = "#ffffff";
        
        const radius = buttonHeight / 2;
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + buttonWidth - radius, y);
        ctx.quadraticCurveTo(x + buttonWidth, y, x + buttonWidth, y + radius);
        ctx.lineTo(x + buttonWidth, y + buttonHeight - radius);
        ctx.quadraticCurveTo(x + buttonWidth, y + buttonHeight, x + buttonWidth - radius, y + buttonHeight);
        ctx.lineTo(x + radius, y + buttonHeight);
        ctx.quadraticCurveTo(x, y + buttonHeight, x, y + buttonHeight - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();
        
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = "#000000";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(watermarkText, x + buttonWidth / 2, y + buttonHeight / 2);
        
        ctx.restore();
      }
      
      // Get highest quality JPEG base64
      const base64Jpeg = canvas.toDataURL('image/jpeg', 1.0);
      
      // Apply DPI
      const formattedBase64 = changeDpiDataUrl(base64Jpeg, dpi);
      resolve(formattedBase64);
    };
    
    img.onerror = () => {
      if (isHttp && src.startsWith('blob:')) {
        URL.revokeObjectURL(src);
      }
      reject(new Error("Failed to load image for resizing and formatting"));
    };
    
    img.src = src;
  });
};
