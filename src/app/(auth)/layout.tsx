export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-sw flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {children}
      </div>
    </div>
  );
}
