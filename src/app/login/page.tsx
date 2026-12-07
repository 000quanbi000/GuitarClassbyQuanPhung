import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isNeonConfigured } from "@/db";
import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/");
  }
  return <LoginForm isDemoMode={!isNeonConfigured()} />;
}
