CREATE TABLE "BadgeDefinition" (
  "code" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL UNIQUE,
  "description" TEXT NOT NULL,
  "icon" TEXT NOT NULL,
  "rule" TEXT NOT NULL,
  "courseId" UUID REFERENCES "Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "target" INTEGER,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "version" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "badge_rule" CHECK (
    ("rule" = 'PATH' AND "courseId" IS NOT NULL AND ("target" IS NULL OR "target" BETWEEN 1 AND 100))
    OR ("courseId" IS NULL AND "target" IS NOT NULL AND (
      ("rule" = 'SCORE' AND "target" BETWEEN 1 AND 100)
      OR ("rule" IN ('ONTIME', 'CLASSES') AND "target" BETWEEN 1 AND 999)
    ))
  )
);

INSERT INTO "BadgeDefinition" (code, name, description, icon, rule, "courseId", target)
SELECT b.code, b.name, b.description, b.code, 'PATH', c.id, CASE WHEN c.category = 'Posisi' THEN 75 END
FROM (VALUES
  ('starter', 'Mengenal TemuDataku', 'Umum', 'TemuDataku Starter', 'Orientasi'),
  ('graphic', 'Graphic Designer', 'Posisi', 'Graphic Designer Fundamentals', 'Desain grafis'),
  ('video', 'Video Editor', 'Posisi', 'Video Editor Fundamentals', 'Penyuntingan video'),
  ('marketing', 'Digital Marketing', 'Posisi', 'Digital Marketing Fundamentals', 'Pemasaran digital'),
  ('social', 'Social Media Specialist', 'Posisi', 'Social Media Specialist Fundamentals', 'Pengelolaan media sosial'),
  ('talent', 'Talent Acquisition', 'Posisi', 'Talent Acquisition Fundamentals', 'Rekrutmen'),
  ('fullstack', 'Full Stack Developer', 'Posisi', 'Full Stack Developer Fundamentals', 'Pengembangan aplikasi'),
  ('ux', 'UI/UX Designer', 'Posisi', 'UI/UX Designer Fundamentals', 'Desain pengalaman pengguna'),
  ('curriculum', 'Curriculum Developer', 'Posisi', 'Curriculum Developer Fundamentals', 'Penyusunan kurikulum'),
  ('community', 'Class and Community Manager', 'Posisi', 'Class and Community Manager Fundamentals', 'Pengelolaan kelas dan komunitas'),
  ('writer', 'Content Writer', 'Posisi', 'Content Writer Fundamentals', 'Penulisan konten'),
  ('designer', 'Learning Designer', 'Posisi', 'Learning Designer Fundamentals', 'Desain pembelajaran'),
  ('creative', 'Creative Media', 'Divisi', 'Creative Media Essentials', 'Produksi konten kreatif'),
  ('hr', 'Human Resource', 'Divisi', 'Human Resource Essentials', 'Pengelolaan SDM'),
  ('web', 'Web Development', 'Divisi', 'Web Development Essentials', 'Pengembangan web'),
  ('research', 'Research & Development', 'Divisi', 'Research & Development Essentials', 'Riset dan pengembangan'),
  ('support', 'Support', 'Divisi', 'Support Essentials', 'Dukungan operasional'),
  ('management', 'Management', 'Divisi', 'Management Essentials', 'Pengelolaan organisasi')
) AS b(code, title, category, name, description)
JOIN "Course" c ON c.title = b.title AND c.category = b.category;

INSERT INTO "BadgeDefinition" (code, name, description, icon, rule, target) VALUES
  ('outstanding', 'Outstanding Project', 'Kualitas karya', 'outstanding', 'SCORE', 90),
  ('ontime', 'On-Time Achiever', 'Manajemen waktu', 'ontime', 'ONTIME', 5),
  ('continuous', 'Continuous Learner', 'Belajar berkelanjutan', 'continuous', 'CLASSES', 5);

ALTER TABLE "Badge" ADD CONSTRAINT "Badge_code_fkey" FOREIGN KEY ("code")
  REFERENCES "BadgeDefinition"("code") ON DELETE RESTRICT ON UPDATE CASCADE;
