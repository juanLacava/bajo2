import assert from "node:assert/strict";
import test from "node:test";

process.env.DEMO_MODE = "true";

const { createAppServer } = await import("../server.js");

async function withServer(run) {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
}

test("GET /api/config reports demo-local mode", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/config`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(body, {
      useSupabase: false,
      authEnabled: false,
      demoMode: true,
      supabaseUrl: "",
      supabaseAnonKey: ""
    });
  });
});

test("GET /api/bootstrap without demo user returns picker data only", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/bootstrap`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body.users));
    assert.equal(body.activeUser, null);
    assert.equal(body.studentState, null);
    assert.deepEqual(body.teacherState, {
      submissions: [],
      assignedStudents: [],
      availableStudents: []
    });
  });
});

test("GET frontend ES modules serves static module files", async () => {
  await withServer(async (baseUrl) => {
    for (const path of ["/frontend/constants.js", "/frontend/i18n.js", "/frontend/utils.js", "/frontend/lesson-data.js", "/frontend/theory-data.js", "/shared/lessons.js"]) {
      const response = await fetch(`${baseUrl}${path}`);
      const body = await response.text();

      assert.equal(response.status, 200);
      assert.match(response.headers.get("content-type"), /text\/javascript/);
      assert.match(body, /export /);
    }
  });
});

test("GET /api/bootstrap with demo student returns student state", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/bootstrap?userId=student-juan`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.activeUser.id, "student-juan");
    assert.equal(body.activeUser.role, "student");
    assert.ok(body.studentState);
    assert.ok(Array.isArray(body.studentState.progress.approved));
  });
});

test("POST /api/analyze requires a demo user before reading audio", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/analyze`, {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: "not audio"
    });
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.error, "Falta userId en modo demo");
  });
});

test("POST /api/analyze rejects non-audio content for valid demo students", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/analyze?userId=student-juan`, {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: "not audio"
    });
    const body = await response.json();

    assert.equal(response.status, 415);
    assert.equal(body.error, "Subi un archivo de audio");
  });
});

test("GET /api/gp-files stays local in demo mode even when Supabase env vars exist", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/gp-files`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.source, "local");
    assert.ok(Array.isArray(body.files));
  });
});
