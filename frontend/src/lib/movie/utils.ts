import type { MoviePicture, PersonLite } from "@/types/movie";

export function mainPicture(pics: MoviePicture[] | undefined): string | null {
  if (!pics || pics.length === 0) return null;
  return (pics.find((p) => p.is_main) ?? pics[0]).url;
}

export function fmtBorn(p: PersonLite): string {
  if (p.born_date) return p.born_date; // YYYY-MM-DD
  if (p.born) return `${p.born} он`;
  return "—";
}

/** Зургийг дөрвөлжин болгон жижигрүүлж base64 data URL болгоно (профайл зурагт). */
export function fileToAvatar(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      canvas
        .getContext("2d")!
        .drawImage(
          img,
          (img.width - s) / 2,
          (img.height - s) / 2,
          s,
          s,
          0,
          0,
          size,
          size,
        );
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("Зургийг уншиж чадсангүй"));
    img.src = url;
  });
}

export function youtubeId(url?: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^(www|m)\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = u.pathname.slice(1);
    else if (host === "youtube.com") {
      id = u.searchParams.get("v");
      const m = u.pathname.match(/^\/(embed|shorts)\/([\w-]{11})/);
      if (!id && m) id = m[2];
    }
    return id && /^[\w-]{11}$/.test(id.slice(0, 11)) ? id.slice(0, 11) : null;
  } catch {
    return null;
  }
}
