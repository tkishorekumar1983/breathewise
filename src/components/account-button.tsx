import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, LogOut, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./auth-context";

export function AccountButton() {
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  if (loading)
    return (
      <Button variant="ghost" size="sm" disabled aria-label="Checking account">
        <LoaderCircle className="animate-spin" />
        <span className="hidden sm:inline">Account</span>
      </Button>
    );

  if (!user)
    return (
      <Button asChild variant="ghost" size="sm">
        <Link to="/auth">
          <UserRound /> Sign in
        </Link>
      </Button>
    );

  return (
    <div className="flex items-center gap-2">
      {error && (
        <span role="alert" className="text-xs text-destructive">
          {error}
        </span>
      )}
      <Button
        variant="ghost"
        size="sm"
        title={user.phone ? `Signed in as ${user.phone}` : "Signed in"}
        disabled={signingOut}
        onClick={() => {
          void (async () => {
            setSigningOut(true);
            setError("");
            await queryClient.cancelQueries();
            queryClient.clear();
            const { error: signOutError } = await supabase.auth.signOut();
            if (signOutError) {
              setSigningOut(false);
              setError("Could not sign out");
              return;
            }
            await navigate({ to: "/auth", replace: true });
          })();
        }}
      >
        {signingOut ? <LoaderCircle className="animate-spin" /> : <LogOut />}
        <span className="hidden sm:inline">{signingOut ? "Signing out…" : "Sign out"}</span>
      </Button>
    </div>
  );
}
