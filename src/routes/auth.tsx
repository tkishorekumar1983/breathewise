import { createFileRoute } from "@tanstack/react-router";
import { AuthBrand, AuthForm } from "@/components/auth-form";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Phone sign-in — BreatheWise AI" },
      {
        name: "description",
        content: "Sign up or log in to BreatheWise AI securely with a code sent to your mobile phone.",
      },
      { property: "og:title", content: "Phone sign-in — BreatheWise AI" },
      {
        property: "og:description",
        content: "Use your mobile number for secure, password-free access to BreatheWise AI.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <AuthBrand />
        <AuthForm />
        <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground">
          Your phone number is used for account access. Air-quality readings remain available
          without signing in.
        </p>
      </div>
    </main>
  );
}
