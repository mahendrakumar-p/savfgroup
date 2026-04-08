import { redirect } from "next/navigation";

export default function Home() {
  // In a real app, we'd check session here.
  // For now, redirecting to login.
  redirect("/login");
}
