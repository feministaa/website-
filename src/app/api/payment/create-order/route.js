import { NextResponse } from "next/server";
import { razorpayClient } from "@/lib/razorpay";
import { getProducts } from "@/lib/dataStore";
import { shopProducts } from "@/lib/catalogue";
import { linesToNotes, priceItems } from "@/lib/orderLines";
import { CHECKOUT_RULES, checkForm } from "@/lib/validate";

export const runtime = "nodejs";

export async function POST(request) {
  const body = await request.json();

  // Checked here, before any money moves: once a payment is taken the order must always be saved.
  const problem = Object.values(checkForm(CHECKOUT_RULES, body?.customer))[0];
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  const { lines, total, error } = priceItems(body.items, shopProducts(await getProducts()));
  if (error) return NextResponse.json({ error }, { status: 400 });
  // Never charge a different amount from the one on the Pay button.
  if (total !== Number(body.amount)) {
    return NextResponse.json(
      { error: "Prices have changed since you opened this page. Please refresh it and try again." },
      { status: 409 }
    );
  }

  const order = await razorpayClient().orders.create({
    amount: Math.round(total * 100), // paise
    currency: "INR",
    receipt: `fem_${Date.now()}`,
    notes: linesToNotes(lines),
  });

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
}
