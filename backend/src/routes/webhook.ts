import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { broadcast } from "../websocket";
import { processAiResponse } from "../services/ai";

const router = Router();
const prisma = new PrismaClient();

// In-memory set for Counselor Active Takeovers (phone numbers where AI is deactivated)
const counselorActivePhones = new Set<string>();

// 1. WhatsApp Webhook Verification (GET)
router.get("/whatsapp", (req: any, res: Response) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || "whatbot-token-12345";

  if (mode && token) {
    if (mode === "subscribe" && token === VERIFY_TOKEN) {
      console.log("Meta WhatsApp Webhook Verified!");
      return res.status(200).send(challenge);
    } else {
      return res.status(403).sendStatus(403);
    }
  }
  return res.sendStatus(400);
});

// 2. WhatsApp Webhook Event Handler (POST) - Actual Meta WhatsApp Cloud API Integration
router.post("/whatsapp", async (req: any, res: Response) => {
  const body = req.body;

  try {
    // Check if it's a WhatsApp message payload
    if (body.object && body.entry && body.entry[0].changes && body.entry[0].changes[0].value.messages) {
      const messageData = body.entry[0].changes[0].value.messages[0];
      const phone = "+" + messageData.from; // Sender phone number
      const text = messageData.text?.body || "";
      const contactName = body.entry[0].changes[0].value.contacts?.[0]?.profile?.name || "WhatsApp User";

      if (!text) return res.sendStatus(200);

      console.log(`WhatsApp message received from ${phone}: "${text}"`);

      // A. Save student message
      const studentMessage = await prisma.message.create({
        data: {
          leadPhone: phone,
          content: text,
          senderType: "LEAD",
          isAiGenerated: false
        }
      });

      // B. Broadcast to Dashboard
      broadcast("MESSAGE_RECEIVED", studentMessage);

      // C. Update lead name if anonymous
      let lead = await prisma.lead.findUnique({ where: { phone } });
      if (!lead) {
        lead = await prisma.lead.create({
          data: {
            name: contactName,
            phone,
            status: "NEW",
            source: "WHATSAPP"
          }
        });
        broadcast("LEAD_CREATED", lead);
      } else if (lead.name === "Anonymous Student") {
        lead = await prisma.lead.update({
          where: { id: lead.id },
          data: { name: contactName }
        });
        broadcast("LEAD_UPDATED", lead);
      }

      // D. Check AI Takeover Status
      if (counselorActivePhones.has(phone)) {
        console.log(`Counselor takeover active for ${phone}. Suppressing AI response.`);
        return res.sendStatus(200);
      }

      // E. Generate AI response
      const { reply, leadUpdated } = await processAiResponse(phone, text);

      // F. Save AI message
      const aiMessage = await prisma.message.create({
        data: {
          leadPhone: phone,
          content: reply,
          senderType: "AI",
          isAiGenerated: true
        }
      });

      // G. Broadcast AI message
      broadcast("MESSAGE_RECEIVED", aiMessage);

      if (leadUpdated) {
        const updatedLead = await prisma.lead.findUnique({
          where: { phone },
          include: { interestedCourse: true }
        });
        broadcast("LEAD_UPDATED", updatedLead);
      }
    }
    return res.sendStatus(200);
  } catch (error) {
    console.error("Webhook processing error:", error);
    return res.status(500).sendStatus(500);
  }
});

// 3. Mock WhatsApp Simulator Endpoint (POST) - Emulates exactly the Webhook behavior
router.post("/simulate", async (req: any, res: Response) => {
  const { phone, message, name } = req.body;

  if (!phone || !message) {
    return res.status(400).json({ error: "Phone and message are required" });
  }

  try {
    console.log(`[Simulator] Message from ${phone} (${name || "Unknown"}): "${message}"`);

    // A. Save student message
    const studentMessage = await prisma.message.create({
      data: {
        leadPhone: phone,
        content: message,
        senderType: "LEAD",
        isAiGenerated: false
      }
    });

    // B. Broadcast to Dashboard
    broadcast("MESSAGE_RECEIVED", studentMessage);

    // C. Check or create Lead
    let lead = await prisma.lead.findUnique({
      where: { phone },
      include: { interestedCourse: true }
    });

    if (!lead) {
      lead = await prisma.lead.create({
        data: {
          name: name || "Anonymous Student",
          phone,
          status: "NEW",
          source: "WHATSAPP"
        },
        include: { interestedCourse: true }
      });
      broadcast("LEAD_CREATED", lead);
    } else if (name && lead.name === "Anonymous Student") {
      lead = await prisma.lead.update({
        where: { id: lead.id },
        data: { name },
        include: { interestedCourse: true }
      });
      broadcast("LEAD_UPDATED", lead);
    }

    // D. Check AI Takeover Status
    if (counselorActivePhones.has(phone)) {
      console.log(`[Simulator] Counselor takeover active for ${phone}. AI is bypassed.`);
      return res.json({
        success: true,
        message: "Message processed. AI is suppressed due to Counselor Takeover.",
        aiReplied: false
      });
    }

    // E. Run AI Agent
    const { reply, leadUpdated } = await processAiResponse(phone, message);

    // F. Save AI Message
    const aiMessage = await prisma.message.create({
      data: {
        leadPhone: phone,
        content: reply,
        senderType: "AI",
        isAiGenerated: true
      }
    });

    // G. Broadcast AI Message
    broadcast("MESSAGE_RECEIVED", aiMessage);

    if (leadUpdated) {
      const updatedLead = await prisma.lead.findUnique({
        where: { phone },
        include: { interestedCourse: true }
      });
      broadcast("LEAD_UPDATED", updatedLead);
    }

    return res.json({
      success: true,
      message: "Message processed and AI replied",
      aiReplied: true,
      reply
    });
  } catch (error) {
    console.error("Simulation error:", error);
    return res.status(500).json({ error: "An error occurred during message simulation." });
  }
});

// 4. Toggle AI Takeover Status (POST)
router.post("/takeover", async (req: any, res: Response) => {
  const { phone, active } = req.body;

  if (!phone) {
    return res.status(400).json({ error: "Phone number is required" });
  }

  if (active) {
    counselorActivePhones.add(phone);
    console.log(`Human Handoff ENABLED (AI OFF) for ${phone}`);
  } else {
    counselorActivePhones.delete(phone);
    console.log(`AI Agent RE-ENABLED (Human Handoff OFF) for ${phone}`);
  }

  broadcast("TAKEOVER_UPDATED", { phone, takeoverActive: active });

  return res.json({ success: true, phone, takeoverActive: active });
});

// 5. Get AI Takeover Status for a list of phones (POST)
router.post("/takeover/status", (req: any, res: Response) => {
  const { phones } = req.body;

  if (!phones || !Array.isArray(phones)) {
    return res.status(400).json({ error: "phones array is required" });
  }

  const statusMap: Record<string, boolean> = {};
  for (const phone of phones) {
    statusMap[phone] = counselorActivePhones.has(phone);
  }

  return res.json(statusMap);
});

export default router;
