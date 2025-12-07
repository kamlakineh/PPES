import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";

export async function POST(req) {
  try {
    const { userId } = await req.json();

    if (!userId) return new Response(JSON.stringify({ error: "Missing userId" }), { status: 400 });

    // ✅ Find user
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });

    // ✅ Generate random 8-character password
    const newPassword = Math.random().toString(36).slice(-8);

    // ✅ Hash new password
    const passwordHash = await bcrypt.hash(newPassword, 10);

    // ✅ Update user password in DB
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    // ✅ Send new password via email
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Admin" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Your Password Has Been Reset",
      html: `
        <h2>Hello ${user.name},</h2>
        <p>Your password has been reset by the admin.</p>
        <p><strong>New Password:</strong> ${newPassword}</p>
        <br/>
        <p>Please keep it safe.</p>
      `,
    });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (err) {
    console.error("Reset password error", err);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
  }
}
