import { getPlatformData, getCurrentUserAction } from "@/app/actions";
import AppContainer from "@/components/AppContainer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialPlatformData = await getPlatformData();
  const currentUser = await getCurrentUserAction();

  return <AppContainer initialData={initialPlatformData} initialUser={currentUser} />;
}
