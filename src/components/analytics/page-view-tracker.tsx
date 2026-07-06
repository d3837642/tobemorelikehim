import { ActivePageViewTracker } from "@/components/analytics/active-page-view-tracker";
import { getAdminPath } from "@/lib/env";

export async function PageViewTracker() {
  const adminPath = await getAdminPath();
  return <ActivePageViewTracker adminPath={adminPath} />;
}
