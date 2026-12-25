import Image from "next/image";
import type { BadgeDefinition } from "./data";

export function BadgeIcon({ icon, size = 96 }: { icon: string; size?: number }) {
  return (
    <Image src={`/learning/badges/${icon}.webp`} alt="" width={size} height={size} unoptimized />
  );
}

export function requirement(
  { rule, target }: Pick<BadgeDefinition, "rule" | "target">,
  title?: string,
) {
  switch (rule) {
    case "PATH":
      return (
        "Tuntaskan jalur " +
        (title || "pilihanmu") +
        (target ? " dan raih nilai proyek minimal " + target + " di jalur itu." : ".")
      );
    case "SCORE":
      return `Raih nilai minimal ${target} pada satu proyek.`;
    case "CLASSES":
      return `Selesaikan ${target} kelas internal.`;
    case "ONTIME":
      return `Kumpulkan ${target} proyek tepat waktu.`;
  }
}
export function group(category?: string) {
  return category === "Posisi" ? "Role" : (category ?? "Prestasi");
}
