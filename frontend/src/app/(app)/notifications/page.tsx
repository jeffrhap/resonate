import type { Metadata } from "next";
import { AuthGate } from "@/components/auth-gate";
import { getNotificationsForUser } from "@/lib/dal/notifications";
import { getCurrentUser } from "@/lib/dal/user";
import { NotificationsList } from "./notifications-list";

export const metadata: Metadata = {
  title: "Notifications",
};

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  // Guests are redirected by the proxy; the AuthGate below covers stale sessions.
  const items = user ? await getNotificationsForUser(user.id) : [];

  return (
    <AuthGate
      icon="notifications"
      title="Sign in to see your activity"
      description="Get notified when friends go live or share sets with you."
    >
      <div className="mx-auto flex w-full max-w-[860px] flex-col px-[18px] py-5 lg:py-[26px]">
        <NotificationsList items={items} />
      </div>
    </AuthGate>
  );
}
