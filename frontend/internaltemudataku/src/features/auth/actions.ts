"use server";

import { operation, setSession } from "@/features/auth/session";
import { redirect } from "next/navigation";

export async function login(_: string, form: FormData) {
  const email = String(form.get("email") ?? "").trim();
  const password = form.get("password");
  if (!email || typeof password !== "string" || !password)
    return "Lengkapi email dan kata sandi.";

  try {
    const response = await operation("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if ([400, 401, 403].includes(response.status))
      return "Periksa email dan kata sandi atau hubungi admin Operation.";
    if (response.status === 429)
      return "Terlalu banyak percobaan. Coba lagi nanti.";
    if (!response.ok) throw new Error();
    const { accessToken } = await response.json();
    if (typeof accessToken !== "string" || !accessToken) throw new Error();
    await setSession(accessToken);
  } catch {
    return "Layanan Operation sedang tidak tersedia. Silakan coba lagi.";
  }
  redirect(form.get("destination") === "/erd" ? "/erd" : "/");
}

export async function logout() {
  await setSession("");
  redirect("/");
}
