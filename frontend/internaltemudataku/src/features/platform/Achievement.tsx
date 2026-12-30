import { useState } from "react";
import { BadgeIcon, requirement, group } from "./Badge";
import { ArrowRight, CheckCircle2, ChevronLeft, LockKeyhole } from "lucide-react";
import type { AchievementReport } from "./data";

type Badge = AchievementReport["badges"][number];
const date = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  });

export function BadgeShelf({ badges, open }: { badges: Badge[]; open: () => void }) {
  if (!badges.length) return null;
  const recent = badges
    .filter((b) => b.earnedAt)
    .sort((a, b) => b.earnedAt!.localeCompare(a.earnedAt!))
    .slice(0, 3);
  return (
    <section>
      <div className="heading">
        <h2>Badge</h2>
        <button className="link" onClick={open} aria-label="Lihat semua badge">
          Lihat semua <ArrowRight size={18} />
        </button>
      </div>
      <button className="box badgeShelf" onClick={open}>
        {recent.length ? (
          recent.map((b) => (
            <span key={b.code}>
              <BadgeIcon icon={b.icon} />
              <b>{b.name}</b>
            </span>
          ))
        ) : (
          <span>
            <BadgeIcon icon={badges[0].icon} />
            <b>Raih badge pertamamu</b>
            <small>{requirement(badges[0], badges[0].course?.title)}</small>
          </span>
        )}
      </button>
    </section>
  );
}

export function Achievement({ report, back }: { report: AchievementReport; back: () => void }) {
  const { badges, completed, projects } = report;
  const [filter, setFilter] = useState("Semua");
  const earned = badges.filter((b) => b.earnedAt);
  return (
    <>
      <button className="link backLink" onClick={back}>
        <ChevronLeft size={20} /> Beranda
      </button>
      <div className="heading">
        <h1>Achievement</h1>
        {badges.length > 0 && (
          <b>
            {earned.length} dari {badges.length} badge diraih
          </b>
        )}
      </div>
      {!report.exempt && badges.length > 0 && (
        <div className="chips">
          {["Semua", "Diraih", "Role", "Divisi", "Umum", "Prestasi"].map((g) => (
            <button key={g} aria-pressed={filter === g} onClick={() => setFilter(g)}>
              {g}
            </button>
          ))}
        </div>
      )}
      <div className="pathGrid">
        {filter === "Diraih" && !earned.length && <p>Belum ada badge yang diraih.</p>}
        {badges
          .filter(
            (b) =>
              filter === "Semua" ||
              (filter === "Diraih" && b.earnedAt) ||
              group(b.course?.category) === filter,
          )
          .map((b) => {
            const { name, description: skill } = b;
            const description = requirement(b, b.course?.title);
            return (
              <section key={b.code} className="box awardCard" data-earned={!!b.earnedAt}>
                <div className="awardArt">
                  <BadgeIcon icon={b.icon} />
                  <span>
                    {b.earnedAt ? <CheckCircle2 size={15} /> : <LockKeyhole size={15} />}
                    {b.earnedAt ? "Diraih" : "Belum diraih"}
                  </span>
                </div>
                <div className="pathBody">
                  <small>{skill}</small>
                  <h3>{name}</h3>
                  <p>{description}</p>
                  {b.earnedAt ? (
                    <b>Diraih pada {date(b.earnedAt)}</b>
                  ) : (
                    <div>
                      <small>
                        {b.rule === "SCORE" ? "Nilai terbaik" : "Progres"} · {b.count} / {b.goal}
                      </small>
                      <progress aria-label={name} value={b.count} max={b.goal} />
                    </div>
                  )}
                </div>
              </section>
            );
          })}
      </div>
      <div className="split history">
        <section>
          <h2>Riwayat proyek</h2>
          <div className="box">
            {!projects.length && <p>Belum ada proyek yang kamu kumpulkan.</p>}
            {projects.map((p) => (
              <div className="line" key={p.assignmentId}>
                <div>
                  <a className="link" href={p.url} target="_blank" rel="noreferrer">
                    {p.title} ↗
                  </a>
                  <small>
                    {p.batch} · {date(p.submittedAt)}
                  </small>
                  {p.feedback && <p>{p.feedback}</p>}
                </div>
                <b>{p.grade === null ? "Menunggu nilai" : p.grade + "/100"}</b>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2>Jalur dan kelas selesai</h2>
          <div className="box">
            {!completed.length && <p>Belum ada jalur atau kelas yang selesai.</p>}
            {completed.map((c) => (
              <div key={c.id} className="line">
                <CheckCircle2 size={20} color="var(--green)" />
                <div>
                  <b>{c.title}</b>
                  <small>
                    {c.category === "Posisi" ? "Role" : c.category} · {date(c.completedAt)}
                  </small>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
