import { PrismaClient } from "@prisma/client";
import { OpenAI } from "openai";

const prisma = new PrismaClient();
let openai: OpenAI | null = null;

if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

// Helper to find courses
async function getCourseDetails() {
  const courses = await prisma.course.findMany({ where: { isActive: true } });
  return courses.map(c => `- ${c.title} (${c.duration}, Fee: ${c.fees} PKR): ${c.description}`).join("\n");
}

export async function processAiResponse(phone: string, studentMessage: string): Promise<{ reply: string; leadUpdated: boolean }> {
  // 1. Get or create Lead
  let lead = await prisma.lead.findUnique({
    where: { phone },
    include: { interestedCourse: true }
  });

  if (!lead) {
    lead = await prisma.lead.create({
      data: {
        name: "Anonymous Student",
        phone,
        status: "NEW",
        source: "WHATSAPP",
      },
      include: { interestedCourse: true }
    });
  }

  // 2. Fetch recent chat history
  const history = await prisma.message.findMany({
    where: { leadPhone: phone },
    orderBy: { timestamp: "asc" },
    take: 10
  });

  const courseListText = await getCourseDetails();

  let replyText = "";
  let leadUpdated = false;

  // 3. Run AI or Fallback Mock Agent
  if (openai) {
    try {
      console.log("Using OpenAI API for AI Agent...");
      
      const systemPrompt = `You are "WhatBot", a friendly and intelligent academic coaching assistant for our premium High School & Intermediate Coaching Institute.
Your goal is to guide prospective students (from Class 9, 10, 11, and 12) and their parents, answer their syllabus/fees queries, and collect their profile details to qualify them as admissions leads.

We cater specifically to:
- Class 9 & 10 (Matric / Science group preparation)
- Class 11 & 12 (FSc Pre-Engineering & FSc Pre-Medical board preparation)

AVAILABLE TUITION COURSES IN SYSTEM:
${courseListText}

STUDENT CURRENT PROFILE:
- Name: ${lead.name}
- Phone: ${lead.phone}
- Interested Course: ${lead.interestedCourse ? lead.interestedCourse.title : "Not specified"}
- Current Status: ${lead.status}

RULES:
1. Be encouraging, warm, and highly supportive. Talk like an inspiring academic mentor!
2. If you don't know the student's name, politely ask for their name.
3. If they ask about courses, present the details of the coaching courses above.
4. Try to gather: Student Name, Current Class (9, 10, 11, or 12), and Subject/Group interest (Matric, FSc Pre-Engineering, FSc Pre-Medical).
5. Keep answers concise and WhatsApp-friendly (use emojis).
6. CRITICAL: If you extract new details (like their name or interest in a specific class), respond by wrapping a JSON command block at the absolute end of your response inside triple backticks like this:
\`\`\`json
{
  "update": {
    "name": "Extracted Name",
    "courseTitle": "Exact Title of Course"
  }
}
\`\`\`
Only include this JSON block if they literally just provided their name or declared their specific course interest in the current message.
`;

      const messages: any[] = [
        { role: "system", content: systemPrompt },
        ...history.map(msg => ({
          role: msg.senderType === "LEAD" ? "user" : "assistant",
          content: msg.content
        })),
        { role: "user", content: studentMessage }
      ];

      const completion = await openai.chat.completions.create({
        model: "gpt-4-turbo",
        messages,
        temperature: 0.7,
      });

      const responseContent = completion.choices[0]?.message?.content || "";
      
      // Parse JSON commands
      const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
      const match = responseContent.match(jsonRegex);
      
      let finalReply = responseContent.replace(jsonRegex, "").trim();

      if (match) {
        try {
          const command = JSON.parse(match[1]);
          if (command.update) {
            const updateData: any = {};
            if (command.update.name && lead.name === "Anonymous Student") {
              updateData.name = command.update.name;
            }
            if (command.update.courseTitle) {
              const matchedCourse = await prisma.course.findFirst({
                where: {
                  title: {
                    contains: command.update.courseTitle
                  }
                }
              });
              if (matchedCourse) {
                updateData.interestedCourseId = matchedCourse.id;
                updateData.status = "INTERESTED"; // Auto upgrade status
              }
            }

            if (Object.keys(updateData).length > 0) {
              await prisma.lead.update({
                where: { id: lead.id },
                data: updateData
              });
              leadUpdated = true;
            }
          }
        } catch (e) {
          console.error("Failed to parse JSON block from OpenAI response:", e);
        }
      }

      replyText = finalReply;
    } catch (error) {
      console.error("OpenAI API Error, falling back to mock agent:", error);
      openai = null; // Fallback
    }
  }

  // Fallback Mock Agent (Rule-based NLP)
  if (!openai) {
    console.log("Using Mock Fallback Coaching Agent...");
    const msgLower = studentMessage.toLowerCase();
    
    // Simple state/intent tracking based on keywords
    let studentName = lead.name;
    let courseId = lead.interestedCourseId;
    let newStatus = lead.status;

    // A. Parse Name
    const nameKeywords = ["my name is", "i am", "im ", "this is", "mera naam"];
    for (const keyword of nameKeywords) {
      if (msgLower.includes(keyword)) {
        const index = msgLower.indexOf(keyword) + keyword.length;
        const namePart = studentMessage.substring(index).trim().split(/[.,?!]/)[0];
        if (namePart && namePart.length < 30) {
          studentName = namePart;
          leadUpdated = true;
          break;
        }
      }
    }

    // B. Parse Coaching Course interest & answer queries
    let matchedCourseName = "";
    if (msgLower.includes(" 9") || msgLower.includes("9th") || msgLower.includes("ninth") || msgLower.includes("matric 9")) {
      const c = await prisma.course.findFirst({ where: { title: { contains: "Class 9" } } });
      if (c) {
        courseId = c.id;
        matchedCourseName = c.title;
        newStatus = "INTERESTED";
        leadUpdated = true;
      }
    } else if (msgLower.includes("10") || msgLower.includes("10th") || msgLower.includes("tenth") || msgLower.includes("matric 10")) {
      const c = await prisma.course.findFirst({ where: { title: { contains: "Class 10" } } });
      if (c) {
        courseId = c.id;
        matchedCourseName = c.title;
        newStatus = "INTERESTED";
        leadUpdated = true;
      }
    } else if (msgLower.includes("11") || msgLower.includes("11th") || msgLower.includes("first year") || msgLower.includes("1st year") || msgLower.includes("fsc 1")) {
      const isMedical = msgLower.includes("med") || msgLower.includes("bio") || msgLower.includes("doctor");
      const c = await prisma.course.findFirst({
        where: {
          title: {
            contains: isMedical ? "Class 11 - FSc Pre-Medical" : "Class 11 - FSc Pre-Engineering"
          }
        }
      });
      if (c) {
        courseId = c.id;
        matchedCourseName = c.title;
        newStatus = "INTERESTED";
        leadUpdated = true;
      }
    } else if (msgLower.includes("12") || msgLower.includes("12th") || msgLower.includes("second year") || msgLower.includes("2nd year") || msgLower.includes("fsc 2")) {
      const isMedical = msgLower.includes("med") || msgLower.includes("bio") || msgLower.includes("doctor");
      const c = await prisma.course.findFirst({
        where: {
          title: {
            contains: isMedical ? "Class 12 - FSc Pre-Medical" : "Class 12 - FSc Pre-Engineering"
          }
        }
      });
      if (c) {
        courseId = c.id;
        matchedCourseName = c.title;
        newStatus = "INTERESTED";
        leadUpdated = true;
      }
    }

    // Save lead updates
    if (leadUpdated) {
      await prisma.lead.update({
        where: { id: lead.id },
        data: {
          name: studentName,
          interestedCourseId: courseId,
          status: newStatus
        }
      });
    }

    // C. Smart Replies Generator
    if (msgLower.includes("hello") || msgLower.includes("hi") || msgLower.includes("hey") || msgLower.includes("aaoa") || msgLower.includes("assalam") || msgLower.includes("salam")) {
      replyText = `Walaikum Assalam / Hello! 👋 Welcome to WhatBot Coaching! I'm your AI Academic Coach. 🎓 \n\nWe offer specialized coaching classes for Matric (9th, 10th) and Intermediate (11th, 12th - Pre-Engineering & Pre-Medical) to help students score A+ grades in board exams.\n\nMay I know your name, current class, and the subject group you are interested in? 😊`;
    } else if (matchedCourseName) {
      const course = await prisma.course.findUnique({ where: { id: courseId! } });
      replyText = `Excellent choice! 🚀 Hamara **${course?.title}** batch is standard preparation model.\n\n📚 **Duration:** ${course?.duration}\n💰 **Fee:** ${course?.fees} PKR\n✨ **Details:** ${course?.description}\n\nKya main aapka free demo session register karoon? Hum special conceptual workbooks aur weekly board-level testing bhi schedule karte hain! 📅`;
    } else if (msgLower.includes("fee") || msgLower.includes("installment") || msgLower.includes("payment") || msgLower.includes("paisa")) {
      replyText = `Jee bilkul! Hum parents ki sahulat ke liye flexible monthly installment plans offer karte hain taake fees ki stress ke baghair aap apni parhai continue kar sakein. 💸\n\nKya aap details ke liye humare Senior Academic Counselor se baat karna chahenge, ya main aapka registration slot book karoon?`;
    } else if (msgLower.includes("demo") || msgLower.includes("schedule") || msgLower.includes("register") || msgLower.includes("join") || msgLower.includes("class")) {
      // Auto-schedule demo
      await prisma.lead.update({
        where: { id: lead.id },
        data: { status: "DEMO_SCHEDULED" }
      });
      leadUpdated = true;
      replyText = `Mubarak ho! 📅 Maine aapka **Free 3-Day Demo Session** register kar liya hai! Humare senior counselor Zara aapse confirm karne ke liye jaldi call karein ge. \n\nWelcome to the future of conceptual high scores! 🚀🎓`;
    } else {
      replyText = `Thank you for your message! 😊 Main WhatBot Academic Coach hoon. \n\nHum Matric (Class 9, 10) aur Intermediate (Class 11, 12 Science) ke liye high-scoring conceptual tuition batches offer karte hain. \n\nCould you please tell me your current class so I can recommend the perfect batch for you? 🎓`;
    }
  }

  return { reply: replyText, leadUpdated };
}
