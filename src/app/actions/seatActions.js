"use server";

import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

const prisma = new PrismaClient();

export async function getAvailableSeats() {
  try {
    // Lazy expiration cleanup
    const now = new Date();
    const expiredBookings = await prisma.booking.findMany({
      where: {
        status: { in: ["PENDING", "ACTIVE"] },
        endTime: { lt: now }
      }
    });

    if (expiredBookings.length > 0) {
      for (const booking of expiredBookings) {
        await prisma.$transaction([
          prisma.booking.update({
            where: { id: booking.id },
            data: { status: "EXPIRED" }
          }),
          prisma.seat.update({
            where: { id: booking.seatId },
            data: { status: "AVAILABLE" }
          })
        ]);
      }
    }

    const seats = await prisma.seat.findMany();
    return seats;
  } catch (error) {
    console.error("Failed to fetch seats:", error);
    return [];
  }
}

export async function reserveSeat(seatId) {
  const session = await auth();
  if (!session || !session.user) {
    return { success: false, error: "Must be logged in to reserve a seat." };
  }

  const email = session.user.email;

  try {
    // Basic seat availability check
    const seat = await prisma.seat.findUnique({ where: { id: seatId } });
    if (!seat) return { success: false, error: "Seat not found." };
    if (seat.status !== "AVAILABLE") return { success: false, error: "Seat is already taken." };

    // Find or create User
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { 
        email, 
        name: session.user.name, 
        role: "STUDENT" 
      }
    });

    // Check if user already has an active booking
    const existing = await prisma.booking.findFirst({
      where: {
        userId: user.id,
        status: { in: ["PENDING", "ACTIVE"] }
      }
    });

    if (existing) {
      return { success: false, error: "You already have an active reservation." };
    }

    // Wrap the booking creation and seat update in a Prisma transaction
    const booking = await prisma.$transaction(async (tx) => {
      const updatedSeat = await tx.seat.update({
        where: { id: seatId, status: "AVAILABLE" },
        data: { status: "RESERVED" }
      });

      const newBooking = await tx.booking.create({
        data: {
          userId: user.id,
          seatId: updatedSeat.id,
          endTime: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1 hour from now
          status: "PENDING"
        }
      });
      return newBooking;
    });

    revalidatePath("/seats");
    revalidatePath("/dashboard");
    
    return { success: true, bookingId: booking.id };
  } catch (error) {
    console.error("Failed to reserve seat:", error);
    return { success: false, error: "An unexpected error occurred or the seat was just taken." };
  }
}

export async function getUserBookings() {
  const session = await auth();
  if (!session || !session.user) return [];

  try {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        bookings: {
          where: { status: { in: ["PENDING", "ACTIVE"] } },
          include: { seat: true },
          orderBy: { startTime: 'desc' }
        }
      }
    });

    return user?.bookings || [];
  } catch (error) {
    console.error("Failed to fetch bookings:", error);
    return [];
  }
}

export async function releaseSeat(bookingId) {
  const session = await auth();
  if (!session || !session.user) return { success: false, error: "Not logged in" };

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { user: true }
    });

    if (!booking) return { success: false, error: "Booking not found" };
    if (booking.user.email !== session.user.email) return { success: false, error: "Unauthorized" };

    await prisma.$transaction([
      prisma.booking.update({
        where: { id: bookingId },
        data: { status: "CANCELLED" }
      }),
      prisma.seat.update({
        where: { id: booking.seatId },
        data: { status: "AVAILABLE" }
      })
    ]);

    revalidatePath("/seats");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Failed to release seat:", error);
    return { success: false, error: "Server error" };
  }
}

export async function extendSeat(bookingId, additionalMinutes) {
  const session = await auth();
  if (!session || !session.user) return { success: false, error: "Not logged in" };

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { user: true }
    });

    if (!booking) return { success: false, error: "Booking not found" };
    if (booking.user.email !== session.user.email) return { success: false, error: "Unauthorized" };
    
    if (booking.status !== "PENDING" && booking.status !== "ACTIVE") {
      return { success: false, error: "Booking is no longer active" };
    }

    if (additionalMinutes > 120) {
      return { success: false, error: "Cannot extend more than 2 hours at a time" };
    }

    const newEndTime = new Date(new Date(booking.endTime).getTime() + additionalMinutes * 60 * 1000);

    const totalDurationMs = newEndTime.getTime() - new Date(booking.startTime).getTime();
    if (totalDurationMs > 3.5 * 60 * 60 * 1000) {
      return { success: false, error: "Cannot exceed 3.5 hours total session limit" };
    }

    await prisma.booking.update({
      where: { id: bookingId },
      data: { endTime: newEndTime }
    });

    revalidatePath("/seats");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Failed to extend seat:", error);
    return { success: false, error: "Server error" };
  }
}
