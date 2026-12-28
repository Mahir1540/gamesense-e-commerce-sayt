import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/store/page-shell";
import { formatMoney } from "@/lib/money";
import { PAGES } from "@/lib/pages";
import { getSettings } from "@/server/settings";

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return PAGES.find((p) => p.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return p
    ? { title: p.title, description: p.description, alternates: { canonical: `/melumat/${p.slug}` } }
    : {};
}

export default async function Page({ params }: Props) {
  const p = await find(params);
  if (!p) notFound();
  const settings = p.slug === "catdirilma-ve-qaytarilma" ? await getSettings() : null;
  return (
    <PageShell narrow title={p.title}>
      <div className="grid gap-8">
        {settings && (
          <section>
            <h2 className="display mb-3 text-xl">Çatdırılma</h2>
            <p className="text-muted-foreground max-w-[65ch] whitespace-pre-line">{settings.deliveryRules}</p>
            <div className="mt-4 overflow-x-auto rounded-lg border">
              <table className="w-full text-left text-sm">
                <thead className="bg-raised">
                  <tr>
                    {["Üsul", "Haqqı", "Pulsuz həddi", "Müddət"].map((h) => (
                      <th key={h} scope="col" className="px-4 py-2.5 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {settings.deliveryMethods
                    .filter((m) => m.isActive)
                    .map((m) => (
                      <tr key={m.code} className="border-t">
                        <td className="px-4 py-3">{m.name}</td>
                        <td className="px-4 py-3">{m.price ? formatMoney(m.price) : "Pulsuz"}</td>
                        <td className="px-4 py-3">{m.freeFrom ? `${formatMoney(m.freeFrom)}-dan` : "—"}</td>
                        <td className="px-4 py-3">{m.eta}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {p.body.map(([h, text]) => (
          <section key={h}>
            <h2 className="display mb-2 text-xl">{h}</h2>
            <p className="text-muted-foreground max-w-[65ch]">{text}</p>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
