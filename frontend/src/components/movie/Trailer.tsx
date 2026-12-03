import { youtubeId } from "@/lib/movie/utils";

export default function Trailer({
  url,
  title,
}: {
  url?: string | null;
  title: string;
}) {
  const id = youtubeId(url);
  if (!id) return null;
  return (
    <section className="my-6">
      <h2 className="mb-2 text-lg font-semibold">Trailer</h2>
      <div className="aspect-video w-full max-w-3xl overflow-hidden rounded-lg bg-black">
        <iframe
          className="h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}`}
          title={`${title} trailer`}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    </section>
  );
}
