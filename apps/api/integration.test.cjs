const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { execFileSync } = require("node:child_process");

test("Knowledge permissions, content and projects", async (t) => {
  const database = new URL(process.env.DATABASE_URL);
  assert.equal(database.hostname, "127.0.0.1");
  assert.equal(database.pathname, "/knowledge");
  assert.equal(new URL(process.env.REDIS_URL).hostname, "127.0.0.1");
  const schema = "qa_" + randomUUID().replaceAll("-", "");
  database.searchParams.set("schema", schema);
  process.env.DATABASE_URL = database.href;
  execFileSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], {
    stdio: "pipe",
  });
  const { db, Operation } = require("./dist/auth");
  const { AppModule } = require("./dist/main");
  const app = await require("@nestjs/core").NestFactory.create(AppModule, {
    logger: false,
  });
  t.after(async () => {
    await app.close();
    await db.$executeRawUnsafe('DROP SCHEMA "' + schema + '" CASCADE');
    await db.$disconnect();
  });
  const users = {};
  for (const [name, role] of Object.entries({
    admin: "SUPER_ADMIN",
    developer: "FULLSTACK_DEVELOPER",
    ui: "UI_UX_DESIGNER",
    editor: "GRAPHIC_DESIGNER",
    other: "CLASS_MANAGER",
    student: "CONTENT_WRITER",
    lead: "CREATIVE_MEDIA_LEAD",
  })) {
    users[name] = { id: randomUUID(), name, role };
  }
  Object.assign(users.admin, { position: "CEO", division: "Management" });
  Object.assign(users.lead, {
    position: "Creative Media Lead",
    division: "Management",
  });
  const proxy = process.env.TEST_NEXT === "1";
  const prefix = randomUUID();
  app.get(Operation).verify = async (token) =>
    token.startsWith(prefix) ? users[token.slice(prefix.length)] : null;
  await app.listen(proxy ? 3210 : 0, "127.0.0.1");
  const site = "http://127.0.0.1:3100";
  const origin = proxy ? site + "/api/knowledge" : await app.getUrl();
  const auth = (token) =>
    proxy
      ? { Cookie: (process.env.TEST_COOKIE ?? "knowledge-dev") + "=" + prefix + token, Origin: site }
      : { Authorization: "Bearer " + prefix + token };
  async function call(token, path, body, status = body ? 201 : 200) {
    const headers = auth(token);
    if (body && !(body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(body);
    }
    const res = await fetch(origin + "/" + path, {
      method: body ? "POST" : "GET",
      headers,
      body,
    });
    const result = await res.text();
    assert.equal(res.status, status, path + " " + result.slice(0, 130));
    return status === 200 || status === 201 ? JSON.parse(result) : null;
  }
  await call("guest", "state", null, 401);
  for (const role of ["other", "editor", "student"]) await call(role, "state");
  const lead = await call("lead", "state");
  assert.equal(lead.me.position, "Creative Media Lead");
  assert.equal(lead.me.division, "Management");
  assert.equal(lead.me.permission, "PARTICIPANT");
  assert.equal(lead.courses.find((c) => c.title === "Creative Media").open, true);
  assert.equal(lead.courses.find((c) => c.title === "Research & Development").open, false);

  Object.assign(users.lead, {
    position: "Full Stack Developer",
    division: null,
  });
  const updated = await call("lead", "state");
  assert.equal(updated.me.id, lead.me.id);
  assert.equal(updated.me.division, "Creative Media");
  assert.equal(updated.me.canOpenErd, false);

  const state = await call("admin", "state");
  assert.equal(state.me.position, "CEO");
  assert.equal(state.me.division, "Management");
  assert.equal(state.me.permission, "ADMIN");
  assert.equal(state.members.find((m) => m.id === state.me.id).operationAdmin, true);
  assert.equal(state.members.find((m) => m.id === users.student.id).position, "Content Writer");
  const ceo = state.courses.find((c) => c.title === "CEO");
  assert.equal(ceo.division, "Management");
  assert.ok(ceo.open && ceo.edit);
  assert.ok(state.courses.some((c) => c.title === "Management" && c.open));
  users.custom = {
    id: randomUUID(),
    name: "Custom",
    role: "CUSTOM",
    customRole: { name: "CEO" },
    position: "CEO",
    division: "Management",
  };
  const custom = await call("custom", "state");
  assert.equal(custom.me.permission, "PARTICIPANT");
  assert.deepEqual(custom.members, []);
  assert.deepEqual(custom.requests, []);
  assert.ok(
    custom.courses.filter((c) => c.division === "Management").every((c) => !c.open && !c.edit),
  );
  const lesson = new FormData();
  lesson.set("courseId", ceo.id);
  lesson.set("title", "Strategi");
  lesson.set("body", "Simulasi");
  const plan = await call("admin", "materials", lesson);
  await call("custom", "lesson/" + plan.id, null, 403);
  await call("admin", "action", { op: "complete", lessonId: plan.id, version: 1 });
  const learned = await call("admin", "state");
  assert.equal(learned.courses.find((c) => c.id === ceo.id).lessons[0].done, true);
  const courseId = state.courses.find((c) => c.title === "Graphic Designer").id;
  const act = (token, data, status) => call(token, "action", data, status);
  for (const who of ["editor", "student"])
    await act("admin", {
      op: "member",
      memberId: users[who].id,
      permission: who === "editor" ? "EDITOR" : "PARTICIPANT",
      batch: "Jan",
    });
  const edited = await call("editor", "state");
  assert.deepEqual(edited.members, []);
  assert.deepEqual(edited.requests, []);
  async function checkErd(who, expected) {
    const result = await fetch((await app.getUrl()) + "/access/erd", {
      headers: { Authorization: "Bearer " + prefix + who },
    });
    assert.equal(result.status, expected);
    if (expected === 200) assert.deepEqual(await result.json(), { allowed: true });
    if (expected !== 401) {
      const { me } = await call(who, "state");
      assert.equal(me.canOpenErd, expected === 200);
    }
  }
  await checkErd("guest", 401);
  await checkErd("developer", 200);
  await checkErd("admin", 200);
  for (const who of ["ui", "student", "editor", "lead", "custom"]) await checkErd(who, 403);
  const changePermission = (permission) => act("admin", {
    op: "member", memberId: users.ui.id, permission, batch: null,
  });
  await changePermission("ADMIN");
  await checkErd("ui", 200);
  await changePermission("PARTICIPANT");
  await checkErd("ui", 403);
  await call("editor", "materials", lesson, 403);
  await act(
    "editor",
    { op: "member", memberId: users.student.id, permission: "ADMIN", batch: null },
    403,
  );
  const form = new FormData();
  form.set("courseId", courseId);
  form.set("title", "Foto");
  form.set("body", "Test");
  form.set(
    "file",
    new Blob([Buffer.from("89504e470d0a1a0a", "hex")], { type: "image/png" }),
    "test.png",
  );
  await call("student", "materials", form, 403);
  const first = await call("editor", "materials", form);
  await call("other", "file/" + first.id, null, 403);
  await act("other", { op: "request", courseId });
  const decision = {
    op: "decide",
    courseId,
    memberId: users.other.id,
    decision: "APPROVED",
  };
  await act("editor", decision, 403);
  await act("admin", decision);
  await act("admin", decision, 409);
  const web = state.courses.find(c => c.category === "Divisi" && c.title === "Web Development");
  await act("other", { op: "request", courseId: web.id });
  await act("admin", { ...decision, courseId: web.id });
  assert.ok((await call("other", "state")).courses.find(c => c.id === web.id).open);
  await checkErd("other", 403);
  if (proxy) {
    for (const [who, status] of [["guest",401],["ui",403],["other",403],["developer",200],["admin",200]]) {
      const page = await fetch(site + "/erd", { headers: auth(who), redirect: "manual" });
      const html = await page.text();
      assert.equal(html.includes("Cari nama tabel..."), status === 200, who + " ERD viewer");
      if (status === 403) {
        assert.equal(page.status, 307);
        assert.equal(new URL(page.headers.get("location"),site).pathname, "/");
      } else {
        assert.equal(page.status, 200);
        if (status === 401) assert.ok(html.includes("Masuk ke Knowledge"));
      }
      for (const route of ["/api/erd-data", "/api/table-docs"]) {
        const res = await fetch(site + route, { headers: auth(who) });
        assert.equal(res.status, status, who + " " + route);
        assert.match(res.headers.get("cache-control"), /no-store/);
        const body = await res.json();
        if (status !== 200) assert.deepEqual(Object.keys(body), ["error"]);
        else if (route === "/api/erd-data") assert.ok(body.tables.length);
        else assert.ok(Object.keys(body.docs).length);
      }
    }
  }
  const range = await fetch(origin + "/file/" + first.id, {
    headers: { ...auth("other"), Range: "bytes=1-3" },
  });
  assert.equal(range.status, 206);
  assert.equal(await range.text(), "PNG");
  form.delete("file");
  const second = await call("editor", "materials", form);
  await act("editor", { op: "sequence", courseId, sequential: true });
  await call("student", "lesson/" + second.id, null, 403);
  await act("student", { op: "complete", lessonId: first.id, version: 1 });
  await call("student", "lesson/" + second.id);
  const assign = {
    op: "assign",
    courseId,
    batch: "Jan",
    due: "2099-01-01",
    brief: "Resume",
  };
  const project = await act("editor", assign);
  assert.equal(project.due, "2099-01-01T16:59:59.999Z");
  const next = await act("editor", { ...assign, batch: "Aug" });
  const submit = {
    op: "submit",
    assignmentId: project.id,
    url: "https://example.org/work",
  };
  await act("student", { ...submit, assignmentId: next.id }, 403);
  const work = await act("student", submit);
  await act("editor", {
    op: "grade",
    assignmentId: project.id,
    memberId: users.student.id,
    submittedAt: work.submittedAt,
    grade: 90,
    feedback: "OK",
  });
  await act("student", submit, 409);
  const report = (await call("student", "state")).achievements;
  assert.equal(report.projects[0].feedback, "OK");
  assert.equal(report.badges.find(b => b.code === "ontime").count, 1);
  assert.ok(report.badges.find(b => b.code === "outstanding").earnedAt);
  assert.deepEqual((await call("editor", "state")).achievements.projects, []);
  assert.equal((await call("admin", "state")).achievements.badges.some(b => b.earnedAt), false);
  const starter = state.courses.find(c => c.category === "Umum");
  const intro = new FormData();
  intro.set("courseId", starter.id);
  intro.set("title", "Halo");
  intro.set("body", "Selamat datang");
  const welcome = await call("admin", "materials", intro);
  const finish = { op: "complete", lessonId: welcome.id, version: 1 };
  await act("student", finish);
  await act("student", finish);
  intro.set("lessonId", welcome.id);
  intro.set("version", "1");
  await call("admin", "materials", intro);
  const afterEdit = (await call("student", "state")).achievements;
  assert.ok(afterEdit.badges.find(b => b.code === "starter").earnedAt);
  assert.ok(!afterEdit.completed.some(c => c.id === starter.id));
  assert.equal(await db.badge.count({ where: { memberId: users.student.id } }), 2);
  const earned = async () => (await call("student", "state")).achievements.badges
    .filter(b => b.earnedAt).map(b => b.code);
  const finishCourse = async (courseId) => {
    const material = new FormData();
    material.set("courseId", courseId);
    material.set("title", "Latihan");
    material.set("body", "Contoh");
    const step = await call("admin", "materials", material);
    await act("student", { ...finish, lessonId: step.id });
  };
  const collect = async (courseId) => {
    const task = await act("admin", { ...assign, courseId });
    return act("student", { ...submit, assignmentId: task.id });
  };
  for (const [title, code] of [["Content Writer", "writer"], ["Learning Designer", "designer"]]) {
    const courseId = state.courses.find(c => c.title === title).id;
    if (code === "designer") {
      await act("student", { op: "request", courseId });
      await act("admin", { ...decision, courseId, memberId: users.student.id });
    }
    await finishCourse(courseId);
    const { assignmentId, submittedAt } = await collect(courseId);
    for (const grade of [74, 75]) {
      await act("admin", {
        op: "grade", memberId: users.student.id, assignmentId, submittedAt, grade, feedback: "",
      });
      assert.equal((await earned()).includes(code), grade === 75);
    }
  }
  for (let i = 1; i <= 5; i++) {
    const { id } = await act("admin", {
      op: "create", category: "Internal Class", title: "Kelas " + i, division: null,
    });
    await finishCourse(id);
    if (i <= 2) await collect(id);
    const codes = await earned();
    assert.equal(codes.includes("ontime"), i >= 2);
    assert.equal(codes.includes("continuous"), i === 5);
  }
  assert.equal((await earned()).length, 6);
  const {definitions,paths,icons}=state.badgeCatalog;
  assert.equal(definitions.length,21);
  assert.equal(Object.keys(icons).length,21);
  assert.equal(paths.length,18);
  assert.ok(!paths.includes(ceo.id));
  for(const c of state.courses.filter(c=>["Divisi","Posisi"].includes(c.category) && c.id!==ceo.id)){
    const badge=definitions.find(b=>b.courseId===c.id);
    assert.equal(badge.target,c.category==="Divisi"?null:75);
    assert.ok(icons[badge.icon]);
  }
  assert.equal(edited.badgeCatalog,undefined);
  assert.deepEqual(custom.achievements.badges,[]);
  await act("admin",{...finish,version:2});
  assert.deepEqual((await call("admin","state")).achievements.badges,[]);
  const creative=state.courses.find(c=>c.title==="Creative Media");
  await finishCourse(creative.id);
  assert.ok((await earned()).includes("creative"));
  const badge={op:"badge",name:"Contoh",description:"Latihan",icon:"hr",rule:"PATH",courseId:creative.id,active:true,target:null};
  for(const who of ["student","editor"])await act(who,badge,403);
  await act("admin",{...badge,courseId:ceo.id},400);
  await act("admin",{...badge,target:101},400);
  await act("admin",{...badge,icon:"../bad"},400);
  const {code}=await act("admin",badge);
  await act("admin",badge,409);
  assert.ok((await earned()).includes(code));
  const update={...badge,code,version:1,name:"Revisi",active:false};
  await act("admin",{...update,courseId:starter.id},409);
  await act("admin",update);
  await act("admin",update,409);
  assert.ok((await earned()).includes(code));
  assert.ok(!(await call("other","state")).achievements.badges.some(b=>b.code===code));
  const graphic=definitions.find(b=>b.code==="graphic");
  await act("admin",{...graphic,op:"badge",target:95});
  await act("student",{op:"complete",lessonId:second.id,version:1});
  assert.ok(!(await earned()).includes("graphic"));
  await act("admin",{...graphic,op:"badge",version:2,target:90});
  assert.ok((await earned()).includes("graphic"));
  const sop = await act("admin", {
    op: "create",
    category: "SOP",
    division: null,
    title: "Test",
  });
  form.set("courseId", sop.id);
  const doc = await call("admin", "materials", form);
  form.set("lessonId", doc.id);
  form.set("version", "1");
  form.set("body", "Test 2");
  await call("admin", "materials", form);
  await call("admin", "materials", form, 409);
  assert.equal((await call("student", "lesson/" + doc.id)).revisions.length, 2);
});
