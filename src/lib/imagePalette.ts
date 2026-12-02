import { ModelArchetypeId, PaletteColors, UploadedImageInfo } from "@/types/papercraft";

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
  );
}

function getLuminance(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getSaturation(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  if (max === min) return 0;
  const l = (max + min) / 2;
  return l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Samples an uploaded image on an offscreen canvas to extract a 4-color origami palette
 * and suggest a matching low-poly archetype based on warm/cool/aspect heuristics.
 */
export async function analyzeUploadedImage(file: File): Promise<UploadedImageInfo> {
  const url = URL.createObjectURL(file);

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not decode image file."));
    image.src = url;
  });

  const canvas = document.createElement("canvas");
  const sampleSize = 48;
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext("2d");

  let palette: PaletteColors = {
    primary: "#EA580C",
    secondary: "#FEF3C7",
    accent: "#1E293B",
    detail: "#F59E0B",
  };
  let suggestedArchetype: ModelArchetypeId = "fox";

  if (ctx) {
    ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
    const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

    const buckets = new Map<
      string,
      { r: number; g: number; b: number; count: number; sat: number; lum: number }
    >();

    let totalR = 0;
    let totalB = 0;
    let validCount = 0;

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 120) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      totalR += r;
      totalB += b;
      validCount++;

      // Quantize into 24-step color buckets
      const qr = Math.round(r / 28) * 28;
      const qg = Math.round(g / 28) * 28;
      const qb = Math.round(b / 28) * 28;
      const key = `${qr},${qg},${qb}`;

      const sat = getSaturation(r, g, b);
      const lum = getLuminance(r, g, b);
      const existing = buckets.get(key);
      if (existing) {
        existing.r += r;
        existing.g += g;
        existing.b += b;
        existing.count += 1;
      } else {
        buckets.set(key, { r, g, b, count: 1, sat, lum });
      }
    }

    const sorted = Array.from(buckets.values())
      .map((item) => ({
        r: item.r / item.count,
        g: item.g / item.count,
        b: item.b / item.count,
        count: item.count,
        sat: item.sat,
        lum: item.lum,
      }))
      .sort((a, b) => b.count * (0.6 + b.sat) - a.count * (0.6 + a.sat));

    // Pick vibrant mid-tone for primary, light tone for secondary, dark tone for accent
    const vibrant =
      sorted.find((c) => c.lum > 40 && c.lum < 225 && c.sat > 0.22) ||
      sorted[0];
    const lightTone =
      sorted.find((c) => c.lum > 180) ||
      (vibrant
        ? {
            r: Math.min(248, vibrant.r + 75),
            g: Math.min(248, vibrant.g + 75),
            b: Math.min(248, vibrant.b + 75),
          }
        : { r: 244, g: 241, b: 234 });
    const darkTone =
      sorted.find((c) => c.lum < 85) || { r: 30, g: 41, b: 59 };
    const accentTone =
      sorted.find(
        (c) =>
          c !== vibrant &&
          c !== lightTone &&
          c !== darkTone &&
          c.sat > 0.18
      ) || { r: 217, g: 119, b: 6 };

    if (vibrant) {
      palette = {
        primary: rgbToHex(vibrant.r, vibrant.g, vibrant.b),
        secondary: rgbToHex(lightTone.r, lightTone.g, lightTone.b),
        accent: rgbToHex(darkTone.r, darkTone.g, darkTone.b),
        detail: rgbToHex(accentTone.r, accentTone.g, accentTone.b),
      };
    }

    if (validCount > 0) {
      const avgR = totalR / validCount;
      const avgB = totalB / validCount;
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      if (avgB > avgR + 12) {
        suggestedArchetype = "owl";
      } else if (aspect < 0.92) {
        suggestedArchetype = "stag";
      } else {
        suggestedArchetype = "fox";
      }
    }
  }

  return {
    name: file.name,
    url,
    width: img.naturalWidth,
    height: img.naturalHeight,
    sizeLabel: formatBytes(file.size),
    palette,
    suggestedArchetype,
  };
}
