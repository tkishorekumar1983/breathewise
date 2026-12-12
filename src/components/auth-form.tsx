import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, LoaderCircle, MessageSquareText, Phone, ShieldCheck, Wind } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { authErrorMessage, phoneSchema, usernameSchema } from "@/lib/phone-auth";
import { useAuth } from "./auth-context";

export function AuthForm() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("+91 ");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "code" | "username">("phone");
  const [username, setUsername] = useState("");
  const [verifiedUserId, setVerifiedUserId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function sendCode() {
    const parsed = phoneSchema.safeParse(phone);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid phone number.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    const { error: authError } = await supabase.auth.signInWithOtp({
      phone: parsed.data,
      options: { shouldCreateUser: true },
    });
    setBusy(false);
    if (authError) {
      setError(authErrorMessage(authError, "send"));
      return;
    }
    setPhone(parsed.data);
    setCode("");
    setStep("code");
    setNotice(`A sign-in code was sent to ${parsed.data}.`);
  }

  async function verifyCode() {
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from your text message.");
      return;
    }
    setBusy(true);
    setError("");
    const { data, error: authError } = await supabase.auth.verifyOtp({
      phone,
      token: code,
      type: "sms",
    });
    if (authError || !data.user) {
      setBusy(false);
      setError(authErrorMessage(authError, "verify"));
      return;
    }
    setVerifiedUserId(data.user.id);
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("id", data.user.id)
      .maybeSingle();
    setBusy(false);
    if (profileError) {
      setError("Your phone is verified, but we could not load your username. Please try again.");
      return;
    }
    if (profile?.display_name) {
      await navigate({ to: "/", replace: true });
      return;
    }
    setStep("username");
    setNotice("Your phone number is verified. Choose a username to finish setting up your account.");
  }

  async function saveUsername() {
    const parsed = usernameSchema.safeParse(username);
    const id = user?.id ?? verifiedUserId;
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid username.");
      return;
    }
    if (!id) {
      setError("Your session has expired. Please verify your phone again.");
      return;
    }
    setBusy(true);
    setError("");
    const { error: profileError } = await supabase.from("profiles").upsert({
      id,
      display_name: parsed.data,
      updated_at: new Date().toISOString(),
    });
    setBusy(false);
    if (profileError) {
      setError("We could not save your username. Please try again.");
      return;
    }
    await navigate({ to: "/", replace: true });
  }

  if (authLoading)
    return (
      <div role="status" className="panel flex items-center gap-3 text-sm text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" /> Checking your account…
      </div>
    );

  if (user)
    return (
      <section className="panel text-center">
        <span className="brand-icon mx-auto mb-5">
          <ShieldCheck />
        </span>
        <h1 className="text-2xl font-semibold">You’re signed in</h1>
        <p className="mt-2 text-sm text-muted-foreground">{user.phone ?? "Your account"}</p>
        <Button className="mt-6" onClick={() => void navigate({ to: "/" })}>
          Continue to BreatheWise <ArrowRight />
        </Button>
      </section>
    );

  return (
    <section className="panel">
      <span className="brand-icon mb-5">
        {step === "phone" ? <Phone /> : <MessageSquareText />}
      </span>
      <h1 className="text-2xl font-semibold">
        {step === "phone" ? "Sign in with your phone" : "Check your messages"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {step === "phone"
          ? "New and returning accounts use the same secure text-message code. No password needed."
          : `Enter the 6-digit code sent to ${phone}.`}
      </p>
      {step === "phone" ? (
        <form
          className="mt-6 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void sendCode();
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="phone">Mobile number with country code</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              value={phone}
              maxLength={22}
              disabled={busy}
              onChange={(event) => setPhone(event.target.value)}
              aria-describedby="phone-help"
            />
            <p id="phone-help" className="text-xs text-muted-foreground">
              Standard text-message rates from your mobile provider may apply.
            </p>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? <LoaderCircle className="animate-spin" /> : <MessageSquareText />}
            {busy ? "Sending code…" : "Send sign-in code"}
          </Button>
        </form>
      ) : (
        <form
          className="mt-6 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void verifyCode();
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="otp">6-digit sign-in code</Label>
            <Input
              id="otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="123456"
              value={code}
              disabled={busy}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              className="text-center text-xl tracking-[0.5em]"
            />
          </div>
          {notice && (
            <p role="status" className="text-sm text-primary">
              {notice}
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy || code.length !== 6}>
            {busy ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
            {busy ? "Verifying…" : "Verify and sign in"}
          </Button>
          <div className="flex justify-between gap-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => {
                setStep("phone");
                setCode("");
                setError("");
                setNotice("");
              }}
            >
              Change number
            </Button>
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => void sendCode()}>
              Resend code
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}

export function AuthBrand() {
  return (
    <div className="mb-8 text-center">
      <span className="brand-icon mx-auto mb-4">
        <Wind />
      </span>
      <p className="text-xl font-bold">BreatheWise AI</p>
      <p className="mt-1 text-sm text-muted-foreground">A little clarity. A better day.</p>
    </div>
  );
}
