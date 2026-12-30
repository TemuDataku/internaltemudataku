import { useState } from "react";
import { Check, Pencil, Plus } from "lucide-react";
import { BadgeIcon, group, requirement } from "./Badge";
import type { BadgeCatalog, BadgeDefinition, Course, Save } from "./data";

type Props = { catalog: BadgeCatalog; courses: Course[]; save: Save };
const rules = {
  PATH: "Selesaikan Learning Path",
  SCORE: "Nilai terbaik proyek",
  ONTIME: "Jumlah proyek tepat waktu",
  CLASSES: "Jumlah Internal Class selesai",
};
export function BadgeManager({ catalog, courses, save }: Props) {
  const [editing, edit] = useState<BadgeDefinition | "new" | null>(null);
  const [filter, setFilter] = useState("Semua");
  const [query, search] = useState("");
  const paths = courses.filter((c) => catalog.paths.includes(c.id));
  function show(item: typeof editing) {
    if (!item && editing === "new") {
      setFilter("Semua");
      search("");
    }
    edit(item);
    window.scrollTo(0, 0);
  }
  if (editing)
    return (
      <BadgeEditor
        catalog={catalog}
        courses={paths}
        save={save}
        initial={editing === "new" ? undefined : editing}
        close={() => show(null)}
      />
    );
  const rows = catalog.definitions.filter((b) => {
    const path = paths.find((c) => c.id === b.courseId);
    return (
      (filter === "Semua" ||
        group(path?.category) === filter ||
        (filter === "Nonaktif" && !b.active)) &&
      [b.name, b.description, path?.title]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
  });
  return (
    <>
      <div className="heading">
        <div>
          <h2>Kelola Badge</h2>
          <small>
            {catalog.definitions.filter((b) => b.active).length} aktif dari{" "}
            {catalog.definitions.length} badge · C-Level tidak menerima badge baru.
          </small>
        </div>
        <button className="primary" onClick={() => show("new")}>
          <Plus size={18} />
          Tambah badge
        </button>
      </div>
      <div className="badgeTools">
        <div className="chips">
          {["Semua", "Role", "Divisi", "Umum", "Prestasi", "Nonaktif"].map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label="Cari badge"
          placeholder="Cari badge atau jalur"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <div className="box">
        {!rows.length && <p>Tidak ada badge yang sesuai.</p>}
        {rows.map((b) => {
          const path = paths.find((c) => c.id === b.courseId);
          return (
            <button
              className="line badgeRow"
              key={b.code}
              onClick={() => show(b)}
              aria-label={"Edit " + b.name}
            >
              <BadgeIcon icon={b.icon} size={60} />
              <span>
                <small>
                  {group(path?.category)} · {b._count.awards} penerima
                </small>
                <b>{b.name}</b>
                <small>{requirement(b, path?.title)}</small>
              </span>
              <span className="badgeStatus" data-active={b.active}>
                {b.active ? "Aktif" : "Nonaktif"}
              </span>
              <span className="link">
                <Pencil size={16} />
                Edit
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

function BadgeEditor({
  catalog,
  courses,
  save,
  initial,
  close,
}: Props & { initial?: BadgeDefinition; close: () => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, describe] = useState(initial?.description ?? "");
  const [icon, chooseIcon] = useState(initial?.icon ?? "starter");
  const [rule, chooseRule] = useState<BadgeDefinition["rule"]>(initial?.rule ?? "PATH");
  const [pathId, choosePath] = useState(initial?.courseId ?? "");
  const [amount, setAmount] = useState(String(initial?.target ?? ""));
  const [active, setActive] = useState(initial?.active ?? true);
  const courseId = rule === "PATH" ? pathId : null;
  const target = amount ? Number(amount) : null;
  const path = courses.find((c) => c.id === courseId);
  const score = rule === "SCORE" || rule === "PATH";
  const locked = !!initial?._count.awards;
  return (
    <>
      <div className="heading">
        <h2>{initial ? "Edit badge" : "Tambah badge"}</h2>
      </div>
      <div className="split badgeEdit">
        <form
          className="box"
          onSubmit={(e) => {
            e.preventDefault();
            void save(
              {
                op: "badge",
                code: initial?.code,
                version: initial?.version,
                name,
                description,
                icon,
                rule,
                courseId,
                target,
                active,
              },
              close,
            );
          }}
        >
          <label>
            Nama badge
            <input
              required
              maxLength={90}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Content Writer Fundamentals"
            />
          </label>
          <label>
            Deskripsi singkat
            <input
              required
              maxLength={200}
              value={description}
              onChange={(e) => describe(e.target.value)}
              placeholder="Kompetensi yang dicapai"
            />
          </label>
          <div>
            <b>Ikon badge</b>
            <div className="badgeIcons">
              {Object.entries(catalog.icons).map(([id, title]) => (
                <button
                  key={id}
                  type="button"
                  title={title}
                  aria-label={title}
                  aria-pressed={icon === id}
                  onClick={() => chooseIcon(id)}
                >
                  <BadgeIcon icon={id} size={44} />
                  {icon === id && <Check size={15} />}
                </button>
              ))}
            </div>
          </div>
          <label>
            Syarat perolehan
            <select
              value={rule}
              disabled={locked}
              onChange={(e) => {
                const next = e.target.value as typeof rule;
                chooseRule(next);
                setAmount(next === "PATH" ? "" : next === "SCORE" ? "90" : "5");
              }}
            >
              {Object.entries(rules).map(([k, label]) => (
                <option value={k} key={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {rule === "PATH" && (
            <label>
              Learning Path
              <select
                required
                disabled={locked}
                value={pathId}
                onChange={(e) => choosePath(e.target.value)}
              >
                <option value="">Pilih jalur belajar</option>
                {["Umum", "Divisi", "Posisi"].map((category) => (
                  <optgroup key={category} label={group(category)}>
                    {courses
                      .filter((c) => c.category === category)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
          )}
          {locked && (
            <small>
              Jenis syarat dan jalur dikunci karena badge sudah diraih. Buat badge baru untuk jalur
              lain.
            </small>
          )}
          <label>
            {score ? "Nilai minimal proyek" : "Jumlah target"}
            {rule === "PATH" ? " (opsional)" : ""}
            <input
              type="number"
              value={amount}
              required={rule !== "PATH"}
              min={1}
              max={score ? 100 : 999}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Kosongkan jika cukup menuntaskan materi"
            />
          </label>
          <label>
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />{" "}
            Badge aktif
          </label>
          <small>
            {active
              ? "Progres yang sudah ada ikut dihitung saat disimpan."
              : "Pemberian baru dihentikan. Penerima sebelumnya tetap memiliki badge."}
          </small>
          <div className="accessActions">
            <button type="button" className="link cancel" onClick={close}>
              Batal
            </button>
            <button className="primary">Simpan badge</button>
          </div>
        </form>
        <aside>
          <b>Pratinjau</b>
          <div className="box awardCard" data-earned="true">
            <div className="awardArt">
              <BadgeIcon icon={icon} size={112} />
            </div>
            <div className="pathBody">
              <small>{description || "Kompetensi"}</small>
              <h3>{name || "Nama badge"}</h3>
              <p>
                {rule !== "PATH" && !target
                  ? "Isi target untuk melihat syarat."
                  : requirement({ rule, target }, path?.title)}
              </p>
            </div>
          </div>
          {path && !path.lessons.length && (
            <p className="intro">Jalur ini belum memiliki materi.</p>
          )}
          {path && target && !path.projects.length && (
            <p className="intro">
              Tambahkan proyek di jalur ini agar peserta bisa memenuhi syarat nilai.
            </p>
          )}
        </aside>
      </div>
    </>
  );
}
