import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, setAdminSession } from "@/lib/auth";
import { adminLoginSchema } from "@/lib/schemas";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    
    // Check IP rate limit (max 5 failed attempts per 15 minutes)
    const ipLimit = checkRateLimit(`login_ip:${ip}`, {
      windowMs: 15 * 60 * 1000,
      maxAttempts: 5,
    });

    if (!ipLimit.success) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please try again in ${Math.ceil(
            ipLimit.resetInSeconds / 60
          )} minutes.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = adminLoginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    // Check email rate limit
    const emailLimit = checkRateLimit(`login_email:${email}`, {
      windowMs: 15 * 60 * 1000,
      maxAttempts: 5,
    });

    if (!emailLimit.success) {
      return NextResponse.json(
        {
          error: `Too many login attempts for this account. Please wait ${Math.ceil(
            emailLimit.resetInSeconds / 60
          )} minutes before trying again.`,
        },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email address or password." },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid email address or password." },
        { status: 401 }
      );
    }

    // Reset rate limit upon successful login
    resetRateLimit(`login_ip:${ip}`);
    resetRateLimit(`login_email:${email}`);

    await setAdminSession({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    // Log admin login event
    await prisma.auditLog.create({
      data: {
        entityType: "USER",
        entityId: user.id,
        action: "LOGIN",
        performedBy: user.email,
        details: JSON.stringify({ ip, userAgent: req.headers.get("user-agent") || "unknown" }),
      },
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Admin Login Error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred during authentication." },
      { status: 500 }
    );
  }
}
