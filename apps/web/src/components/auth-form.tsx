"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

const DEVICE_ID_STORAGE_KEY = "envcove-device-id";

function getBrowserDeviceId() {
  try {
    const saved = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (saved) return saved;

    const deviceId = window.crypto.randomUUID();
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, deviceId);
    return deviceId;
  } catch {
    return window.crypto.randomUUID();
  }
}

function AuthSubmitButton({
  mode,
  redirecting,
}: {
  mode: "login" | "register";
  redirecting: boolean;
}) {
  const { pending: submitting } = useFormStatus();
  const pending = submitting || redirecting;

  return (
    <Button
      type="submit"
      className="h-11 w-full"
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? <Spinner /> : null}
      {pending
        ? mode === "login"
          ? "Entrando..."
          : "Criando conta..."
        : mode === "login"
          ? "Entrar"
          : "Criar conta"}
    </Button>
  );
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [redirecting, setRedirecting] = useState(false);

  async function submit(formData: FormData) {
    setError("");
    try {
      const email = String(formData.get("email"));
      const password = String(formData.get("password"));
      if (mode === "register") {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name: formData.get("name"), email, password }),
        });
        const data = await response.json();
        if (!response.ok) {
          setError(data.error ?? "Não foi possível criar a conta.");
          return;
        }
      }
      const result = await signIn("credentials", {
        email,
        password,
        deviceId: getBrowserDeviceId(),
        redirect: false,
      });
      if (result?.error) {
        setError("Email ou senha inválidos.");
        return;
      }
      setRedirecting(true);
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(
        mode === "login"
          ? "Não foi possível entrar. Tente novamente."
          : "Não foi possível criar a conta. Tente novamente.",
      );
    }
  }
  return (
    <form action={submit} className="space-y-5">
      {mode === "register" && (
        <div className="space-y-2">
          <Label htmlFor="name">Nome</Label>
          <Input className="h-11 bg-background" id="name" name="name" autoComplete="name" maxLength={80} required />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          className="h-11 bg-background"
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          maxLength={254}
          placeholder="voce@empresa.com"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Senha</Label>
        <Input
          className="h-11 bg-background"
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "register" ? "new-password" : "current-password"}
          minLength={mode === "register" ? 12 : 1}
          aria-describedby={mode === "register" ? "password-hint" : undefined}
          required
        />
        {mode === "register" && <p id="password-hint" className="text-xs text-muted-foreground">Use pelo menos 12 caracteres, com até 72 bytes.</p>}
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <AuthSubmitButton mode={mode} redirecting={redirecting} />
    </form>
  );
}
