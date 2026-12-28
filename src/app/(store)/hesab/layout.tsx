import type { Metadata } from "next";
import { AccountNav } from "@/components/store/account-nav";
import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/actions";
import { requireUser } from "@/server/auth";

export const metadata: Metadata = { title: "Hesabım", robots: { index: false } };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="shell py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="display text-3xl">Salam, {user.name.split(" ")[0]}</h1>
        <form action={logout}>
          <Button type="submit" variant="outline" size="sm">
            Çıxış
          </Button>
        </form>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[14rem_1fr] lg:gap-10">
        <AccountNav />
        <div>{children}</div>
      </div>
    </div>
  );
}
