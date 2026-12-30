import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { getSession } from "@/lib/auth";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function isAdmin() {
  const session = await getSession();
  if (session?.role !== "admin" || !session.id) return false;
  await connectDB();
  return Boolean(await User.exists({ _id: session.id, role: "admin", isActive: true }));
}

export function unauthorized() {
  return Response.json({ success: false, message: "Admin login required." }, { status: 401 });
}

type Receipt = "bookings" | "inquiries";
const key = new TextEncoder().encode(process.env.AUTH_SECRET!);

// Confirmation pages may read only the record created in this browser.
export async function allowReceipt(kind: Receipt, id: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(id)
    .setAudience(kind)
    .setExpirationTime("1h")
    .sign(key);

  (await cookies()).set("musafir_receipt", token, {
    path: `/api/${kind}/${id}`,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 3600,
  });
}

export async function canReadReceipt(kind: Receipt, id: string) {
  const token = (await cookies()).get("musafir_receipt")?.value;
  if (token) {
    try {
      await jwtVerify(token, key, { algorithms: ["HS256"], audience: kind, subject: id });
      return true;
    } catch {
      // Admin sessions remain valid independently of expired receipts.
    }
  }
  return isAdmin();
}
