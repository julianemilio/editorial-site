import { requireAdmin } from "@/lib/admin/session";
import { getShippingSettings } from "@/lib/shippingSettings";
import ShippingSettingsForm from "./ShippingSettingsForm";

export default async function ShippingSettingsPage() {
  await requireAdmin();
  const settings = await getShippingSettings();

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Costos de envío</h1>
      <ShippingSettingsForm settings={settings} />
    </div>
  );
}
