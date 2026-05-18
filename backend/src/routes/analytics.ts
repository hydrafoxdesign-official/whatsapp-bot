import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.get("/", authenticateToken, async (req: any, res: Response) => {
  try {
    // 1. Calculate General Metrics
    const totalLeads = await prisma.lead.count();
    const convertedLeads = await prisma.lead.count({ where: { status: "CONVERTED" } });
    const interestedLeads = await prisma.lead.count({ where: { status: "INTERESTED" } });
    const demoLeads = await prisma.lead.count({ where: { status: "DEMO_SCHEDULED" } });
    const newLeads = await prisma.lead.count({ where: { status: "NEW" } });

    // Conversion rate
    const conversionRate = totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0;

    // Total Revenue (status PAID)
    const paidPayments = await prisma.payment.findMany({
      where: { status: "PAID" },
      select: { amount: true },
    });
    const totalRevenue = paidPayments.reduce((sum, payment) => sum + payment.amount, 0);

    // 2. Lead Distribution by Status (for Recharts Pie/Bar Chart)
    const statusDistribution = [
      { status: "New", count: newLeads, color: "#3B82F6" },
      { status: "Interested", count: interestedLeads, color: "#EAB308" },
      { status: "Demo Scheduled", count: demoLeads, color: "#A855F7" },
      { status: "Converted", count: convertedLeads, color: "#10B981" },
    ];

    // 3. Leads by Course (for Courses distribution chart)
    const courses = await prisma.course.findMany({
      include: {
        _count: {
          select: { leads: true },
        },
      },
    });

    const courseDistribution = courses.map((course) => ({
      name: course.title,
      value: course._count.leads,
    }));

    // 4. Monthly/Weekly Growth Simulation
    // Since we are in local dev, we will provide clean, rich mock growth chart data
    const leadGrowthData = [
      { name: "Week 1", Leads: 5, Converted: 1 },
      { name: "Week 2", Leads: 12, Converted: 3 },
      { name: "Week 3", Leads: 18, Converted: 6 },
      { name: "Week 4", Leads: 25, Converted: 10 },
      { name: "Week 5", Leads: totalLeads, Converted: convertedLeads },
    ];

    return res.json({
      metrics: {
        totalLeads,
        convertedLeads,
        conversionRate: Math.round(conversionRate * 10) / 10,
        totalRevenue,
      },
      statusDistribution,
      courseDistribution,
      leadGrowthData,
    });
  } catch (error) {
    console.error("Fetch analytics error:", error);
    return res.status(500).json({ error: "An error occurred fetching dashboard analytics." });
  }
});

export default router;
