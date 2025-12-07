export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import path from "path";
import fs from "fs";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";

export async function POST(request) {
  try {
    const formData = await request.formData();

    const name = formData.get("name")?.toString() || "";
    const email = formData.get("email")?.toString() || "";
    const password = formData.get("password")?.toString() || "";
    const address = formData.get("address")?.toString() || null;
    const phone = formData.get("phone")?.toString() || null;
    const position = formData.get("position")?.toString() || null;
    const directorate = formData.get("directorate")?.toString() || null;
    const team = formData.get("team")?.toString() || null;
    const file = formData.get("image");

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    // ✅ Step 1: Setup Nodemailer
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true, // true = SSL
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Optional: verify connection
    try {
      await transporter.verify();
      console.log("SMTP server is ready to take messages");
    } catch (verifyErr) {
      console.error("SMTP connection failed:", verifyErr);
      return NextResponse.json({ error: "Email server not ready" }, { status: 500 });
    }

    // ✅ Step 2: Send email with user details
    try {
      await transporter.sendMail({
        from: `"Admin" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Your New Account Details",
        html: `
          <h2>Hello ${name},</h2>
          <p>Your account has been created successfully 🎉</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Password:</strong> ${password}</p>
          <br/>
          <p>Please keep this information safe and do not share it.</p>
        `,
      });
      console.log("✅ Email sent to:", email);
    } catch (mailErr) {
      console.error("❌ Email sending failed:", mailErr);
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
    }

    // ✅ Step 3: Save image if provided
    let imageUrl = null;
    if (file && typeof file === "object" && "arrayBuffer" in file) {
      const bytes = Buffer.from(await file.arrayBuffer());
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      await fs.promises.mkdir(uploadsDir, { recursive: true });
      const ext = path.extname(file.name || "").toLowerCase() || ".png";
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
      const filePath = path.join(uploadsDir, fileName);
      await fs.promises.writeFile(filePath, bytes);
      imageUrl = `/uploads/${fileName}`;
    }

    // ✅ Step 4: Hash password & save user
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        imageUrl,
        address,
        phone,
        position,
        directorate,
        team,
        active: true,
        newpassword: true,
      },
    });

    return NextResponse.json(
      { id: user.id, email: user.email, position: user.position },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
