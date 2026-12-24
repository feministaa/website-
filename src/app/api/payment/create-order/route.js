import { NextResponse } from "next/server";
import { razorpayClient } from "@/lib/razorpay";
import { CHECKOUT_RULES, checkForm } from "@/lib/validate";

export const runtime = "nodejs";

export async function POST(request) {
  const body = await request.json();
  const amount = Number(body?.amount);

  if (!amount || amount <= 0) {
    return NextResponse.json({ error: "Invalid amount." }, { status: 400 });
  }

  // Checked here, before any money moves: once a payment is taken the order must always be saved.
  const problem = Object.values(checkForm(CHECKOUT_RULES, body.customer))[0];
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  const order = await razorpayClient().orders.create({
    amount: Math.round(amount * 100), // paise
    currency: "INR",
    receipt: `fem_${Date.now()}`,
  });

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
}
