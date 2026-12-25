import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronRight, ClipboardList, Layers } from "lucide-react";
import { BadgeShelf } from "./Achievement";
import type { Course, State } from "./data";

export const home = "Beranda",
  path = "Learning Path",
  classes = "Internal Class",
  projects = "Proyek Saya",
  sop = "SOP & Panduan",
  settings = "Pengaturan",
  achievement = "Achievement",
  studio = "Kelola materi";
const art: Record<string, string> = { Umum: "general", Divisi: "division", Posisi: "role" };
type Go = (page: string, id?: string) => void;

function personalPaths({ me, courses }: State) {
  const division = me.division?.toLowerCase();
  return courses
    .filter(
      (c) =>
        c.open &&
        (c.category === "Umum" ||
          (c.category === "Divisi" && c.division?.toLowerCase() === division) ||
          (c.category === "Posisi" &&
            (!division || c.division?.toLowerCase() === division) &&
            c.title.toLowerCase() === me.position.toLowerCase())),
    )
    .sort((a, b) => Object.keys(art).indexOf(a.category) - Object.keys(art).indexOf(b.category));
}

export function hasErd(course: Course, me: State["me"]) {
  return me.canOpenErd && course.category === "Divisi" && course.title === "Web Development";
}

function Card({ course: c, open, me }: { course: Course; open: () => void; me: State["me"] }) {
  const total = c.lessons.length;
  const done = c.lessons.filter((l) => l.done).length;
  const action =
    c.decision === "PENDING"
      ? "Menunggu persetujuan"
      : c.decision === "REJECTED"
        ? "Permintaan ditolak"
        : "Akses terbatas";
  return (
    <button className="pathCard" disabled={!c.open && !!c.decision} onClick={open}>
      <div className={"art " + (art[c.category] ?? "general")}>
        <span>{c.category === "Posisi" ? "Role" : c.category}</span>
      </div>
      <div className="pathBody">
        <div className="between">
          <h3>{c.title}</h3>
          <ArrowUpRight size={21} />
        </div>
        {c.open && total ? (
          <>
            <div className="between meta">
              <span>
                <Layers size={16} />
                {done} dari {total} materi
              </span>
              <b>{Math.round((100 * done) / total)}%</b>
            </div>
            <progress aria-label={c.title} value={done} max={total} />
          </>
        ) : (
          <small className="meta">
            {!c.open ? action : hasErd(c, me) ? "ERD TemuDataku" : "Belum ada materi"}
          </small>
        )}
      </div>
    </button>
  );
}

function MyProjects({ state, go, upcoming = false }: { state: State; go: Go; upcoming?: boolean }) {
  const rows = state.courses
    .filter((c) => c.open)
    .flatMap((c) =>
      c.projects
        .filter((p) => p.batch === state.me.batch)
        .map((p) => ({ c, p, submission: p.work.find((w) => w.memberId === state.me.id) })),
    )
    .sort((a, b) => a.p.due.localeCompare(b.p.due));
  const shown = upcoming ? rows.filter((r) => !r.submission).slice(0, 2) : rows;
  return (
    <div className="box">
      {!shown.length && (
        <p>
          {upcoming ? "Tidak ada tugas yang menunggu pengumpulan." : "Belum ada proyek untukmu."}
        </p>
      )}
      {shown.map(({ c, p, submission }) => (
        <button className="line" key={p.id} onClick={() => go(projects, c.id)}>
          <span className="tile">
            <ClipboardList />
          </span>
          <span>
            <b>{c.title}</b>
            <small>
              {new Date(p.due).toLocaleDateString("id-ID", {
                dateStyle: "long",
                timeZone: "Asia/Jakarta",
              })}{" "}
              · 23.59 WIB
            </small>
          </span>
          <span className="end">
            {submission
              ? submission.grade === null
                ? "Terkumpul"
                : submission.grade + "/100"
              : "Lihat proyek"}
            <ChevronRight size={18} />
          </span>
        </button>
      ))}
    </div>
  );
}

