
// Removed GoogleGenAI client-side import
import { ALL_STYLES, ROOM_TYPES } from "../constants";
import { StagingStyle, RoomType } from "../types";
import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";

const MAX_RETRIES = 3;
const BASE_DELAY = 2000; // Start with 2 seconds

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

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

const getDataUrlMimeType = (dataUrl: string): string | null => {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
  return match ? match[1].toLowerCase() : null;
};

const encodeCanvasWithBudget = (
  canvas: HTMLCanvasElement,
  preferredMime: string | null,
  maxBase64Chars: number
): string => {
  if (preferredMime === 'image/png') {
    const pngDataUrl = canvas.toDataURL('image/png');
    if (pngDataUrl.length <= maxBase64Chars) {
      return pngDataUrl;
    }
  }

  for (const quality of [0.97, 0.94, 0.90]) {
    const jpegDataUrl = canvas.toDataURL('image/jpeg', quality);
    if (jpegDataUrl.length <= maxBase64Chars) {
      return jpegDataUrl;
    }
  }

  return canvas.toDataURL('image/jpeg', 0.88);
};

const resizeImage = async (
  base64Str: string,
  maxDimension: number,
  maxBase64Chars: number = 7_500_000
): Promise<{base64: string, width: number, height: number}> => {
  let src = base64Str;
  let fetchedBlob: Blob | null = null;
  const isHttp = base64Str.startsWith('http');

  if (isHttp) {
    try {
      const response = await fetch(base64Str, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      fetchedBlob = await response.blob();
      src = URL.createObjectURL(fetchedBlob);
    } catch (err) {
      // Fallback to proxy if direct fetch fails (CORS)
      try {
        const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(base64Str)}`;
        const response = await fetch(proxyUrl);
        if (!response.ok) throw new Error(`Proxy HTTP error! status: ${response.status}`);
        fetchedBlob = await response.blob();
        src = URL.createObjectURL(fetchedBlob);
      } catch (proxyErr) {
        console.error("Failed to fetch image for resizing:", proxyErr);
        throw new Error("Failed to load image for resizing");
      }
    }
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    if (isHttp && !fetchedBlob) {
      img.crossOrigin = "anonymous";
    }
    
    img.onload = async () => {
      if (isHttp && src.startsWith('blob:')) {
        URL.revokeObjectURL(src);
      }
      
      let { width, height } = img;
      const needsDownscale = width > maxDimension || height > maxDimension;

      if (needsDownscale) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      } else {
        // Already within target dimensions: preserve original bytes without lossy canvas re-encoding
        if (isHttp && fetchedBlob) {
          try {
            const rawDataUrl = await blobToDataUrl(fetchedBlob);
            const blobMime = getDataUrlMimeType(rawDataUrl);
            const isSupportedMime = blobMime === 'image/jpeg' || blobMime === 'image/png' || blobMime === 'image/webp';
            if (isSupportedMime && rawDataUrl.length <= maxBase64Chars) {
              resolve({ base64: rawDataUrl, width, height });
              return;
            }
          } catch (err) {
            console.warn("Falling back to canvas encoding for fetched image:", err);
          }
        } else if (!isHttp && base64Str.length <= maxBase64Chars) {
          resolve({ base64: base64Str, width, height });
          return;
        }
      }
      
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ base64: base64Str, width, height });
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      const sourceMime = fetchedBlob?.type?.toLowerCase() || getDataUrlMimeType(base64Str);
      resolve({
        base64: encodeCanvasWithBudget(canvas, sourceMime, maxBase64Chars),
        width,
        height
      });
    };
    
    img.onerror = () => {
      if (isHttp && src.startsWith('blob:')) {
        URL.revokeObjectURL(src);
      }
      reject(new Error("Failed to load image for resizing"));
    };
    
    img.src = src;
  });
};

const getClosestSupportedAspectRatio = (width: number, height: number): string => {
  const targetRatio = width / height;
  const supportedRatios = [
    { ratio: 1/1, str: "1:1" },
    { ratio: 3/4, str: "3:4" },
    { ratio: 4/3, str: "4:3" },
    { ratio: 4/5, str: "4:5" },
    { ratio: 5/4, str: "5:4" },
    { ratio: 9/16, str: "9:16" },
    { ratio: 16/9, str: "16:9" },
    { ratio: 21/9, str: "21:9" },
    { ratio: 3/2, str: "3:2" },
    { ratio: 2/3, str: "2:3" },
    { ratio: 1/4, str: "1:4" },
    { ratio: 1/8, str: "1:8" },
    { ratio: 4/1, str: "4:1" },
    { ratio: 8/1, str: "8:1" }
  ];
  
  let closest = supportedRatios[0];
  let minDiff = Math.abs(targetRatio - closest.ratio);
  
  for (const r of supportedRatios) {
    const diff = Math.abs(targetRatio - r.ratio);
    if (diff < minDiff) {
      minDiff = diff;
      closest = r;
    }
  }
  
  return closest.str;
};

export const stageRoom = async (
  base64Image: string, 
  styleId: StagingStyle, 
  roomType: RoomType,
  refinementPrompt?: string,
  isRefinement: boolean = false,
  imageSize: "1K" | "2K" | "4K" = "2K",
  originalImage?: string
): Promise<string> => {
  const style = ALL_STYLES.find(s => s.id === styleId);
  const roomLabel = ROOM_TYPES.find(r => r.id === roomType)?.label || 'Room';
  
  if (!style) throw new Error("Invalid style selected");

  // Resize image based on requested output size to prevent "Unable to process input image" errors
  let maxDim = 1024;
  if (imageSize === "2K") maxDim = 2048;
  if (imageSize === "4K") maxDim = 4096;

  // Anchor refinements with both the untouched original photo (Image 1) and the current staged image (Image 2)
  const useOriginalAnchor = isRefinement && Boolean(originalImage) && originalImage !== base64Image;
  // Stay safely under Firebase callable's 10MB JSON payload limit when sending two images
  const perImageBudget = useOriginalAnchor ? 4_000_000 : 7_500_000;

  const { base64: processedBase64, width, height } = await resizeImage(base64Image, maxDim, perImageBudget);
  const processedOriginalBase64 = useOriginalAnchor && originalImage
    ? (await resizeImage(originalImage, maxDim, perImageBudget)).base64
    : undefined;
  const closestAspectRatio = getClosestSupportedAspectRatio(width, height);

  const anchoredRefinementInstruction = useOriginalAnchor
    ? `
    DUAL-IMAGE ANCHORING (ANTI-DEGRADATION):
    - You are provided TWO images:
      1. IMAGE 1 is the ORIGINAL UNTOUCHED camera photo — the exact ground truth for architecture, perspective, lighting, and natural surface sharpness.
      2. IMAGE 2 is the CURRENT STAGED image you are refining.
    - Keep all existing staged additions, removals, and edits from IMAGE 2 EXCEPT what the user's instruction specifically asks to change.
    - Restore and preserve crisp, original architectural textures (walls, ceilings, floors, windows, trim, brick, siding, cabinetry, permanent fixtures) directly from IMAGE 1 so repeated refinements never accumulate blur, compression artifacts, or drift.
  `
    : '';

  const architecturalPreservationInstruction = `
    CRITICAL ARCHITECTURAL PRESERVATION:
    - You MUST maintain absolute architectural fidelity. 
    - DO NOT change, warp, or distort the perspective of the room.
    - DO NOT crop or change the boundaries of the image.
    - DO NOT modify walls, floors, ceilings, windows, window frames, doors, baseboards, or crown molding.
    - All vertical lines in the architecture must remain perfectly vertical.
    - All built-in features like kitchen cabinetry, islands, and fireplaces must remain exactly as they appear in the original.
  `;

  const qualityInstruction = `
    QUALITY AND PHOTOREALISM TARGETS:
    - ALL generated content MUST be hyper-realistic and completely indistinguishable from real life.
    - Generate ultra-high resolution, razor-sharp textures for all added furniture, fabric, plants, and decor.
    - CRITICAL MATERIAL DETAIL: Absolutely DO NOT smudge, warp, or paint over external brickwork, masonry, stone facades, or siding. These must be perfectly physically preserved.
    - CRITICAL: Aggressively PREVENT any 'AI-smoothed', blurry, plastic, painted, or pixelated artifacts on new objects and environment.
    - CRITICAL EXTERIOR DETAIL: Foliage, grass blades, trees, and landscaping MUST be rendered with explicit micro-contrast, showing individual leaves and photographic crispness. Do NOT generate smeared or blobby green masses.
    - Match professional 8k real-estate photography standards with perfect focal sharpness, heavy realism, clean noise-free digital sensor output, and cinematic lighting.
  `;

  let prompt = '';

  // Special handling for Add/Remove Objects style
  if (styleId === 'add-remove') {
      if (!refinementPrompt || refinementPrompt.trim().length === 0) {
          throw new Error("You must enter a description in the Custom Refinement box for the 'Add/Remove Objects' style.");
      }

      prompt = `
        TASK: Precise Image Editing and Object Manipulation.
        CONTEXT: You are editing a photo of a ${roomLabel}.
        INSTRUCTION: "${refinementPrompt}"
        ${anchoredRefinementInstruction}
        ${architecturalPreservationInstruction}
        ${qualityInstruction}
        STRICT RULES:
        1. EXECUTE the instruction precisely (add, remove, or change specific items).
        2. FREEZE all other parts of the image.
        3. Ensure new objects fit the exact perspective and lighting of the scene.
        4. PRESERVE the exact dimensions and aspect ratio of the source.
      `;
  } 
  else if (styleId === 'empty') {
      prompt = `
        TASK: Professional Architectural Room Emptying.
        OBJECTIVE: ${style.prompt}
        ${refinementPrompt ? `USER REFINEMENT INSTRUCTIONS: ${refinementPrompt}` : ''}
        ${anchoredRefinementInstruction}
        ${architecturalPreservationInstruction}
        ${qualityInstruction}
        STRICT RULES:
        1. DELETE all loose furniture and clutter.
        2. MAINTAIN all architectural details with 100% fidelity.
        3. PRESERVE built-in features (cabinets, appliances, etc.).
        4. PRESERVE the exact dimensions and aspect ratio.
      `;
  }
  else if (isRefinement && refinementPrompt) {
      prompt = `
        TASK: Precise Image Editing for Real Estate.
        CONTEXT: You are editing a photo of a ${roomLabel}.
        INSTRUCTION: "${refinementPrompt}"
        ${anchoredRefinementInstruction}
        ${architecturalPreservationInstruction}
        ${qualityInstruction}
        STRICT RULES:
        1. EXECUTE the instruction precisely.
        2. FREEZE all other parts of the image.
        3. Maintain photorealism.
        4. PRESERVE the exact dimensions and aspect ratio.
      `;
  } else {
      // Standard Staging
      if (style.category === 'interior') {
        prompt = `
          TASK: Professional Virtual Real Estate Staging for a ${roomLabel}.
          STYLE TO APPLY: ${style.label} - ${style.prompt}
          ${refinementPrompt ? `USER REFINEMENT INSTRUCTIONS: ${refinementPrompt}` : ''}
          ${architecturalPreservationInstruction}
          ${qualityInstruction}
          STRICT RULES:
          1. Add high-end, realistic furniture appropriate for a ${roomLabel}.
          2. Only add or replace "loose" items.
          3. Perfect integration of lighting and shadows.
          4. PRESERVE the exact dimensions and aspect ratio.
        `;
      } else {
        prompt = `
          TASK: Professional Real Estate Photo Editing - Outdoor/Exterior Enhancement.
          STYLE TO APPLY: ${style.label} - ${style.prompt}
          ${refinementPrompt ? `USER REFINEMENT INSTRUCTIONS: ${refinementPrompt}` : ''}
          
          STRICT PRESERVATION RULES (DO NOT ALTER):
          - Do not modify the structure, proportions, materials, or colors of the house.
          - Do not alter rooflines, windows, doors, trim, driveway, walkways, or stonework.
          - Do not change camera angle, perspective, composition, or lens characteristics.
          - Do not introduce or remove objects (no furniture, cars, decor, or landscape redesign).
          - Maintain original shadows, lighting direction, and realism.

          OUTPUT REQUIREMENTS & REALISM:
          - Ultra-clean detail with no artifacts, halos, or texture smearing.
          - Professional real estate photography finish—crisp, natural, and believable.
          - No painterly effects, no stylization, no AI artifacts.
          - Ensure botanical realism (no generic or plastic-looking foliage).

          FAIL CONDITIONS (ABSOLUTELY DO NOT DO):
          - Do not alter driveway tone or texture.
          - Do not change brick color or siding.
          - Do not reshape landscaping beds.
          - Do not blur or simplify fine details.
        `;
      }
  }

  return callGenerateImageFunction({
    imageBase64: processedBase64,
    originalImageBase64: processedOriginalBase64,
    prompt,
    aspectRatio: closestAspectRatio,
    imageSize,
  });
};

interface GenerateImagePayload {
  imageBase64: string;
  originalImageBase64?: string;
  prompt: string;
  aspectRatio: string;
  imageSize: "1K" | "2K" | "4K";
}

const callGenerateImageFunction = async (payload: GenerateImagePayload): Promise<string> => {
  let lastError: Error | unknown;
  const timeout = payload.imageSize === "4K" ? 180000 : 120000;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const generateImage = httpsCallable<
        GenerateImagePayload,
        { base64: string; mimeType?: string }
      >(functions, 'generateImage', { timeout });

      const cleanPayload: GenerateImagePayload = {
        imageBase64: payload.imageBase64,
        prompt: payload.prompt,
        aspectRatio: payload.aspectRatio,
        imageSize: payload.imageSize,
      };
      if (payload.originalImageBase64) {
        cleanPayload.originalImageBase64 = payload.originalImageBase64;
      }

      const result = await generateImage(cleanPayload);
      const data = result.data;

      if (!data.base64) {
        throw new Error("No image data returned from generator APIs");
      }

      const outputMimeType = data.mimeType || 'image/jpeg';
      return `data:${outputMimeType};base64,${data.base64}`;
    } catch (error: any) {
      // Prevent circular reference errors by creating a clean error object with only primitive properties
      const errorMsg = String(error?.message || "Unknown error occurred during generation");
      const safeError = new Error(errorMsg);

      // Safely copy code/status if they exist and are primitives
      if (error?.code && (typeof error.code === 'string' || typeof error.code === 'number')) {
        (safeError as any).code = error.code;
      }
      if (error?.status && (typeof error.status === 'string' || typeof error.status === 'number')) {
        (safeError as any).status = error.status;
      }

      lastError = safeError;

      const status = (safeError as any).status || (safeError as any).code;
      const isRetryable = status === 503 || status === 429;

      if (isRetryable && attempt < MAX_RETRIES) {
        const delay = BASE_DELAY * Math.pow(2, attempt);
        await sleep(delay);
        continue;
      }
      break;
    }
  }

  throw lastError;
};

/**
 * Re-renders an exterior staged photo at Native Gemini 4K (imageSize: "4K")
 * to preserve photographic micro-detail in foliage, grass, brickwork, siding,
 * wood grain, and fabric weave without GAN smoothing artifacts.
 */
export const upscaleExteriorNative4K = async (
  stagedImage: string,
  originalImage?: string
): Promise<string> => {
  const useOriginalAnchor = Boolean(originalImage) && originalImage !== stagedImage;
  const perImageBudget = useOriginalAnchor ? 4_000_000 : 7_500_000;
  const maxInputDim = 2560;

  const { base64: processedStaged, width, height } = await resizeImage(stagedImage, maxInputDim, perImageBudget);
  const processedOriginal = useOriginalAnchor && originalImage
    ? (await resizeImage(originalImage, maxInputDim, perImageBudget)).base64
    : undefined;
  const closestAspectRatio = getClosestSupportedAspectRatio(width, height);

  const anchorBlock = useOriginalAnchor
    ? `
    DUAL-IMAGE ARCHITECTURAL ANCHORING:
    - IMAGE 1 is the ORIGINAL UNTOUCHED camera photo (structural & texture ground truth).
    - IMAGE 2 is the APPROVED STAGED EXTERIOR image to master at native 4K.
    - Keep 100% of the approved exterior staging, sky, season, lighting, twilight glow, lawn, and edits from IMAGE 2.
    - Cross-reference IMAGE 1 to restore razor-sharp authentic brickwork, mortar lines, siding, roof shingles, window mullions, trim, stonework, and driveway texture on unmodified structural areas.
    `
    : `
    SINGLE-IMAGE 4K MASTERING:
    - Faithfully reproduce the exact composition, lighting, sky, foliage, and structure of the input photo at native 4K resolution.
    `;

  const prompt = `
    TASK: Native 4K Photographic Mastering for Real Estate Exterior Photography.
    ${anchorBlock}
    STRICT FIDELITY RULES:
    - Reproduce the exact framing, perspective, vertical architectural lines, colors, and lighting with ZERO creative changes, additions, or removals.
    - Render crisp, photographic 4K micro-detail: individual grass blades, distinct tree leaves and foliage, realistic bark, authentic brick/stone/siding textures, sharp roof shingles, natural wood grain, and outdoor fabric weave.
    - Maintain natural real-estate camera optics, realistic depth of field, accurate contact shadows, and subtle photographic texture — never waxy, oil-painted, or plastic smoothing.
    - Preserve exact aspect ratio and image boundaries without cropping or warping.
  `;

  return callGenerateImageFunction({
    imageBase64: processedStaged,
    originalImageBase64: processedOriginal,
    prompt,
    aspectRatio: closestAspectRatio,
    imageSize: "4K",
  });
};
