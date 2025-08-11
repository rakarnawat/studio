import { PageHeader } from "@/components/page-header";
import { ProfileForm } from "@/components/profile-form";
import { getDbData } from "@/lib/data";

export default async function ProfilePage() {
  const { user } = await getDbData();
  
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Profile" description="Update your personal details." />
      <ProfileForm user={user} />
    </div>
  );
}
