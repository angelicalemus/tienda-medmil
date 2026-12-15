"use client";

import { useFormState } from "react-dom";
import { Lock } from "lucide-react";
import { login } from "@/app/actions/admin";
import { FormMessage, SubmitButton } from "@/components/admin/submit-button";
import { STORE_NAME } from "@/lib/config";

export default function LoginPage() {
  const [state, action] = useFormState(login, {});
  return (
    <main className="grid min-h-dvh place-items-center bg-neutral-50 px-4">
      <form action={action} className="w-full max-w-sm space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-neutral-100">
        <div className="space-y-2 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-neutral-900 text-white">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="text-xl font-semibold">Panel de {STORE_NAME}</h1>
          <p className="text-sm text-neutral-500">Ingresa la contraseña de administración.</p>
        </div>
        <input name="password" type="password" required autoFocus placeholder="Contraseña" className="input" autoComplete="current-password" />
        <FormMessage state={state} />
        <SubmitButton className="btn-primary w-full">Entrar</SubmitButton>
      </form>
    </main>
  );
}
