"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@/lib/api";
import { auth } from "@/lib/auth";
import { useState } from "react";
import { useRouter } from "next/navigation";

const LoginSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "At least 6 characters"),
});
type LoginInput = z.infer<typeof LoginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } =
    useForm<LoginInput>({ resolver: zodResolver(LoginSchema) });

  const onSubmit = async (data: LoginInput) => {
    setStatus("loading"); setError(null);
    try {
      const res = await api.post("/auth/login", data);
      auth.token = res.data.token;
      auth.user  = res.data.user; // { id, email, role }
      setStatus("idle");
      router.push("/employees");
    } catch (e: any) {
      setStatus("error");
      setError(e?.response?.data?.error || "Login failed");
    }
  };

  return (
    <main className="container" style={{ maxWidth: 480 }}>
      <h1 className="mb-3">Login</h1>
      <div className="card">
        {error && <div className="alert err mb-3">{error}</div>}
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3">
          <div>
            <label>Email</label>
            <input className="input" placeholder="you@mail.com" {...register("email")} />
            <p className="text-red-400 text-sm">{errors.email?.message}</p>
          </div>
          <div>
            <label>Password</label>
            <input type="password" className="input" placeholder="••••••" {...register("password")} />
            <p className="text-red-400 text-sm">{errors.password?.message}</p>
          </div>
          <button className="btn" disabled={status === "loading"}>
            {status === "loading" ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
