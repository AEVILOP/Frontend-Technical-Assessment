/**
 * Root Page
 * This page is handled by middleware — it redirects to:
 * - /dashboard if authenticated
 * - /login if unauthenticated
 *
 * This component is a fallback in case middleware doesn't catch it.
 */
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function RootPage() {
  const session = await auth();

  if (session) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }
}
