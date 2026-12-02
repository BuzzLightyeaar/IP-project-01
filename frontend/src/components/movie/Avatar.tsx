import type { User } from "@/types/movie";

export default function Avatar({
  user,
  size = 36,
}: {
  user: Pick<User, "display_name" | "avatar_base64">;
  size?: number;
}) {
  if (user.avatar_base64) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={user.avatar_base64}
        alt=""
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="flex items-center justify-center rounded-full bg-stone-800 font-semibold text-amber-300"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {user.display_name.slice(0, 1).toUpperCase()}
    </span>
  );
}
