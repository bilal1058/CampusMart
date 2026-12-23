import { RegisterForm } from "@/components/auth-forms";

export const metadata = { title: "Register" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next = params.next || "/";
  return <RegisterForm next={next} />;
}
