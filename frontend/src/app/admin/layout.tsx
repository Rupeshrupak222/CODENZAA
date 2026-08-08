"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X, LogOut } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { AdminSidebar, adminLinks } from "@/components/admin/admin-sidebar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token } = useAuthStore();
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (!hydrated || isLoginPage) return;

    if (!token) {
      router.replace(`/admin/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user && user.role !== "admin") {
      router.replace("/admin/login");
    }
  }, [hydrated, token, user, router, pathname, isLoginPage]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!isLoginPage && (!token || (user && user.role !== "admin"))) {
    return null;
  }

  if (isLoginPage) return <>{children}</>;

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <MobileAdminNav />
      <AdminSidebar />
      <div className="flex-1 overflow-auto">{children}</div>
    </div>
  );
}

function MobileAdminNav() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  return (
    <header className="sticky top-0 z-40 border-b border-[#2563eb]/15 bg-white/95 backdrop-blur-md lg:hidden shadow-xs">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-[#2563eb]">Codenza Admin</p>
          <p className="truncate text-xs font-semibold text-slate-500">{user?.email || "admin@codenza.com"}</p>
        </div>
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button variant="outline" size="icon" aria-label="Open admin menu" className="border-slate-300">
              <Menu className="h-5 w-5 text-slate-700" />
            </Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs" />
            <Dialog.Content className="fixed right-0 top-0 z-50 flex h-full w-[86vw] max-w-xs flex-col border-l border-[#2563eb]/15 bg-white p-5 shadow-2xl outline-none">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <Dialog.Title className="text-lg font-black text-slate-900">
                    Codenza Navigation
                  </Dialog.Title>
                  <Dialog.Description className="text-xs text-slate-500 font-semibold">
                    Admin control panel
                  </Dialog.Description>
                </div>
                <Dialog.Close asChild>
                  <Button variant="ghost" size="icon" aria-label="Close admin menu">
                    <X className="h-5 w-5 text-slate-600" />
                  </Button>
                </Dialog.Close>
              </div>

              <nav className="flex-1 space-y-1 py-4 overflow-y-auto">
                {adminLinks.map((link) => {
                  const active =
                    pathname === link.href ||
                    (link.href !== "/admin" && pathname.startsWith(link.href));
                  return (
                    <Dialog.Close asChild key={link.href}>
                      <Link
                        href={link.href}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition",
                          active
                            ? "bg-[#2563eb]/10 text-[#2563eb] border border-[#2563eb]/25"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        )}
                      >
                        <link.icon className="h-4 w-4 shrink-0" />
                        {link.label}
                      </Link>
                    </Dialog.Close>
                  );
                })}
              </nav>

              <div className="border-t border-slate-200 pt-4">
                <Button
                  variant="outline"
                  className="w-full justify-start text-red-600 border-slate-200 hover:bg-red-50 font-bold"
                  onClick={() => {
                    logout();
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
