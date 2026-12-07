import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { GuitarStudioClient } from "@/components/GuitarStudioClient";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return <GuitarStudioClient currentUser={user} />;
}
