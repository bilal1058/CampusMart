import { LoginForm } from "@/components/auth-forms";

export const metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next = params.next || "/";
  return <LoginForm next={next} />;
}
