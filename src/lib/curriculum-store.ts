import { asc, eq } from "drizzle-orm";
import { getDb, isNeonConfigured } from "@/db";
import { courses, lessons, type VexFlowExampleData } from "@/db/schema";
import {
  INITIAL_DEMO_COURSES,
  type CourseWithLessonsDTO,
  type LessonDTO,
} from "@/data/demo-curriculum";

// In-memory demo store for local preview before Neon DATABASE_URL is added
let demoStore: CourseWithLessonsDTO[] = structuredClone(INITIAL_DEMO_COURSES);
let nextDemoId = 1000;

export async function listCoursesWithLessons(): Promise<{
  storageMode: "neon" | "demo";
  courses: CourseWithLessonsDTO[];
}> {
  if (!isNeonConfigured()) {
    return { storageMode: "demo", courses: demoStore };
  }

  const db = getDb();
  const [courseRows, lessonRows] = await Promise.all([
    db.select().from(courses).orderBy(asc(courses.sortOrder), asc(courses.id)),
    db.select().from(lessons).orderBy(asc(lessons.sortOrder), asc(lessons.id)),
  ]);

  const lessonsByCourse = new Map<number, LessonDTO[]>();
  for (const row of lessonRows) {
    const arr = lessonsByCourse.get(row.courseId) ?? [];
    arr.push({
      id: row.id,
      courseId: row.courseId,
      title: row.title,
      summary: row.summary,
      content: row.content,
      chordsUsed: Array.isArray(row.chordsUsed) ? row.chordsUsed : [],
      vexflowExample: row.vexflowExample ?? null,
      sortOrder: row.sortOrder,
    });
    lessonsByCourse.set(row.courseId, arr);
  }

  return {
    storageMode: "neon",
    courses: courseRows.map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      level: c.level,
      description: c.description,
      sortOrder: c.sortOrder,
      lessons: lessonsByCourse.get(c.id) ?? [],
    })),
  };
}

export async function createCourse(input: {
  title: string;
  level: string;
  description: string;
}): Promise<{ storageMode: "neon" | "demo"; course: CourseWithLessonsDTO }> {
  const slug =
    input.title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") +
    "-" +
    Date.now().toString(36).slice(-4);

  if (!isNeonConfigured()) {
    const created: CourseWithLessonsDTO = {
      id: nextDemoId++,
      slug,
      title: input.title,
      level: input.level || "Cơ bản",
      description: input.description || "",
      sortOrder: demoStore.length + 1,
      lessons: [],
    };
    demoStore = [...demoStore, created];
    return { storageMode: "demo", course: created };
  }

  const db = getDb();
  const [row] = await db
    .insert(courses)
    .values({
      slug,
      title: input.title,
      level: input.level || "Cơ bản",
      description: input.description || "",
      sortOrder: 0,
    })
    .returning();

  return {
    storageMode: "neon",
    course: {
      id: row.id,
      slug: row.slug,
      title: row.title,
      level: row.level,
      description: row.description,
      sortOrder: row.sortOrder,
      lessons: [],
    },
  };
}

export async function createLesson(input: {
  courseId: number;
  title: string;
  summary: string;
  content: string;
  chordsUsed: string[];
  vexflowExample: VexFlowExampleData | null;
}): Promise<{ storageMode: "neon" | "demo"; lesson: LessonDTO }> {
  if (!isNeonConfigured()) {
    const created: LessonDTO = {
      id: nextDemoId++,
      courseId: input.courseId,
      title: input.title,
      summary: input.summary,
      content: input.content,
      chordsUsed: input.chordsUsed,
      vexflowExample: input.vexflowExample,
      sortOrder: 99,
    };
    demoStore = demoStore.map((c) =>
      c.id === input.courseId ? { ...c, lessons: [...c.lessons, created] } : c
    );
    return { storageMode: "demo", lesson: created };
  }

  const db = getDb();
  const [row] = await db
    .insert(lessons)
    .values({
      courseId: input.courseId,
      title: input.title,
      summary: input.summary,
      content: input.content,
      chordsUsed: input.chordsUsed,
      vexflowExample: input.vexflowExample,
      sortOrder: 0,
    })
    .returning();

  return {
    storageMode: "neon",
    lesson: {
      id: row.id,
      courseId: row.courseId,
      title: row.title,
      summary: row.summary,
      content: row.content,
      chordsUsed: Array.isArray(row.chordsUsed) ? row.chordsUsed : [],
      vexflowExample: row.vexflowExample ?? null,
      sortOrder: row.sortOrder,
    },
  };
}

export async function deleteLesson(
  lessonId: number
): Promise<{ storageMode: "neon" | "demo" }> {
  if (!isNeonConfigured()) {
    demoStore = demoStore.map((c) => ({
      ...c,
      lessons: c.lessons.filter((l) => l.id !== lessonId),
    }));
    return { storageMode: "demo" };
  }

  const db = getDb();
  await db.delete(lessons).where(eq(lessons.id, lessonId));
  return { storageMode: "neon" };
}
