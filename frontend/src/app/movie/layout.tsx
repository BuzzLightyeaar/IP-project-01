import { AuthProvider } from "@/components/movie/AuthContext";
import MovieHeader from "@/components/movie/MovieHeader";

export default function MovieLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
        <MovieHeader />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </div>
    </AuthProvider>
  );
}
