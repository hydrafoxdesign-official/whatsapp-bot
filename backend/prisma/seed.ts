import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database with Coaching Center data...");

  // 1. Clean existing data
  await prisma.payment.deleteMany({});
  await prisma.message.deleteMany({});
  await prisma.lead.deleteMany({});
  await prisma.course.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create Users
  const salt = await bcrypt.genSalt(10);
  const adminPasswordHash = await bcrypt.hash("admin123", salt);
  const counselorPasswordHash = await bcrypt.hash("counselor123", salt);

  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@whatbot.com",
      passwordHash: adminPasswordHash,
      role: "SUPER_ADMIN",
    },
  });

  const counselor = await prisma.user.create({
    data: {
      name: "Zara Counselor",
      email: "counselor@whatbot.com",
      passwordHash: counselorPasswordHash,
      role: "COUNSELOR",
    },
  });

  console.log("Users created successfully!");

  // 3. Create Coaching Center Courses for Grades 9, 10, 11, 12
  const courseClass9 = await prisma.course.create({
    data: {
      title: "Class 9 - Matric Science",
      description: "Complete academic preparation for Physics, Chemistry, Mathematics, and Biology/Computer Science. Features board-oriented mock exams, premium conceptual learning worksheets, and parent-teacher meeting follow-ups.",
      duration: "10 Months",
      fees: 12000,
      isActive: true,
    },
  });

  const courseClass10 = await prisma.course.create({
    data: {
      title: "Class 10 - Matric Science",
      description: "Intensive target prep for 10th Board Exams covering Mathematics, Physics, Chemistry, and Biology. Includes 5-year past paper revision sessions and weekly grand tests to ensure A+ grades.",
      duration: "10 Months",
      fees: 12000,
      isActive: true,
    },
  });

  const courseClass11Eng = await prisma.course.create({
    data: {
      title: "Class 11 - FSc Pre-Engineering",
      description: "Rigorous first-year Intermediate preparation covering Mathematics (Algebra, Trigonometry), Physics (Mechanics, Waves), and Chemistry. Ideal for students aiming for top engineering universities (FAST, NUST, UET).",
      duration: "10 Months",
      fees: 15000,
      isActive: true,
    },
  });

  const courseClass11Med = await prisma.course.create({
    data: {
      title: "Class 11 - FSc Pre-Medical",
      description: "Premium coaching for Biology (Anatomy, Botany), Physics, and Chemistry. Deep focus on conceptual notes, diagrams, and board-specific long question practice.",
      duration: "10 Months",
      fees: 15000,
      isActive: true,
    },
  });

  const courseClass12Eng = await prisma.course.create({
    data: {
      title: "Class 12 - FSc Pre-Engineering",
      description: "Comprehensive second-year Intermediate preparation for Calculus, Advanced Electromagnetism, and Inorganic Chemistry. Includes board standard test series and ECAT entry test foundations.",
      duration: "10 Months",
      fees: 18000,
      isActive: true,
    },
  });

  const courseClass12Med = await prisma.course.create({
    data: {
      title: "Class 12 - FSc Pre-Medical",
      description: "Advanced prep in Molecular Biology, Genetics, Organic Chemistry, and Physics. Focused study material, comprehensive mock tests, and MDCAT guidance to achieve excellent Board scores.",
      duration: "10 Months",
      fees: 18000,
      isActive: true,
    },
  });

  console.log("Coaching Courses seeded successfully!");

  // 4. Create Leads (Coaching Students)
  const lead1 = await prisma.lead.create({
    data: {
      name: "Muhammad Ali",
      phone: "+923001234567",
      interestedCourseId: courseClass10.id,
      status: "NEW",
      source: "WHATSAPP",
      assignedCounselorId: counselor.id,
    },
  });

  const lead2 = await prisma.lead.create({
    data: {
      name: "Ayesha Khan",
      phone: "+923129876543",
      interestedCourseId: courseClass12Med.id,
      status: "INTERESTED",
      source: "WHATSAPP",
      assignedCounselorId: counselor.id,
    },
  });

  const lead3 = await prisma.lead.create({
    data: {
      name: "Hamza Sheikh",
      phone: "+923214567890",
      interestedCourseId: courseClass11Eng.id,
      status: "DEMO_SCHEDULED",
      source: "WEB",
      assignedCounselorId: counselor.id,
    },
  });

  const lead4 = await prisma.lead.create({
    data: {
      name: "Sana Fatima",
      phone: "+923337654321",
      interestedCourseId: courseClass9.id,
      status: "CONVERTED",
      source: "MANUAL",
      assignedCounselorId: admin.id,
    },
  });

  console.log("Leads created successfully!");

  // 5. Create Messages
  await prisma.message.createMany({
    data: [
      {
        leadPhone: "+923001234567",
        senderType: "LEAD",
        content: "Salam! Main class 10 Matric ke board preparation tution ke baare me poochhna chahta tha. Classes kb se start hain?",
        timestamp: new Date(Date.now() - 3600000 * 2), // 2 hours ago
        isAiGenerated: false,
      },
      {
        leadPhone: "+923001234567",
        senderType: "AI",
        content: "Walaikum Assalam Muhammad Ali! 👋 WhatBot Coaching me khushamdeed! 🎓 Humara Class 10 Matric Science ka 10-month complete preparation batch next week se start ho raha hai. Isme Physics, Chemistry, Maths, aur Biology cover karwaya jayega. Course fee 12,000 PKR hai. Kya aap isme free demo session book karna chahenge? 😊",
        timestamp: new Date(Date.now() - 3600000 * 1.9),
        isAiGenerated: true,
      },
      {
        leadPhone: "+923001234567",
        senderType: "LEAD",
        content: "Jee demo book kr dein. Kya classes weekend pr bhi hoti hain?",
        timestamp: new Date(Date.now() - 3600000 * 1.5),
        isAiGenerated: false,
      },
      {
        leadPhone: "+923129876543",
        senderType: "LEAD",
        content: "Hello! I am Ayesha. I am currently in 2nd year and want to join Class 12 Pre-Medical batch. Fees kya hai?",
        timestamp: new Date(Date.now() - 3600000 * 3), // 3 hours ago
        isAiGenerated: false,
      },
      {
        leadPhone: "+923129876543",
        senderType: "AI",
        content: "Hi Ayesha Khan! 😊 Welcome to WhatBot Academy! Hamari Class 12 - FSc Pre-Medical batch ki complete course fee 18,000 PKR hai (jisme Biology, Chemistry, aur Physics ki details plus MDCAT base lectures shamil hain). Hum flexible monthly installment plans bhi offer karte hain. Kya main aapke liye demo register karoon? 📚",
        timestamp: new Date(Date.now() - 3600000 * 2.9),
        isAiGenerated: true,
      },
    ],
  });

  console.log("Messages created successfully!");

  // 6. Create Payments
  await prisma.payment.createMany({
    data: [
      {
        leadPhone: "+923337654321", // Sana Fatima
        amount: 6000,
        status: "PAID",
        method: "ONLINE",
        createdAt: new Date(Date.now() - 3600000 * 24 * 3), // 3 days ago
      },
      {
        leadPhone: "+923337654321", // Sana Fatima
        amount: 6000,
        status: "PAID",
        method: "BANK_TRANSFER",
        createdAt: new Date(Date.now() - 3600000 * 24), // 1 day ago
      },
      {
        leadPhone: "+923214567890", // Hamza Sheikh
        amount: 7500,
        status: "PENDING",
        method: "CASH",
        createdAt: new Date(),
      },
    ],
  });

  console.log("Payments created successfully!");
  console.log("Coaching database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