type Props = {
  state: State;
  tab: string;
  go: Go;
  request: (id: string) => void;
  resume: (courseId: string, lessonId: string) => void;
};
export function Learning({ state, tab, go, request, resume }: Props) {
  const { me, courses } = state;
  const mine = personalPaths(state);
  const dialog = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState<Course>();
  useEffect(() => {
    if (target) dialog.current?.showModal();
  }, [target]);
  function choose(course: Course) {
    if (course.open) return go(tab, course.id);
    if (course.decision) return;
    setTarget(course);
  }
  const accessDialog = (
    <dialog
      ref={dialog}
      className="accessDialog"
      onClose={() => setTarget(undefined)}
      aria-labelledby="access-heading"
      aria-describedby="access-detail"
    >
      <article>
        <h2 id="access-heading">Kamu belum punya akses</h2>
        <p id="access-detail">
          Untuk membuka <strong>{target?.title}</strong>, kamu perlu persetujuan Super Admin.
        </p>
        <div className="accessActions">
          <button className="link cancel" onClick={() => dialog.current?.close()}>
            Batal
          </button>
          <button
            className="link"
            onClick={() => {
              dialog.current?.close();
              if (target) request(target.id);
            }}
          >
            Kirim permintaan
          </button>
        </div>
      </article>
    </dialog>
  );
  const grid = (items: Course[]) => (
    <div className="pathGrid">
      {items.map((c) => (
        <Card key={c.id} course={c} me={me} open={() => choose(c)} />
      ))}
    </div>
  );
  if (tab === projects)
    return (
      <>
        <h1>{projects}</h1>
        <MyProjects state={state} go={go} />
      </>
    );
  if (tab !== path && tab !== home) {
    const items = courses.filter((c) => c.category === (tab === sop ? "SOP" : classes));
    return (
      <>
        {accessDialog}
        <h1>{tab}</h1>
        {items.length ? (
          grid(items)
        ) : (
          <p className="intro">
            {tab === sop
              ? "Belum ada panduan yang diterbitkan."
              : "Belum ada kelas yang diterbitkan."}
          </p>
        )}
      </>
    );
  }

  const unfinished = mine.filter((c) => c.lessons.some((l) => !l.done && !l.locked));
  const active = unfinished.find((c) => c.lessons.some((l) => l.done)) ?? unfinished[0];
  const next = active?.lessons.find((l) => !l.done && !l.locked);
  const complete = mine.filter((c) => c.lessons.length && c.lessons.every((l) => l.done));
  const name = me.name.trim().replace(/\s+TemuDataku$/i, "");
  return (
    <>
      {tab === home && (
        <section className="welcome">
          <h1>
            Halo{name && ", " + name}!&nbsp;<span>👋</span>
          </h1>
          <p>
            {next ? (
              <>
                Materi berikutnya · <strong>{next.title}</strong>
              </>
            ) : complete.length ? (
              "Semua materi yang tersedia di jalurmu sudah selesai."
            ) : (
              "Pilih jalur belajar sesuai peran kamu di TemuDataku."
            )}
          </p>
          <button
            className="primary"
            onClick={() => (next ? resume(active.id, next.id) : go(path))}
          >
            {next ? "Lanjut belajar" : "Jelajahi Learning Path"} <ArrowRight size={20} />
          </button>
        </section>
      )}
      {tab === home ? (
        <div className="heading">
          <h2>Learning Path Saya</h2>
          <button className="link" onClick={() => go(path)}>
            Lihat semua <ArrowRight size={18} />
          </button>
        </div>
      ) : (
        <h1>Learning Path Saya</h1>
      )}
      {accessDialog}
      {mine.length ? (
        grid(mine)
      ) : (
        <p className="intro">Belum ada jalur yang tersedia untuk profilmu.</p>
      )}
      {tab === home ? (
        <div
          className={!state.achievements.exempt && state.achievements.badges.length ? "split" : ""}
        >
          <section>
            <div className="heading">
              <h2>Target Tugas</h2>
              <button className="link" onClick={() => go(projects)}>
                Lihat semua <ArrowRight size={18} />
              </button>
            </div>
            <MyProjects state={state} go={go} upcoming />
          </section>
          {!state.achievements.exempt && (
            <BadgeShelf badges={state.achievements.badges} open={() => go(achievement)} />
          )}
        </div>
      ) : (
        <>
          {courses
            .filter((c) => c.category === "Divisi")
            .map((d) => {
              const group = courses.filter(
                (c) => art[c.category] && c.division === d.title && !mine.includes(c),
              );
              return group.length ? (
                <section key={d.id}>
                  <h2>{d.title}</h2>
                  {grid(group)}
                </section>
              ) : null;
            })}
        </>
      )}
    </>
  );
}
