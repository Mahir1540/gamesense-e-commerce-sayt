import { ProfileForm } from "@/components/store/account-forms";
import { requireUser } from "@/server/auth";

export default async function Page() {
  const user = await requireUser();
  return (
    <section className="max-w-md">
      <h2 className="display mb-1 text-xl">Profil</h2>
      <p className="text-muted-foreground mb-5 text-sm">{user.email}</p>
      <ProfileForm name={user.name} phone={user.phone ?? ""} />
    </section>
  );
}
