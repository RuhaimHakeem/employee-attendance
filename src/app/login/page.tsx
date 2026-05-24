import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] w-full max-w-6xl items-center justify-center px-4 py-6 sm:py-10">
      <div className="grid w-full gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <section className="space-y-4 text-center lg:text-left lg:pr-8">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Call Point Staff Portal
          </h1>
        </section>

        <div className="flex justify-center lg:justify-end">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
