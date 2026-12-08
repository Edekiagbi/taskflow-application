const { z } = require("zod");

const register = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
});
const login = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});
const project = z.object({
  name: z.string().trim().min(1).max(150),
  description: z.string().trim().max(5000).optional(),
});
const task = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
  project_id: z.number().int().positive().nullable().optional(),
  due_date: z.string().nullable().optional(),
});

module.exports = { register, login, project, task };

