import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertIssueSchema, insertCommentSchema, insertUserSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import { z } from "zod";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Statistics endpoint
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Get all issues with optional filters
  app.get("/api/issues", async (req, res) => {
    try {
      const { status, category, limit = "20", offset = "0" } = req.query;
      
      const filters = {
        status: status as string,
        category: category as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      };

      const issues = await storage.getIssues(filters);
      res.json(issues);
    } catch (error) {
      console.error("Error fetching issues:", error);
      res.status(500).json({ message: "Failed to fetch issues" });
    }
  });

  // Get single issue by ID
  app.get("/api/issues/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const issue = await storage.getIssue(id);
      
      if (!issue) {
        return res.status(404).json({ message: "Issue not found" });
      }
      
      res.json(issue);
    } catch (error) {
      console.error("Error fetching issue:", error);
      res.status(500).json({ message: "Failed to fetch issue" });
    }
  });

  // Create new issue with image upload
  app.post("/api/issues", upload.single('image'), async (req, res) => {
    try {
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
      
      const issueData = {
        ...req.body,
        imageUrl,
        latitude: parseFloat(req.body.latitude),
        longitude: parseFloat(req.body.longitude)
      };

      const validatedData = insertIssueSchema.parse(issueData);
      const issue = await storage.createIssue(validatedData);
      
      res.status(201).json(issue);
    } catch (error) {
      console.error("Error creating issue:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create issue" });
    }
  });

  // Update issue status (admin only)
  app.patch("/api/issues/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { status, assignedTo, message } = req.body;
      
      const updates: any = {};
      if (status) updates.status = status;
      if (assignedTo) updates.assignedTo = assignedTo;
      if (status === 'resolved') updates.resolvedAt = new Date();
      
      const updatedIssue = await storage.updateIssue(id, updates);
      
      if (!updatedIssue) {
        return res.status(404).json({ message: "Issue not found" });
      }

      // Create issue update record
      if (message || status) {
        await storage.createIssueUpdate({
          issueId: id,
          userId: req.body.userId || 'system',
          previousStatus: req.body.previousStatus,
          newStatus: status,
          message
        });
      }
      
      res.json(updatedIssue);
    } catch (error) {
      console.error("Error updating issue:", error);
      res.status(500).json({ message: "Failed to update issue" });
    }
  });

  // Upvote/downvote issue
  app.post("/api/issues/:id/upvote", async (req, res) => {
    try {
      const { id } = req.params;
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }
      
      const upvoted = await storage.upvoteIssue(id, userId);
      res.json({ upvoted });
    } catch (error) {
      console.error("Error upvoting issue:", error);
      res.status(500).json({ message: "Failed to upvote issue" });
    }
  });

  // Create comment on issue
  app.post("/api/issues/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;
      const commentData = {
        ...req.body,
        issueId: id
      };
      
      const validatedData = insertCommentSchema.parse(commentData);
      const comment = await storage.createComment(validatedData);
      
      res.status(201).json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Get comments for an issue
  app.get("/api/issues/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;
      const comments = await storage.getIssueComments(id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  // User registration
  app.post("/api/users/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists" });
      }
      
      const user = await storage.createUser(validatedData);
      
      // Don't return password
      const { password, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  // User login
  app.post("/api/users/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Don't return password
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error during login:", error);
      res.status(500).json({ message: "Failed to login" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', express.static('uploads'));

  const httpServer = createServer(app);
  return httpServer;
}
