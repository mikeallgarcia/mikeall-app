import { pageI18n } from "@/lib/i18n/server";
import { ScreenHeader } from "@/components/ui";
import { SkinPicker } from "@/components/skin-picker";

export default async function PanelSettings({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await pageI18n(params);
  const en = lang === "en";
  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader
        title={en ? "Settings" : "Ajustes"}
        lead={
          en ? "How the portal looks for you and your clients." : "Cómo se ve el portal para ti y para tus clientes."
        }
      />
      <SkinPicker />
    </div>
  );
}
