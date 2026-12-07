import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/app/auth/login/login-form";

export const metadata: Metadata = {
  title: "Sign in · WHERE 2 RUN",
  description: "Sign in or create an account with email and password.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-full w-full flex-1 items-center justify-center bg-stone-50 px-6 py-16 text-stone-600">
          Loading…
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
