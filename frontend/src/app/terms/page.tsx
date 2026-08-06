import { PageShell } from "@/components/layout/page-shell";
import { SITE_CONFIG } from "@/data/site-content";

export default function TermsPage() {
  return (
    <PageShell>
      <h1 className="text-3xl font-bold">Terms of Service</h1>
      <div className="mt-8 max-w-3xl space-y-4 text-sm text-muted-foreground">
        <p>
          By using {SITE_CONFIG.name}, you agree to our learning guidelines, code of conduct, and submission policies.
        </p>
        <p>Certificates are issued after admin verification of submissions and payments.</p>
      </div>
    </PageShell>
  );
}
