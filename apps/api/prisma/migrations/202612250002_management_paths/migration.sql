INSERT INTO "Course" (id, title, category, division) VALUES
  (gen_random_uuid(), 'Management', 'Divisi', 'Management'),
  (gen_random_uuid(), 'CEO', 'Posisi', 'Management')
ON CONFLICT (category, title) DO NOTHING;
