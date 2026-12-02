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
        .drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("Зургийг уншиж чадсангүй"));
    img.src = url;
  });
}
