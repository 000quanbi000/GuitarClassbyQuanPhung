import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export type UserRole = "teacher" | "student";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").$type<UserRole>().notNull().default("student"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type UserRow = typeof users.$inferSelect;

export interface VexFlowExampleData {
  title: string;
  timeSignature: string;
  tempoBpm?: number;
  /**
   * Teacher-friendly tab notation string.
   * Each token is either a single note `string/fret:duration` (e.g. `6/5:q`)
   * or a chord `(string/fret string/fret):duration` (e.g. `(6/0 5/2 4/2):h`).
   * Durations: w (whole), h (half), q (quarter), 8 (eighth).
   */
  notation: string;
}

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  level: text("level").notNull().default("Cơ bản"),
  description: text("description").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  summary: text("summary").notNull().default(""),
  content: text("content").notNull().default(""),
  chordsUsed: jsonb("chords_used").$type<string[]>().notNull().default([]),
  vexflowExample: jsonb("vexflow_example").$type<VexFlowExampleData | null>(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type CourseRow = typeof courses.$inferSelect;
export type LessonRow = typeof lessons.$inferSelect;
