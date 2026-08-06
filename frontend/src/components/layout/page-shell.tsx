import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/landing/footer";

export function PageShell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <main className="min-h-screen pai-page-bg text-slate-800 dark:text-white flex flex-col transition-colors">
      <Navbar />
      <div className={`mx-auto max-w-7xl px-4 pt-32 pb-20 md:pt-36 flex-1 w-full ${className}`}>{children}</div>
      <Footer />
    </main>
  );
}
