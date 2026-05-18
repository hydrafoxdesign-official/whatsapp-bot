import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../middleware/auth";
import { broadcast } from "../websocket";

const router = Router();
const prisma = new PrismaClient();

// 1. Get all leads (with interested course details)
router.get("/", authenticateToken, async (req: any, res: Response) => {
  try {
    const leads = await prisma.lead.findMany({
      include: {
        interestedCourse: true,
        assignedCounselor: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return res.json(leads);
  } catch (error) {
    console.error("Fetch leads error:", error);
    return res.status(500).json({ error: "An error occurred fetching leads." });
  }
});

// 2. Create lead manually
router.post("/", authenticateToken, async (req: any, res: Response) => {
  const { name, phone, interestedCourseId, status, source, assignedCounselorId } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ error: "Name and phone number are required" });
  }

  try {
    // Check if phone number already exists
    const existingLead = await prisma.lead.findUnique({ where: { phone } });
    if (existingLead) {
      return res.status(400).json({ error: "A lead with this phone number already exists" });
    }

    const lead = await prisma.lead.create({
      data: {
        name,
        phone,
        interestedCourseId: interestedCourseId || null,
        status: status || "NEW",
        source: source || "MANUAL",
        assignedCounselorId: assignedCounselorId || null,
      },
      include: {
        interestedCourse: true,
      },
    });

    broadcast("LEAD_CREATED", lead);

    return res.status(201).json(lead);
  } catch (error) {
    console.error("Create lead error:", error);
    return res.status(500).json({ error: "An error occurred creating lead." });
  }
});

// 3. Update lead (e.g., status drag and drop)
router.put("/:id", authenticateToken, async (req: any, res: Response) => {
  const { id } = req.params;
  const { name, phone, interestedCourseId, status, source, assignedCounselorId } = req.body;

  try {
    const lead = await prisma.lead.update({
      where: { id },
      data: {
        name,
        phone,
        interestedCourseId,
        status,
        source,
        assignedCounselorId,
      },
      include: {
        interestedCourse: true,
        assignedCounselor: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    broadcast("LEAD_UPDATED", lead);

    return res.json(lead);
  } catch (error) {
    console.error("Update lead error:", error);
    return res.status(500).json({ error: "An error occurred updating lead." });
  }
});

// 4. Delete lead
router.delete("/:id", authenticateToken, async (req: any, res: Response) => {
  const { id } = req.params;

  try {
    const deletedLead = await prisma.lead.delete({
      where: { id },
    });

    broadcast("LEAD_DELETED", { id });

    return res.json({ message: "Lead deleted successfully", lead: deletedLead });
  } catch (error) {
    console.error("Delete lead error:", error);
    return res.status(500).json({ error: "An error occurred deleting lead." });
  }
});

export default router;
