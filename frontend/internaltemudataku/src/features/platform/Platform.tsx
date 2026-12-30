"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import "@fontsource/ubuntu/latin-400.css";
import "@fontsource/ubuntu/latin-500.css";
import "@fontsource/ubuntu/latin-700.css";
import {
  Database,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  LockKeyhole,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { logout } from "../auth/actions";
import { MaterialIcon, Media } from "../learning/Reader";
import { api, type State, type Lesson, type Save } from "./data";
import { Achievement } from "./Achievement";
import {
  Learning,
  hasErd,
  achievement,
  home,
  path,
  classes,
  projects,
  sop,
  settings,
  studio,
} from "./Learning";
import { Settings, Projects } from "./Management";
import "../learning/learning.css";
import "../learning/materials.css";
import "./platform.css";

function errorText(e: unknown) {
  return e instanceof Error ? e.message : "Tidak dapat memuat Knowledge.";
}

export default function Platform() {
  const [state, setState] = useState<State>();
  const [tab, setTab] = useState(home);
  const [menu, setMenu] = useState(false);
  const [profile, setProfile] = useState(false);
  const [selected, select] = useState("");
  const [item, read] = useState<Lesson>();
  const [writing, write] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, notify] = useState("");
  useEffect(() => {
    let active = true;
    api<State>("state")
      .then((s) => {
        if (active) setState(s);
      })
      .catch((e) => {
        if (active) notify(errorText(e));
      });
    return () => {
      active = false;
    };
  }, []);
  function go(next: string, id = "") {
    setTab(next);
    setMenu(false);
    setProfile(false);
    select(id);
    read(undefined);
    write(false);
    notify("");
    window.scrollTo(0, 0);
  }
  async function run(task: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    notify("");
    try {
      await task();
    } catch (e) {
      notify(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  function openLesson(lessonId: string, courseId?: string) {
    return run(async () => {
      const lesson = await api<Lesson>("lesson/" + lessonId);
      if (courseId) go(home, courseId);
      read(lesson);
      write(false);
    });
  }
  const save: Save = (data, onSaved) =>
    run(async () => {
      const file = data instanceof FormData;
      if (file && !(data.get("file") as File)?.size) data.delete("file");
      const result = await api<{ id: string }>(file ? "materials" : "action", data);
      setState(await api<State>("state"));
      if (file) {
        read(await api<Lesson>("lesson/" + result.id));
        write(false);
      } else if (data.op === "create") go(tab, result.id);
      if (!file && data.op === "request")
        notify("Permintaan akses terkirim. Tunggu persetujuan Super Admin.");
      else if (!file && data.op === "decide")
        notify(
          data.decision === "APPROVED"
            ? "Permintaan akses disetujui."
            : "Permintaan akses ditolak.",
        );
      else notify(!file && data.op === "badge" ? "Badge tersimpan." : "Perubahan tersimpan.");
      onSaved?.();
    });
  if (!state)
    return (
      <main className="learn">
        <div className="wrap">
          <p className="heading" role="status">
            {message || "Memuat Knowledge…"}
          </p>
          <form action={logout}>
            <button className="link signOut">Keluar</button>
          </form>
        </div>
      </main>
    );
  const { me, courses } = state;
  const isAdmin = me.permission === "ADMIN";
  const manage = isAdmin ? settings : me.permission === "EDITOR" ? studio : null;
  const tabs = [home, path, classes, projects, sop, ...(manage ? [manage] : [])];
  const active = tabs.includes(tab) || tab === achievement ? tab : home;
  const managing = active === manage;
  const course = courses.find((c) => c.id === selected && c.open && (!managing || c.edit));
  const showErd = course && !managing && hasErd(course, me);
  const current = course?.lessons.find((l) => l.id === item?.id);
  const initials = me.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <div className="learn platform">
      <header>
        <div className="wrap top">
          <button
            className="mobile icon"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => {
              setProfile(false);
              setMenu(!menu);
            }}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <button aria-label="Beranda TemuDataku" onClick={() => go(home)} disabled={busy}>
            <Image
              src="/brand/temudataku.png"
              width={108}
              height={45}
              alt="TemuDataku"
              unoptimized
            />
          </button>
          <nav className={menu ? "expanded" : ""}>
            {tabs.map((t) => (
              <button
                key={t}
                aria-current={active === t ? "page" : undefined}
                disabled={busy}
                onClick={() => go(t)}
              >
                {t}
              </button>
            ))}
          </nav>
          <div
            className="tools"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setProfile(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") setProfile(false);
            }}
          >
            <button
              className="account"
              aria-label="Profil saya"
              aria-expanded={profile}
              onClick={() => {
                setMenu(false);
                setProfile(!profile);
              }}
            >
              <b>{initials}</b>
              <ChevronDown size={16} />
            </button>
            {profile && (
              <div className="box userInfo">
                <b>{me.name}</b>
                <small>
                  {me.position}
                  {me.division && " · " + me.division}
                </small>
                <small>
                  {isAdmin ? "Super Admin" : me.permission === "EDITOR" ? "Editor" : "Peserta"}
                  {me.batch && " · " + me.batch}
                </small>
                <button className="link mt-3" onClick={() => go(achievement)}>
                  Achievement
                </button>
                <form action={logout}>
                  <button className="link signOut">
                    <LogOut size={18} aria-hidden="true" />
                    Keluar
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="wrap">
        {message && <p role="status">{message}</p>}
        <fieldset
          disabled={busy}
          aria-busy={busy}
          onClickCapture={() => {
            if (managing && message) notify("");
          }}
        >
          {course ? (
            <div key={course.id}>
              <button
                className="link backLink"
                onClick={() => go(tab)}
                aria-label={`Kembali ke ${tab}`}
              >
                <ChevronLeft size={20} aria-hidden="true" />
                {tab}
              </button>
              <div className="heading">
                <h1>{course.title}</h1>
                {managing && (
                  <button
                    className="primary"
                    onClick={() => {
                      read(undefined);
                      write(true);
                      notify("");
                    }}
                  >
                    + Tambah materi
                  </button>
                )}
              </div>
              {managing && (
                <label>
                  <input
                    type="checkbox"
                    checked={course.sequential}
                    onChange={(e) =>
                      save({
                        op: "sequence",
                        courseId: course.id,
                        sequential: e.target.checked,
                      })
                    }
                  />{" "}
                  Wajib belajar berurutan
                </label>
              )}
              {showErd && (
                <a
                  className="box line erdResource"
                  href="/erd"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="tile">
                    <Database size={23} aria-hidden="true" />
                  </span>
                  <span>
                    <b>ERD TemuDataku</b>
                    <small>Jelajahi relasi tabel dan dokumentasi database.</small>
                  </span>
                  <span className="link">
                    Buka diagram <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </a>
              )}
              {(!showErd || course.lessons.length > 0) && (
                <div className="studyGrid">
                  <div className="box">
                    {!course.lessons.length && <p>Belum ada materi.</p>}
                    {course.lessons.map((l) => (
                      <button
                        key={l.id}
                        className="line"
                        aria-current={item?.id === l.id}
                        disabled={l.locked}
                        onClick={() => openLesson(l.id)}
                      >
                        {l.locked ? (
                          <LockKeyhole />
                        ) : l.done ? (
                          <CheckCircle2 />
                        ) : (
                          <MaterialIcon kind={l.kind} />
                        )}
                        {l.title}
                      </button>
                    ))}
                  </div>
                  <article className="box">
                    {writing ? (
                      <form
                        key={item?.id ?? "new"}
                        onSubmit={(e) => {
                          e.preventDefault();
                          void save(new FormData(e.currentTarget));
                        }}
                      >
                        <h2>{item ? "Edit" : "Tambah"} materi</h2>
                        <input type="hidden" name="courseId" value={course.id} />
                        {item && (
                          <>
                            <input type="hidden" name="lessonId" value={item.id} />
                            <input type="hidden" name="version" value={item.version} />
                          </>
                        )}
                        <label>
                          Judul
                          <input required name="title" defaultValue={item?.title} />
                        </label>
                        <label>
                          Isi atau deskripsi
                          <textarea rows={6} name="body" defaultValue={item?.body} />
                        </label>
                        <label>
                          Tautan kelas atau rekaman
                          <input
                            type="url"
                            name="link"
                            placeholder="https://…"
                            defaultValue={item?.link ?? ""}
                          />
                        </label>
                        <label>
                          Atau unggah file (maks. 16 MB)
                          <input
                            name="file"
                            type="file"
                            accept="application/pdf,image/jpeg,image/png,image/webp,video/mp4,video/webm"
                          />
                        </label>
                        <button className="primary">Terbitkan materi</button>
                        <button type="button" className="link cancel" onClick={() => write(false)}>
                          Batal
                        </button>
                      </form>
                    ) : item ? (
                      <div key={item.id + ":" + item.version}>
                        <div className="between">
                          <span>
                            {item.kind} · v{item.version}
                          </span>
                          {managing && (
                            <button className="link" onClick={() => write(true)}>
                              Edit materi
                            </button>
                          )}
                        </div>
                        <h2>{item.title}</h2>
                        <Media item={item} />
                        <p style={{ whiteSpace: "pre-wrap" }}>{item.body}</p>
                        {item.revisions.slice(1).map((r) => (
                          <details key={r.version}>
                            <summary>
                              v{r.version} · {r.title}
                            </summary>
                            <p>{r.body}</p>
                          </details>
                        ))}
                        {!managing && (
                          <button
                            disabled={current?.done}
                            className="primary"
                            onClick={() =>
                              save({
                                op: "complete",
                                lessonId: item.id,
                                version: item.version,
                              })
                            }
                          >
                            {current?.done ? "Selesai" : "Tandai selesai"}
                          </button>
                        )}
                      </div>
                    ) : (
                      <p>
                        {course.lessons.length
                          ? "Pilih materi untuk mulai belajar."
                          : managing
                            ? "Gunakan Tambah materi untuk menerbitkan artikel, tautan, atau file."
                            : "Materi sedang disiapkan."}
                      </p>
                    )}
                  </article>
                </div>
              )}
              <Projects course={course} state={state} save={save} managing={managing} />
            </div>
          ) : active === achievement ? (
            <Achievement report={state.achievements} back={() => go(home)} />
          ) : managing ? (
            <Settings state={state} save={save} open={(id) => go(active, id)} />
          ) : (
            <Learning
              state={state}
              tab={active}
              go={go}
              request={(courseId) => save({ op: "request", courseId })}
              resume={(courseId, lessonId) => openLesson(lessonId, courseId)}
            />
          )}
        </fieldset>
      </main>
    </div>
  );
}
