import { useState } from "react";
import { BadgeManager } from "./BadgeManager";
import { Award, ChevronRight, BookOpen, Settings2, Users } from "lucide-react";
import { classes, path, settings, studio } from "./Learning";
import { field, type Save, type State, type Course } from "./data";

export function Settings({
  state,
  save,
  open,
}: {
  state: State;
  save: Save;
  open: (id: string) => void;
}) {
  const admin = state.me.permission === "ADMIN";
  const [panel, setPanel] = useState("courses");
  const [category, setCategory] = useState(path);
  const editable = state.courses.filter((c) => c.edit);
  const divisions = editable.filter((c) => c.category === "Divisi");
  const courses = editable.filter((c) =>
    category === path ? ["Umum", "Posisi", "Divisi"].includes(c.category) : c.category === category,
  );
  return (
    <>
      <h1>{admin ? settings : studio}</h1>
      {admin && (
        <div className="chips sectionTabs">
          <button aria-pressed={panel === "courses"} onClick={() => setPanel("courses")}>
            <Settings2 size={17} />
            Kelola materi
          </button>
          <button aria-pressed={panel === "people"} onClick={() => setPanel("people")}>
            <Users size={17} />
            Pengguna & akses{state.requests.length ? " (" + state.requests.length + ")" : ""}
          </button>
          <button aria-pressed={panel === "badges"} onClick={() => setPanel("badges")}>
            <Award size={17} />
            Kelola Badge
          </button>
        </div>
      )}
      {admin && panel === "badges" && state.badgeCatalog ? (
        <BadgeManager catalog={state.badgeCatalog} courses={state.courses} save={save} />
      ) : admin && panel === "people" ? (
        <Management state={state} save={save} />
      ) : (
        <>
          <div className="chips sectionTabs">
            {[path, classes, "SOP"].map((t) => (
              <button key={t} aria-pressed={category === t} onClick={() => setCategory(t)}>
                {t}
              </button>
            ))}
          </div>
          {category !== path && (
            <details key={category}>
              <summary>+ Buat {category}</summary>
              <form
                action={(f) =>
                  save({
                    op: "create",
                    category,
                    title: field(f, "title"),
                    division: field(f, "division") || null,
                  })
                }
              >
                <input
                  required
                  name="title"
                  aria-label="Judul"
                  placeholder="Judul"
                  maxLength={160}
                />
                <select name="division" aria-label="Divisi">
                  {admin && <option value="">Semua divisi</option>}
                  {divisions.map((d) => (
                    <option key={d.id}>{d.title}</option>
                  ))}
                </select>
                <button className="primary">Buat {category}</button>
              </form>
            </details>
          )}
          <div className="box">
            {!courses.length && <p>Belum ada {category} yang bisa dikelola.</p>}
            {courses.map((c) => (
              <button className="line" key={c.id} onClick={() => open(c.id)}>
                <span className="tile">
                  <BookOpen size={20} />
                </span>
                <span>
                  <b>{c.title}</b>
                  <small>
                    {c.category === "Posisi" ? "Role" : c.category}
                    {c.division && c.division !== c.title && " · " + c.division} ·{" "}
                    {c.lessons.length} materi
                  </small>
                </span>
                <span className="end">
                  Kelola
                  <ChevronRight size={18} />
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}

function Management({ state, save }: { state: State; save: Save }) {
  const steps = state.courses.flatMap((c) => c.lessons);
  return (
    <>
      <h2>Permintaan akses</h2>
      {!state.requests.length && <p className="intro">Tidak ada permintaan yang menunggu.</p>}
      {state.requests.map((r) => (
        <div className="line reviewRequest" key={r.courseId + r.memberId}>
          <b>
            {r.member.name} · {r.course.title}
          </b>
          {["APPROVED", "REJECTED"].map((decision) => (
            <button
              className={decision === "REJECTED" ? "link cancel" : "link"}
              key={decision}
              onClick={() =>
                save({
                  op: "decide",
                  courseId: r.courseId,
                  memberId: r.memberId,
                  decision,
                })
              }
            >
              {decision === "APPROVED" ? "Setujui" : "Tolak"}
            </button>
          ))}
        </div>
      ))}
      <h2>Progres dan hak akses</h2>
      {state.members.map((m) => (
        <form
          className="line"
          key={m.id}
          action={(f) =>
            save({
              op: "member",
              memberId: m.id,
              batch: field(f, "batch") || null,
              permission: field(f, "permission"),
            })
          }
        >
          <div style={{ flex: 1 }}>
            <b>{m.name}</b>
            <p>
              {m.position}
              {m.division && " · " + m.division} ·{" "}
              {
                m.reads.filter((r) =>
                  steps.some((l) => l.id === r.lessonId && l.version === r.version),
                ).length
              }{" "}
              materi selesai
            </p>
          </div>
          {m.id !== state.me.id && !m.operationAdmin && (
            <>
              <select name="permission" aria-label="Hak akses" defaultValue={m.permission}>
                <option value="PARTICIPANT">Peserta</option>
                <option value="EDITOR">Editor divisi</option>
                <option value="ADMIN">Super Admin</option>
              </select>
              <input
                name="batch"
                aria-label="Batch"
                placeholder="Nama batch"
                defaultValue={m.batch ?? ""}
              />
              <button className="link">Simpan</button>
            </>
          )}
        </form>
      ))}
    </>
  );
}

export function Projects({
  course: c,
  managing,
  state,
  save,
}: {
  course: Course;
  managing: boolean;
  state: State;
  save: Save;
}) {
  return (
    <>
      {c.projects
        .filter((p) => managing || p.batch === state.me.batch)
        .map((p) => (
          <section className="box pathBody" key={p.id}>
            <h3>Proyek akhir · {p.batch}</h3>
            <p>{p.brief}</p>
            <b>
              Tenggat{" "}
              {new Date(p.due).toLocaleDateString("id-ID", {
                timeZone: "Asia/Jakarta",
                dateStyle: "long",
              })}
              , 23.59 WIB
            </b>
            {p.work
              .filter((w) => managing || w.memberId === state.me.id)
              .map((w) => (
                <div key={w.memberId} className="line">
                  <a className="link" href={w.url} target="_blank" rel="noreferrer">
                    Karya {w.member.name} ↗
                  </a>
                  {w.grade !== null && (
                    <span>
                      Nilai {w.grade}/100 · {w.feedback}
                    </span>
                  )}
                  {managing && w.memberId !== state.me.id && (
                    <form
                      action={(f) =>
                        save({
                          op: "grade",
                          memberId: w.memberId,
                          assignmentId: p.id,
                          grade: Number(field(f, "grade")),
                          feedback: field(f, "feedback"),
                          submittedAt: w.submittedAt,
                        })
                      }
                    >
                      <input
                        required
                        type="number"
                        min="0"
                        max="100"
                        name="grade"
                        placeholder="Nilai"
                        aria-label="Nilai"
                      />
                      <input name="feedback" placeholder="Umpan balik" aria-label="Umpan balik" />
                      <button className="link">Simpan nilai</button>
                    </form>
                  )}
                </div>
              ))}
            {!managing &&
              state.me.batch === p.batch &&
              !p.work.some((w) => w.memberId === state.me.id && w.grade !== null) && (
                <form
                  action={(f) =>
                    save({
                      op: "submit",
                      assignmentId: p.id,
                      url: field(f, "url"),
                    })
                  }
                >
                  <input
                    type="url"
                    required
                    name="url"
                    placeholder="https://…"
                    aria-label="Tautan karya"
                  />
                  <button className="primary">Kumpulkan proyek</button>
                </form>
              )}
          </section>
        ))}
      {managing && c.category !== "SOP" && (
        <details>
          <summary>Atur proyek per batch</summary>
          <form
            action={(f) =>
              save({
                op: "assign",
                courseId: c.id,
                batch: field(f, "batch"),
                brief: field(f, "brief"),
                due: field(f, "due"),
              })
            }
          >
            <label>
              Batch
              <input name="batch" required />
            </label>
            <label>
              Instruksi
              <textarea name="brief" required />
            </label>
            <label>
              Tenggat (WIB)
              <input name="due" type="date" required />
            </label>
            <button className="primary">Simpan proyek</button>
          </form>
          <p>Nama batch yang sama akan memperbarui proyek sebelumnya.</p>
        </details>
      )}
    </>
  );
}
