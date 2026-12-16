"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { Card, CardContent, Input, NoiseOverlay, WaveBackground } from "@caeher/meridian-ui";
import { login } from "@/app/actions/admin";
import { FormMessage, SubmitButton } from "@/components/admin/submit-button";
import { STORE_WAVE } from "@/components/fx-hero";
import { STORE_NAME } from "@/lib/config";

export default function LoginPage() {
  const [state, action] = useActionState(login, {});
  return (
    <main className="fx-surface grid min-h-dvh place-items-center overflow-hidden bg-neutral-950 px-4">
      <WaveBackground colors={STORE_WAVE} intensity={0.55} speed={0.15} layer="under" />
      <NoiseOverlay layer="under" opacity={0.2} />
      <Card className="w-full max-w-sm rounded-3xl border-white/10 shadow-2xl">
        <CardContent className="p-6">
          <form action={action} className="space-y-5">
            <div className="space-y-2 text-center">
              <span className="fx-noise mx-auto grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-neutral-900 text-white">
                <Lock className="relative z-[2] h-5 w-5" />
              </span>
              <h1 className="text-xl font-semibold">Panel de {STORE_NAME}</h1>
              <p className="text-sm text-muted-foreground">Ingresa la contraseña de administración.</p>
            </div>
            <Input
              name="password"
              type="password"
              required
              autoFocus
              placeholder="Contraseña"
              autoComplete="current-password"
              aria-label="Contraseña"
              className="h-12 rounded-2xl px-4 text-base sm:text-sm"
            />
            <FormMessage state={state} />
            <SubmitButton className="btn-primary w-full">Entrar</SubmitButton>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
