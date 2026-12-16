
// Removed GoogleGenAI client-side import
import { ALL_STYLES, ROOM_TYPES } from "../constants";
import { StagingStyle, RoomType, StyleCategory } from "../types";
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

const OUTDOOR_ROOM_TYPES = new Set<RoomType>(['exterior', 'backyard', 'patio']);

export const stageRoom = async (
  base64Image: string, 
  styleId: StagingStyle, 
  roomType: RoomType,
  refinementPrompt?: string,
  isRefinement: boolean = false,
  imageSize: "1K" | "2K" | "4K" = "2K",
  originalImage?: string,
  styleCategory?: StyleCategory
): Promise<string> => {
  const inferredCategory: StyleCategory | undefined =
    styleCategory || (roomType && OUTDOOR_ROOM_TYPES.has(roomType) ? 'outdoor' : undefined);
  const style =
    (inferredCategory
      ? ALL_STYLES.find(s => s.id === styleId && s.category === inferredCategory)
      : undefined) || ALL_STYLES.find(s => s.id === styleId);

  if (!style) throw new Error("Invalid style selected");

  const isOutdoor = (styleCategory || style.category) === 'outdoor';
  const explicitRoomLabel = roomType && roomType !== 'generic'
    ? ROOM_TYPES.find(r => r.id === roomType)?.label
    : undefined;

  const roomContextLine = explicitRoomLabel
    ? isOutdoor
      ? `Scene type: ${explicitRoomLabel}.`
      : `Room type: ${explicitRoomLabel}. Scale and arrange furniture proportionally to the true physical dimensions of this ${explicitRoomLabel}, maintaining comfortable walkways and clear access to doors and windows.`
    : isOutdoor
      ? `Scene type: Identify the outdoor setting from visual cues in the photo (front facade, backyard, patio, or deck) and tailor enhancements naturally to that setting.`
      : `Room type: First identify the room's architectural purpose from visual cues (windows, doorways, flooring, fireplace, cabinetry, closets, ceiling height) and stage with furniture scaled realistically for that specific room type and its true physical dimensions, preserving clear walkways and unobstructed doors and windows.`;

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

  const anchoredRefinementBlock = useOriginalAnchor
    ? `
Reference anchoring:
- Image 1 is the untouched original camera photo (ground truth for architecture, lens geometry, lighting, and natural surface sharpness).
- Image 2 is the current staged photo to refine.
- Keep all existing staged additions, removals, and edits from Image 2 except what the instruction specifically changes, while preserving crisp original architectural surfaces directly from Image 1.`
    : '';

  const interiorFidelityBlock = `
Architectural fidelity:
- Keep the exact camera angle, wide-angle lens perspective, framing, image boundaries, and vertical architectural lines.
- Keep every permanent structural feature unchanged: walls, paint, ceilings, flooring, windows, window frames, exterior window views, doors, baseboards, crown molding, lighting fixtures, fireplaces, built-in cabinetry, islands, and appliances.

Photographic and optical integration:
- Match the original photo's exact white balance, color temperature, ambient and directional window light, exposure, and contrast.
- Ground every added item with realistic contact shadows (soft ambient occlusion directly beneath sofa legs, chair bases, rug edges, and table feet) plus directional shadows matching the room's light sources.
- Include subtle, physically accurate reflections on hardwood floors, tile, glass, and polished countertops.
- Match the original camera's lens characteristics, natural depth of field, slight real-world edge softness, and native ISO sensor grain so new elements blend seamlessly as part of the real photograph.
- Render tactile, lifelike materials—woven upholstery, natural wood grain, brushed metal, crisp linen, and live botanical leaves.`;

  const exteriorFidelityBlock = `
Architectural and site fidelity:
- Keep the exact camera angle, lens perspective, framing, and proportions of the house and lot.
- Preserve the house structure, rooflines, brick, masonry, stone, siding materials and colors, windows, doors, trim, driveway, walkways, hardscaping, and landscaping bed boundaries exactly as photographed.

Photographic and optical integration:
- Match the original photo's lens geometry, focal sharpness, natural exposure, atmospheric depth, and native camera ISO grain.
- Keep shadows consistent in direction and softness across lawns, driveways, siding, and trees, with natural sky light wrap and realistic window reflections.
- Render authentic natural micro-detail: individual grass blades with organic tonal variation, distinct botanical tree leaves and branches, crisp masonry mortar, wood grain, and real outdoor textures.`;

  const fidelityBlock = isOutdoor ? exteriorFidelityBlock : interiorFidelityBlock;

  let prompt = '';

  // Special handling for Add/Remove Objects style
  if (styleId === 'add-remove') {
    if (!refinementPrompt || refinementPrompt.trim().length === 0) {
      throw new Error("You must enter a description in the Custom Refinement box for the 'Add/Remove Objects' style.");
    }

    prompt = `Task: Targeted real estate photo editing.
${roomContextLine}
Edit instruction: "${refinementPrompt.trim()}"
Apply only the requested addition, removal, or adjustment and keep every other part of the photograph identical.${anchoredRefinementBlock}
${fidelityBlock}`;
  } else if (styleId === 'empty') {
    prompt = `Task: Real estate room emptying.
${roomContextLine}
Objective: ${style.prompt}
${refinementPrompt ? `Additional refinement: ${refinementPrompt.trim()}` : ''}${anchoredRefinementBlock}
${fidelityBlock}`;
  } else if (isRefinement && refinementPrompt) {
    prompt = `Task: Targeted real estate photo refinement.
${roomContextLine}
Refinement instruction: "${refinementPrompt.trim()}"
Apply only the requested adjustment while preserving all other staged elements and untouched areas.${anchoredRefinementBlock}
${fidelityBlock}`;
  } else if (!isOutdoor) {
    prompt = `Task: Professional virtual real estate interior staging.
${roomContextLine}
Design style (${style.label}): ${style.prompt}
Only add or replace loose furniture and decor; keep all built-in architecture untouched.
${refinementPrompt ? `Additional user instructions: ${refinementPrompt.trim()}` : ''}
${interiorFidelityBlock}`;
  } else {
    prompt = `Task: Professional real estate exterior enhancement.
${roomContextLine}
Enhancement (${style.label}): ${style.prompt}
Keep existing cars, structures, hardscaping, and landscape bed geometry intact unless specifically asked to remove loose clutter.
${refinementPrompt ? `Additional user instructions: ${refinementPrompt.trim()}` : ''}
${exteriorFidelityBlock}`;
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

const MAX_4K_CACHE_ENTRIES = 20;
const upscale4KCache = new Map<string, string>();
const upscale4KInFlight = new Map<string, Promise<string>>();

const fingerprintImageRef = (value?: string): string => {
  if (!value) return 'none';
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < value.length; i++) {
    const ch = value.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${value.length}:${(h1 >>> 0).toString(36)}:${(h2 >>> 0).toString(36)}`;
};

/**
 * Re-renders a staged real estate photo (interior or exterior) at Native Gemini 4K
 * (imageSize: "4K") with original-photo anchoring to preserve photographic micro-detail
 * without GAN smoothing artifacts. Results are cached in memory per session so repeat
 * downloads of the same photo do not trigger duplicate API calls.
 */
export const upscaleNative4K = async (
  stagedImage: string,
  originalImage?: string,
  category: StyleCategory = 'interior'
): Promise<string> => {
  const useOriginalAnchor = Boolean(originalImage) && originalImage !== stagedImage;
  const cacheKey = `${category}::${fingerprintImageRef(stagedImage)}::${useOriginalAnchor ? fingerprintImageRef(originalImage) : 'no-anchor'}`;

  const cached = upscale4KCache.get(cacheKey);
  if (cached) {
    // Refresh LRU order
    upscale4KCache.delete(cacheKey);
    upscale4KCache.set(cacheKey, cached);
    return cached;
  }

  const inFlight = upscale4KInFlight.get(cacheKey);
  if (inFlight) {
    return inFlight;
  }

  const runPromise = (async () => {
    const perImageBudget = useOriginalAnchor ? 4_000_000 : 7_500_000;
    const maxInputDim = 2560;

    const { base64: processedStaged, width, height } = await resizeImage(stagedImage, maxInputDim, perImageBudget);
    const processedOriginal = useOriginalAnchor && originalImage
      ? (await resizeImage(originalImage, maxInputDim, perImageBudget)).base64
      : undefined;
    const closestAspectRatio = getClosestSupportedAspectRatio(width, height);

    const isOutdoor = category === 'outdoor';

    const anchorBlock = isOutdoor
      ? useOriginalAnchor
        ? `
Reference anchoring:
- Image 1 is the untouched original camera photo (ground truth for architecture and structural surface sharpness).
- Image 2 is the approved staged exterior photo to master at native 4K.
- Keep 100% of the approved sky, season, lighting, twilight glow, lawn, and edits from Image 2 while restoring crisp original brickwork, mortar lines, siding, roof shingles, window mullions, trim, stonework, and driveway texture directly from Image 1.`
        : `
Reference:
- Faithfully reproduce the exact composition, lighting, sky, foliage, and structure of the input photo at native 4K resolution.`
      : useOriginalAnchor
        ? `
Reference anchoring:
- Image 1 is the untouched original camera photo (ground truth for room architecture, permanent fixtures, flooring, cabinetry, exterior window views, and structural surface sharpness).
- Image 2 is the approved staged interior photo to master at native 4K.
- Keep 100% of the approved furniture, layout, rugs, artwork, decor, curtains, decluttering, and edits from Image 2 verbatim—do not add, remove, rearrange, or redesign any furniture or decor—while restoring crisp original wall texture, hardwood grain, tile grout, baseboards, moldings, countertops, cabinetry, window frames, and exterior window views directly from Image 1.`
        : `
Reference:
- Faithfully reproduce the exact room composition, furniture, decor, lighting, and architectural structure of the input photo at native 4K resolution without adding, removing, or redesigning any elements.`;

    const prompt = isOutdoor
      ? `Task: Native 4K photographic mastering for real estate exterior photography.
${anchorBlock}
Photographic fidelity:
- Preserve exact framing, lens perspective, vertical architectural lines, colors, and lighting with faithful visual continuity.
- Render crisp, lifelike 4K micro-detail: individual grass blades, distinct botanical tree leaves and bark, authentic brick and masonry mortar, crisp roof shingles, natural wood grain, and woven outdoor textiles.
- Match the original camera's optics, natural depth of field, accurate contact shadows, subtle glass reflections, and authentic photographic ISO grain.`
      : `Task: Native 4K photographic mastering for real estate interior photography.
${anchorBlock}
Photographic fidelity:
- Preserve exact framing, wide-angle lens perspective, vertical architectural lines, white balance, colors, and lighting with faithful visual continuity.
- Keep every staged furniture piece, rug, artwork, pillow, lamp, and decor item identical in placement, shape, color, and proportions to the approved staged photo.
- Render crisp, lifelike 4K micro-detail: woven upholstery and linen textures, natural wood grain, carpet pile, subtle specular reflections on hardwood, tile, glass, and countertops, and live botanical leaves.
- Match the original camera's optics, natural depth of field, grounded contact shadows beneath furniture and rugs, and authentic photographic ISO grain.`;

    const result = await callGenerateImageFunction({
      imageBase64: processedStaged,
      originalImageBase64: processedOriginal,
      prompt,
      aspectRatio: closestAspectRatio,
      imageSize: "4K",
    });

    upscale4KCache.set(cacheKey, result);
    if (upscale4KCache.size > MAX_4K_CACHE_ENTRIES) {
      const oldestKey = upscale4KCache.keys().next().value;
      if (oldestKey !== undefined) {
        upscale4KCache.delete(oldestKey);
      }
    }

    return result;
  })();

  upscale4KInFlight.set(cacheKey, runPromise);
  try {
    return await runPromise;
  } finally {
    upscale4KInFlight.delete(cacheKey);
  }
};

/**
 * Backwards-compatible helper for exterior Native Gemini 4K mastering.
 */
export const upscaleExteriorNative4K = async (
  stagedImage: string,
  originalImage?: string
): Promise<string> => upscaleNative4K(stagedImage, originalImage, 'outdoor');
