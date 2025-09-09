import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, boolean, json } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user"), // user, admin, authority
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const issues = pgTable("issues", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // pothole, streetlight, waste, drainage, etc.
  status: text("status").notNull().default("reported"), // reported, in_progress, resolved, closed
  priority: text("priority").notNull().default("medium"), // low, medium, high, critical
  imageUrl: text("image_url"),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  address: text("address").notNull(),
  reporterId: varchar("reporter_id").notNull(),
  assignedTo: varchar("assigned_to"), // authority user id
  isPublic: boolean("is_public").notNull().default(true),
  upvotes: json("upvotes").$type<string[]>().default([]), // array of user ids who upvoted
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  resolvedAt: timestamp("resolved_at"),
});

export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  issueId: varchar("issue_id").notNull(),
  userId: varchar("user_id").notNull(),
  content: text("content").notNull(),
  isOfficial: boolean("is_official").notNull().default(false), // if from authority
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const issueUpdates = pgTable("issue_updates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  issueId: varchar("issue_id").notNull(),
  userId: varchar("user_id").notNull(),
  previousStatus: text("previous_status"),
  newStatus: text("new_status").notNull(),
  message: text("message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  reportedIssues: many(issues, { relationName: "reporter" }),
  assignedIssues: many(issues, { relationName: "assignee" }),
  comments: many(comments),
  updates: many(issueUpdates),
}));

export const issuesRelations = relations(issues, ({ one, many }) => ({
  reporter: one(users, {
    fields: [issues.reporterId],
    references: [users.id],
    relationName: "reporter",
  }),
  assignee: one(users, {
    fields: [issues.assignedTo],
    references: [users.id],
    relationName: "assignee",
  }),
  comments: many(comments),
  updates: many(issueUpdates),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  issue: one(issues, {
    fields: [comments.issueId],
    references: [issues.id],
  }),
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
}));

export const issueUpdatesRelations = relations(issueUpdates, ({ one }) => ({
  issue: one(issues, {
    fields: [issueUpdates.issueId],
    references: [issues.id],
  }),
  user: one(users, {
    fields: [issueUpdates.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertIssueSchema = createInsertSchema(issues).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  resolvedAt: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
});

export const insertIssueUpdateSchema = createInsertSchema(issueUpdates).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Issue = typeof issues.$inferSelect;
export type InsertIssue = z.infer<typeof insertIssueSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type IssueUpdate = typeof issueUpdates.$inferSelect;
export type InsertIssueUpdate = z.infer<typeof insertIssueUpdateSchema>;

// Extended types with relations
export type IssueWithReporter = Issue & {
  reporter: User;
  assignee?: User;
  comments: (Comment & { user: User })[];
  updates: (IssueUpdate & { user: User })[];
};
