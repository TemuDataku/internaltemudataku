import { session } from "@/features/auth/session";
import Login from "@/features/auth/Login";
import Platform from "@/features/platform/Platform";

export const dynamic = "force-dynamic";
export const metadata = {title:"Knowledge | TemuDataku"};

export default async function Home() {
  const status = await session();
  if (status !== 200) return <Login destination="/" unavailable={status === 503} />;
  return <Platform />;
}
