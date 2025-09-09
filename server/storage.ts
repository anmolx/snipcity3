import { 
  users, 
  issues, 
  comments, 
  issueUpdates,
  type User, 
  type InsertUser, 
  type Issue, 
  type InsertIssue,
  type IssueWithReporter,
  type Comment,
  type InsertComment,
  type IssueUpdate,
  type InsertIssueUpdate
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, sql, count } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Issues
  getIssue(id: string): Promise<IssueWithReporter | undefined>;
  getIssues(filters?: {
    status?: string;
    category?: string;
    reporterId?: string;
    limit?: number;
    offset?: number;
  }): Promise<IssueWithReporter[]>;
  createIssue(issue: InsertIssue): Promise<Issue>;
  updateIssue(id: string, updates: Partial<Issue>): Promise<Issue | undefined>;
  deleteIssue(id: string): Promise<boolean>;
  upvoteIssue(issueId: string, userId: string): Promise<boolean>;
  
  // Comments
  createComment(comment: InsertComment): Promise<Comment>;
  getIssueComments(issueId: string): Promise<(Comment & { user: User })[]>;
  
  // Issue Updates
  createIssueUpdate(update: InsertIssueUpdate): Promise<IssueUpdate>;
  
  // Statistics
  getStats(): Promise<{
    totalIssues: number;
    resolvedIssues: number;
    avgResolutionDays: number;
    totalUsers: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getIssue(id: string): Promise<IssueWithReporter | undefined> {
    const [issue] = await db
      .select()
      .from(issues)
      .leftJoin(users, eq(issues.reporterId, users.id))
      .where(eq(issues.id, id));

    if (!issue) return undefined;

    const issueComments = await this.getIssueComments(id);
    const issueUpdatesData = await db
      .select()
      .from(issueUpdates)
      .leftJoin(users, eq(issueUpdates.userId, users.id))
      .where(eq(issueUpdates.issueId, id))
      .orderBy(desc(issueUpdates.createdAt));

    return {
      ...issue.issues,
      reporter: issue.users!,
      comments: issueComments,
      updates: issueUpdatesData.map(u => ({
        ...u.issue_updates,
        user: u.users!
      }))
    };
  }

  async getIssues(filters?: {
    status?: string;
    category?: string;
    reporterId?: string;
    limit?: number;
    offset?: number;
  }): Promise<IssueWithReporter[]> {
    let conditions = [eq(issues.isPublic, true)];
    
    if (filters?.status) {
      conditions.push(eq(issues.status, filters.status));
    }
    
    if (filters?.category) {
      conditions.push(eq(issues.category, filters.category));
    }
    
    if (filters?.reporterId) {
      conditions.push(eq(issues.reporterId, filters.reporterId));
    }

    let query = db
      .select()
      .from(issues)
      .leftJoin(users, eq(issues.reporterId, users.id))
      .where(and(...conditions))
      .orderBy(desc(issues.createdAt));

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    
    if (filters?.offset) {
      query = query.offset(filters.offset);
    }

    const results = await query;

    // Get comments and updates for each issue
    const issuesWithDetails = await Promise.all(
      results.map(async (result) => {
        const issueComments = await this.getIssueComments(result.issues.id);
        const issueUpdatesData = await db
          .select()
          .from(issueUpdates)
          .leftJoin(users, eq(issueUpdates.userId, users.id))
          .where(eq(issueUpdates.issueId, result.issues.id))
          .orderBy(desc(issueUpdates.createdAt));

        return {
          ...result.issues,
          reporter: result.users!,
          comments: issueComments,
          updates: issueUpdatesData.map(u => ({
            ...u.issue_updates,
            user: u.users!
          }))
        };
      })
    );

    return issuesWithDetails;
  }

  async createIssue(issue: InsertIssue): Promise<Issue> {
    const [createdIssue] = await db
      .insert(issues)
      .values([issue])
      .returning();
    return createdIssue;
  }

  async updateIssue(id: string, updates: Partial<Issue>): Promise<Issue | undefined> {
    const [updatedIssue] = await db
      .update(issues)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(issues.id, id))
      .returning();
    return updatedIssue || undefined;
  }

  async deleteIssue(id: string): Promise<boolean> {
    const result = await db.delete(issues).where(eq(issues.id, id));
    return (result.rowCount || 0) > 0;
  }

  async upvoteIssue(issueId: string, userId: string): Promise<boolean> {
    const [issue] = await db.select().from(issues).where(eq(issues.id, issueId));
    if (!issue) return false;

    const currentUpvotes = issue.upvotes || [];
    const hasUpvoted = currentUpvotes.includes(userId);
    
    let newUpvotes;
    if (hasUpvoted) {
      newUpvotes = currentUpvotes.filter(id => id !== userId);
    } else {
      newUpvotes = [...currentUpvotes, userId];
    }

    await db
      .update(issues)
      .set({ upvotes: newUpvotes })
      .where(eq(issues.id, issueId));

    return !hasUpvoted;
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [createdComment] = await db
      .insert(comments)
      .values(comment)
      .returning();
    return createdComment;
  }

  async getIssueComments(issueId: string): Promise<(Comment & { user: User })[]> {
    const results = await db
      .select()
      .from(comments)
      .leftJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.issueId, issueId))
      .orderBy(desc(comments.createdAt));

    return results.map(result => ({
      ...result.comments,
      user: result.users!
    }));
  }

  async createIssueUpdate(update: InsertIssueUpdate): Promise<IssueUpdate> {
    const [createdUpdate] = await db
      .insert(issueUpdates)
      .values(update)
      .returning();
    return createdUpdate;
  }

  async getStats(): Promise<{
    totalIssues: number;
    resolvedIssues: number;
    avgResolutionDays: number;
    totalUsers: number;
  }> {
    const [totalIssuesResult] = await db
      .select({ count: count() })
      .from(issues);

    const [resolvedIssuesResult] = await db
      .select({ count: count() })
      .from(issues)
      .where(eq(issues.status, 'resolved'));

    const [totalUsersResult] = await db
      .select({ count: count() })
      .from(users);

    // Calculate average resolution days
    const [avgDaysResult] = await db
      .select({
        avgDays: sql<number>`AVG(EXTRACT(DAY FROM (resolved_at - created_at)))`
      })
      .from(issues)
      .where(and(
        eq(issues.status, 'resolved'),
        sql`resolved_at IS NOT NULL`
      ));

    return {
      totalIssues: totalIssuesResult.count,
      resolvedIssues: resolvedIssuesResult.count,
      avgResolutionDays: Math.round(avgDaysResult.avgDays || 0),
      totalUsers: totalUsersResult.count
    };
  }
}

export const storage = new DatabaseStorage();
