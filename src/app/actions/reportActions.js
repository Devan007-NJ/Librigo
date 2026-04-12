"use server";

import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

const prisma = new PrismaClient();

export async function createReport(formData) {
  const session = await auth();
  if (!session || !session.user) {
    return { success: false, error: "Must be logged in to report an issue." };
  }

  const { title, type, location, severity } = formData;

  try {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) return { success: false, error: "User record not found." };

    const report = await prisma.report.create({
      data: {
        title,
        type,
        location,
        severity: severity || "Medium",
        reporterId: user.id,
        status: "open"
      }
    });

    revalidatePath("/dashboard");
    revalidatePath("/staff-dashboard");
    return { success: true, reportId: report.id };
  } catch (error) {
    console.error("Failed to create report:", error);
    return { success: false, error: "Failed to submit report. Please try again." };
  }
}

export async function getAllReports() {
  try {
    const reports = await prisma.report.findMany({
      include: { reporter: true },
      orderBy: { createdAt: "desc" }
    });
    return reports;
  } catch (error) {
    console.error("Failed to fetch reports:", error);
    return [];
  }
}

export async function updateReportStatus(reportId, newStatus) {
  try {
    const updated = await prisma.report.update({
      where: { id: reportId },
      data: { status: newStatus }
    });
    revalidatePath("/staff-dashboard");
    return { success: true, report: updated };
  } catch (error) {
    console.error("Failed to update report status:", error);
    return { success: false, error: "Failed to update status." };
  }
}
