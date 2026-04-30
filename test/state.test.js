import assert from "node:assert/strict";
import test from "node:test";

process.env.DEMO_MODE = "true";

const { __testing } = await import("../server.js");

const {
  buildBootstrap,
  formatSubmissionSummary,
  getProgressForUser,
  getStudentIds
} = __testing;

const state = {
  users: [
    { id: "teacher-1", name: "Profe", role: "teacher" },
    { id: "student-1", name: "Ana", role: "student" },
    { id: "student-2", name: "Luis", role: "student" }
  ],
  progress: {
    "student-1": { approved: [0, 1], currentLesson: 2 }
  },
  submissions: [
    { id: "sub-1", studentId: "student-1", lessonIndex: 0 },
    { id: "sub-2", studentId: "student-2", lessonIndex: 1 }
  ]
};

test("getStudentIds returns only student users", () => {
  assert.deepEqual(getStudentIds(state), ["student-1", "student-2"]);
});

test("getProgressForUser returns saved progress or a clean default", () => {
  assert.deepEqual(getProgressForUser(state, "student-1"), { approved: [0, 1], currentLesson: 2 });
  assert.deepEqual(getProgressForUser(state, "student-2"), { approved: [], currentLesson: 0 });
});

test("buildBootstrap scopes student submissions to active student", () => {
  const bootstrap = buildBootstrap(state, "student-1");

  assert.equal(bootstrap.activeUser.id, "student-1");
  assert.equal(bootstrap.studentCount, 2);
  assert.deepEqual(bootstrap.studentState.progress, { approved: [0, 1], currentLesson: 2 });
  assert.deepEqual(bootstrap.studentState.submissions.map((submission) => submission.id), ["sub-1"]);
});

test("buildBootstrap gives teachers their local roster and submissions", () => {
  const bootstrap = buildBootstrap(state, "teacher-1");

  assert.equal(bootstrap.activeUser.id, "teacher-1");
  assert.equal(bootstrap.studentState, null);
  assert.deepEqual(bootstrap.teacherState.assignedStudents.map((user) => user.id), ["student-1", "student-2"]);
  assert.deepEqual(bootstrap.teacherState.submissions.map((submission) => submission.id), ["sub-1", "sub-2"]);
});

test("formatSubmissionSummary normalizes Supabase snake_case rows", () => {
  const summary = formatSubmissionSummary({
    id: "sub-1",
    student_id: "student-1",
    student_name: "Ana",
    lesson_index: 3,
    lesson_title: "Clase 4",
    scores: { Notas: 90 },
    feedback: { source: "local" },
    analysis: { sampleCount: 100 },
    status: "En revision",
    teacher_reply: "Bien",
    audio_path: "submissions/student-1/audio.webm",
    created_at: "2026-04-29T00:00:00.000Z",
    updated_at: "2026-04-29T01:00:00.000Z"
  });

  assert.deepEqual(summary, {
    id: "sub-1",
    studentId: "student-1",
    studentName: "Ana",
    lessonIndex: 3,
    lessonTitle: "Clase 4",
    scores: { Notas: 90 },
    feedback: { source: "local" },
    analysis: { sampleCount: 100 },
    status: "En revision",
    teacherReply: "Bien",
    audioPath: "submissions/student-1/audio.webm",
    createdAt: "2026-04-29T00:00:00.000Z",
    updatedAt: "2026-04-29T01:00:00.000Z"
  });
});
