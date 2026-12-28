import { PasswordForm } from "@/components/store/account-forms";
import { requireUser } from "@/server/auth";

export default async function Page() {
  await requireUser("/hesab/sifre");
  return (
    <section className="max-w-md">
      <h2 className="display mb-1 text-xl">Şifrəni dəyiş</h2>
      <p className="text-muted-foreground mb-5 text-sm">Dəyişəndən sonra digər cihazlardan çıxış ediləcək.</p>
      <PasswordForm />
    </section>
  );
}
