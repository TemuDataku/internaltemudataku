import { useState } from "react";
import { ExternalLink, FileText, ImageIcon, Link2, PlayCircle } from "lucide-react";
import type { Material } from "./materials";

const icons = {
  Artikel: FileText,
  Video: PlayCircle,
  PDF: FileText,
  Gambar: ImageIcon,
  Tautan: Link2,
};

export function MaterialIcon({ kind }: { kind: Material["kind"] }) {
  const Icon = icons[kind];
  return <Icon size={20} />;
}

export function Media({ item }: { item: Material }) {
  const { kind, source, title } = item;
  const [failed, setFailed] = useState(false);
  if (!source) return null;
  if (kind === "Tautan")
    return (
      <a className="resource" href={source} target="_blank" rel="noopener noreferrer">
        <Link2 />
        <span>
          <strong>Buka materi di {new URL(source).hostname}</strong>
          <small>Terbuka di tab baru</small>
        </span>
        <ExternalLink className="end" />
      </a>
    );
  return (
    <div className="media">
      {kind === "Video" && (
        <video
          controls
          playsInline
          preload="metadata"
          src={source}
          aria-label={title}
          onError={() => setFailed(true)}
        />
      )}
      {kind === "PDF" && <iframe title={title} src={source} />}
      {kind === "Gambar" && (
        // eslint-disable-next-line @next/next/no-img-element -- berkas privat memerlukan cookie sesi
        <img alt={title} src={source} onError={() => setFailed(true)} />
      )}
      {failed && (
        <p role="alert">File tidak bisa ditampilkan di browser ini. Coba unduh untuk membukanya.</p>
      )}
      {failed && (
        <a className="link" href={source} download>
          Unduh berkas
        </a>
      )}
    </div>
  );
}
