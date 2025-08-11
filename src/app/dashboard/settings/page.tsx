
import { PageHeader } from "@/components/page-header";
import { getDbData } from "@/lib/data";
import { SettingsClient } from "@/components/settings-client";

export default async function SettingsPage() {
  const { friends, categories, cards } = await getDbData();

  return (
    <div className="flex flex-col gap-8">
        <PageHeader title="Settings" description="Manage your application settings." />
        <SettingsClient friends={friends} categories={categories} cards={cards} />
    </div>
  );
}
