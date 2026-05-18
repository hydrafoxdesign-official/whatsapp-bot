import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

// 1. Get all courses
router.get("/", async (req: any, res: Response) => {
  try {
    const courses = await prisma.course.findMany({
      orderBy: { title: "asc" },
    });
    return res.json(courses);
  } catch (error) {
    console.error("Fetch courses error:", error);
    return res.status(500).json({ error: "An error occurred fetching courses." });
  }
});

// 2. Create course
router.post("/", authenticateToken, async (req: any, res: Response) => {
  const { title, description, duration, fees, isActive } = req.body;

  if (!title || !duration || fees === undefined) {
    return res.status(400).json({ error: "Title, duration, and fees are required" });
  }

  try {
    const course = await prisma.course.create({
      data: {
        title,
        description: description || "",
        duration,
        fees: Float32Array ? parseFloat(fees) : fees,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return res.status(201).json(course);
  } catch (error) {
    console.error("Create course error:", error);
    return res.status(500).json({ error: "An error occurred creating course." });
  }
});

// 3. Update course
router.put("/:id", authenticateToken, async (req: any, res: Response) => {
  const { id } = req.params;
  const { title, description, duration, fees, isActive } = req.body;

  try {
    const course = await prisma.course.update({
      where: { id },
      data: {
        title,
        description,
        duration,
        fees: fees !== undefined ? parseFloat(fees) : undefined,
        isActive,
      },
    });

    return res.json(course);
  } catch (error) {
    console.error("Update course error:", error);
    return res.status(500).json({ error: "An error occurred updating course." });
  }
});

// 4. Delete course
router.delete("/:id", authenticateToken, async (req: any, res: Response) => {
  const { id } = req.params;

  try {
    const deletedCourse = await prisma.course.delete({
      where: { id },
    });
    return res.json({ message: "Course deleted successfully", course: deletedCourse });
  } catch (error) {
    console.error("Delete course error:", error);
    return res.status(500).json({ error: "An error occurred deleting course." });
  }
});

export default router;
