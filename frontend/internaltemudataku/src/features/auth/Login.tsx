"use client";

import "@fontsource/ubuntu/latin-400.css";
import "@fontsource/ubuntu/latin-700.css";
import Image from "next/image";
import { useActionState, useState } from "react";
import { login } from "./actions";

type LoginProps = {
  destination: "/" | "/erd";
  unavailable: boolean;
};

const field = "h-13 w-full rounded-xl border border-[#aebad8] px-4 text-base font-normal placeholder:text-slate-500 focus:outline-2 focus:outline-[#08935a]";

export default function Login({ destination, unavailable }: LoginProps) {
  const [error, action, pending] = useActionState(login, "");
  const [visible, setVisible] = useState(false);

  return (
    <main className="grid min-h-dvh bg-white text-[#141f45] lg:grid-cols-2" style={{ fontFamily: "Ubuntu, sans-serif", colorScheme: "light" }}>
      <section className="grid place-items-center px-6 py-12">
        <div className="w-full max-w-[410px]">
          <div className="flex items-center justify-between">
            <Image src="/brand/temudataku.png" alt="TemuDataku" width={136} height={57} unoptimized />
            <div className="h-20 w-20 overflow-hidden rounded-full bg-[#eaf8f1] lg:hidden">
              <Image src="/brand/dito.webp" alt="" width={1079} height={1458} unoptimized />
            </div>
          </div>
          <h1 className="mt-6 lg:mt-12 text-3xl font-bold tracking-tight text-[#253978] sm:text-4xl">
            Masuk ke Knowledge
          </h1>
          <p className="mt-3 text-slate-600">Masuk dengan akun Operation kamu.</p>
          <form action={action} className="mt-8 space-y-6">
            <input type="hidden" name="destination" value={destination} />
            <label className="grid gap-2 text-sm font-bold">
              Email Operation
              <input className={field} type="email" name="email" placeholder="nama@temudataku.com" autoComplete="username" required />
            </label>
            <div>
              <label htmlFor="password" className="text-sm font-bold">Kata sandi</label>
              <div className="relative mt-2">
                <input id="password" className={field + " pr-14"} type={visible ? "text" : "password"}
                  name="password" placeholder="Masukkan kata sandi" autoComplete="current-password" required />
                <button type="button" className="absolute inset-y-0 right-0 cursor-pointer px-4 text-slate-500 hover:text-[#253978]"
                  aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  onClick={() => setVisible(!visible)}>
                  <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M2 12Q12 -4 22 12Q12 28 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                    {visible && <path d="M3 3L21 21" />}
                  </svg>
                </button>
              </div>
            </div>
            <p role="alert" className="text-sm text-red-700 empty:hidden">
              {error || (unavailable && "Sesi belum bisa diperiksa. Muat ulang untuk mencoba lagi.")}
            </p>
            <button disabled={pending} className="h-13 w-full cursor-pointer rounded-xl bg-[#253978] font-bold text-white hover:bg-[#1c2c5e] disabled:opacity-60">
              {pending ? "Memeriksa akun…" : "Masuk"}
            </button>
          </form>
        </div>
      </section>
      <aside className="m-5 ml-0 hidden flex-col items-center justify-center rounded-3xl bg-[#eaf8f1] p-8 text-center lg:flex">
        <div className="flex aspect-square w-full max-w-[min(54dvh,520px)] justify-center bg-[url('/brand/dito-halo.svg')] bg-contain bg-no-repeat">
          <Image src="/brand/dito.webp" alt="Dito melambaikan tangan sambil membawa buku"
            width={1079} height={1458} unoptimized loading="eager" className="h-full w-auto" />
        </div>
        <h2 className="mt-8 text-3xl font-bold text-[#253978]">Yuk, belajar bareng Dito!</h2>
        <p className="mt-3 max-w-[380px] leading-7 text-slate-700">
          Ikuti jalur belajar sesuai peranmu, tonton rekaman kelas, dan temukan panduan kerja tim.
        </p>
      </aside>
    </main>
  );
}
