-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Permission" AS ENUM ('PARTICIPANT', 'EDITOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "Decision" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "Member" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "division" TEXT,
    "permission" "Permission" NOT NULL DEFAULT 'PARTICIPANT',
    "batch" TEXT,

    CONSTRAINT "Member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Course" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "division" TEXT,
    "sequential" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Course_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lesson" (
    "id" UUID NOT NULL,
    "courseId" UUID NOT NULL,
    "ordinal" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "link" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asset" (
    "lessonId" UUID NOT NULL,
    "mime" TEXT NOT NULL,
    "data" BYTEA NOT NULL,

    CONSTRAINT "Asset_pkey" PRIMARY KEY ("lessonId")
);

-- CreateTable
CREATE TABLE "Revision" (
    "lessonId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "author" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Revision_pkey" PRIMARY KEY ("lessonId","version")
);

-- CreateTable
CREATE TABLE "Progress" (
    "memberId" UUID NOT NULL,
    "lessonId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "completedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Progress_pkey" PRIMARY KEY ("memberId","lessonId")
);

-- CreateTable
CREATE TABLE "Grant" (
    "memberId" UUID NOT NULL,
    "courseId" UUID NOT NULL,
    "decision" "Decision" NOT NULL DEFAULT 'PENDING',
    "reviewer" UUID,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Grant_pkey" PRIMARY KEY ("memberId","courseId")
);

-- CreateTable
CREATE TABLE "Assignment" (
    "id" UUID NOT NULL,
    "courseId" UUID NOT NULL,
    "batch" TEXT NOT NULL,
    "brief" TEXT NOT NULL,
    "due" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Submission" (
    "memberId" UUID NOT NULL,
    "assignmentId" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "submittedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "grade" INTEGER,
    "feedback" TEXT,
    "reviewer" UUID,

    CONSTRAINT "Submission_pkey" PRIMARY KEY ("memberId","assignmentId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Course_category_title_key" ON "Course"("category", "title");

-- CreateIndex
CREATE UNIQUE INDEX "Lesson_courseId_ordinal_key" ON "Lesson"("courseId", "ordinal");

-- CreateIndex
CREATE UNIQUE INDEX "Assignment_courseId_batch_key" ON "Assignment"("courseId", "batch");

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Revision" ADD CONSTRAINT "Revision_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Progress" ADD CONSTRAINT "Progress_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Progress" ADD CONSTRAINT "Progress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Grant" ADD CONSTRAINT "Grant_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Grant" ADD CONSTRAINT "Grant_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "Assignment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Submission" ADD CONSTRAINT grade_range CHECK (grade BETWEEN 0 AND 100);
INSERT INTO "Course" (id,title,category,division) VALUES
(gen_random_uuid(),'Mengenal TemuDataku','Umum',NULL),
(gen_random_uuid(),'Creative Media','Divisi','Creative Media'),
(gen_random_uuid(),'Graphic Designer','Posisi','Creative Media'),
(gen_random_uuid(),'Video Editor','Posisi','Creative Media'),
(gen_random_uuid(),'Content Writer','Posisi','Creative Media'),
(gen_random_uuid(),'Digital Marketing','Posisi','Creative Media'),
(gen_random_uuid(),'Social Media Specialist','Posisi','Creative Media'),
(gen_random_uuid(),'Human Resource','Divisi','Human Resource'),
(gen_random_uuid(),'Talent Acquisition','Posisi','Human Resource'),
(gen_random_uuid(),'Web Development','Divisi','Web Development'),
(gen_random_uuid(),'Full Stack Developer','Posisi','Web Development'),
(gen_random_uuid(),'UI/UX Designer','Posisi','Web Development'),
(gen_random_uuid(),'Research & Development','Divisi','Research & Development'),
(gen_random_uuid(),'Learning Designer','Posisi','Research & Development'),
(gen_random_uuid(),'Curriculum Developer','Posisi','Research & Development'),
(gen_random_uuid(),'Support','Divisi','Support'),
(gen_random_uuid(),'Class and Community Manager','Posisi','Support');
