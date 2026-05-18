import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../middleware/auth";
import { broadcast } from "../websocket";

const router = Router();
const prisma = new PrismaClient();

// 1. Get message history for a lead (by phone number)
router.get("/:phone", authenticateToken, async (req: any, res: Response) => {
  const { phone } = req.params;

  try {
    const messages = await prisma.message.findMany({
      where: { leadPhone: phone },
      orderBy: { timestamp: "asc" },
    });
    return res.json(messages);
  } catch (error) {
    console.error("Fetch messages error:", error);
    return res.status(500).json({ error: "An error occurred fetching message history." });
  }
});

// 2. Counselor manually sends a message (e.g. human takeover)
router.post("/", authenticateToken, async (req: any, res: Response) => {
  const { leadPhone, content } = req.body;

  if (!leadPhone || !content) {
    return res.status(400).json({ error: "leadPhone and content are required" });
  }

  try {
    const message = await prisma.message.create({
      data: {
        leadPhone,
        content,
        senderType: "USER",
        isAiGenerated: false,
      },
    });

    // Notify all connected dashboards
    broadcast("MESSAGE_RECEIVED", message);

    return res.status(201).json(message);
  } catch (error) {
    console.error("Send message error:", error);
    return res.status(500).json({ error: "An error occurred sending the message." });
  }
});

export default router;
