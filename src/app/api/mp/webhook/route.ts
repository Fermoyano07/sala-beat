import { NextRequest, NextResponse } from "next/server";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { supabaseAdmin } from "@/lib/supabaseClient";

const mpAccessToken = process.env.MP_ACCESS_TOKEN;
const webhookSecret = process.env.MP_WEBHOOK_SECRET;

if (!mpAccessToken) {
  throw new Error("Falta MP_ACCESS_TOKEN en variables de entorno");
}

if (!webhookSecret) {
  console.warn("MP_WEBHOOK_SECRET no está configurado. El webhook no validará la firma.");
}

// Cliente de MercadoPago (SDK v2)
const mpClient = new MercadoPagoConfig({
  accessToken: mpAccessToken
});

export async function POST(req: NextRequest) {
  const topic = req.nextUrl.searchParams.get("topic") ?? req.nextUrl.searchParams.get("type");
  const id = req.nextUrl.searchParams.get("id") ?? req.nextUrl.searchParams.get("data.id");

  if (!topic || !id) {
    return NextResponse.json({ message: "Webhook inválido" }, { status: 400 });
  }

  if (webhookSecret) {
    const signature = req.headers.get("x-webhook-signature") ?? "";
    if (!signature.includes(webhookSecret)) {
      console.warn("Firma de webhook inválida");
      return NextResponse.json({ message: "Firma inválida" }, { status: 401 });
    }
  }

  if (topic !== "payment") {
    return NextResponse.json({ received: true });
  }

  try {
    const paymentClient = new Payment(mpClient);
    const paymentData: any = await paymentClient.get({ id: String(id) });

    const status = paymentData.status as string;
    const preferenceId = paymentData.metadata?.preference_id ?? paymentData.order?.id;

    if (!preferenceId) {
      console.error("No se encontró preference_id en el pago");
      return NextResponse.json({ message: "Sin preference_id" }, { status: 400 });
    }

    const { data: reserva, error: reservaError } = await supabaseAdmin
      .from("reservas")
      .select("id, slot_id, estado")
      .eq("mp_preference_id", preferenceId)
      .maybeSingle();

    if (reservaError) {
      console.error(reservaError);
      return NextResponse.json({ message: "Error buscando la reserva" }, { status: 500 });
    }

    if (!reserva) {
      console.error("Reserva no encontrada para preference_id", preferenceId);
      return NextResponse.json({ message: "Reserva no encontrada" }, { status: 404 });
    }

    const nuevoEstado =
      status === "approved" ? "pagado" : status === "rejected" ? "cancelado" : "pendiente";

    const { error: updateError } = await supabaseAdmin
      .from("reservas")
      .update({
        estado: nuevoEstado,
        mp_payment_id: String(paymentData.id)
      })
      .eq("id", reserva.id);

    if (updateError) {
      console.error(updateError);
      return NextResponse.json({ message: "Error actualizando la reserva" }, { status: 500 });
    }

    if (nuevoEstado === "pagado") {
      const { error: slotError } = await supabaseAdmin
        .from("slots")
        .update({ disponible: false })
        .eq("id", reserva.slot_id);

      if (slotError) {
        console.error(slotError);
      }
    }

    return NextResponse.json({ received: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: "Error procesando webhook" }, { status: 500 });
  }
}

