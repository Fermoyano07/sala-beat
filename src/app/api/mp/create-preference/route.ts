import { NextRequest, NextResponse } from "next/server";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { supabaseAdmin } from "@/lib/supabaseClient";

const mpAccessToken = process.env.MP_ACCESS_TOKEN;
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

if (!mpAccessToken) {
  throw new Error("Falta MP_ACCESS_TOKEN en variables de entorno");
}

if (!baseUrl) {
  throw new Error("Falta NEXT_PUBLIC_BASE_URL en variables de entorno");
}

// Cliente de MercadoPago (SDK v2)
const mpClient = new MercadoPagoConfig({
  accessToken: mpAccessToken
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { equipoId, slotId, clienteNombre, clienteEmail, clienteTelefono } = body ?? {};

  if (!equipoId || !slotId || !clienteNombre || !clienteEmail || !clienteTelefono) {
    return NextResponse.json(
      { message: "Faltan datos para crear la reserva" },
      { status: 400 }
    );
  }

  const { data: slot, error: slotError } = await supabaseAdmin
    .from("slots")
    .select("id, fecha, hora_inicio, hora_fin, disponible, equipo_id")
    .eq("id", slotId)
    .eq("equipo_id", equipoId)
    .maybeSingle();

  if (slotError) {
    console.error(slotError);
    return NextResponse.json({ message: "Error verificando la disponibilidad" }, { status: 500 });
  }

  if (!slot || !slot.disponible) {
    return NextResponse.json(
      { message: "El horario ya no está disponible. Actualizá la página." },
      { status: 409 }
    );
  }

  const { data: equipo, error: equipoError } = await supabaseAdmin
    .from("equipos")
    .select("id, nombre, marca, modelo, precio_por_hora")
    .eq("id", equipoId)
    .maybeSingle();

  if (equipoError || !equipo) {
    console.error(equipoError);
    return NextResponse.json({ message: "Error obteniendo el equipo" }, { status: 500 });
  }

  const montoTotal = Number(equipo.precio_por_hora);

  try {
    const preferenceClient = new Preference(mpClient);
    // @ts-ignore: el tipo del SDK de MercadoPago v2 no refleja exactamente la forma real de la respuesta
    const preference = await preferenceClient.create({
      body: {
        items: [
          {
            id: `reserva-${equipo.id}-${slot.id}`,
            title: `Reserva ${equipo.nombre} - ${slot.fecha} ${slot.hora_inicio.slice(0, 5)}`,
            quantity: 1,
            unit_price: montoTotal
          }
        ],
        payer: {
          name: clienteNombre,
          email: clienteEmail
        },
        back_urls: {
          success: `${baseUrl}/confirmacion?status=approved`,
          failure: `${baseUrl}/confirmacion?status=failure`,
          pending: `${baseUrl}/confirmacion?status=pending`
        },
        auto_return: "approved",
        notification_url: `${baseUrl}/api/mp/webhook`,
        metadata: {
          equipo_id: equipoId,
          slot_id: slotId,
          cliente_nombre: clienteNombre,
          cliente_email: clienteEmail,
          cliente_telefono: clienteTelefono
        }
      }
    });

    const { data: reserva, error: reservaError } = await supabaseAdmin
      .from("reservas")
      .insert({
        equipo_id: equipoId,
        slot_id: slotId,
        cliente_nombre: clienteNombre,
        cliente_email: clienteEmail,
        cliente_telefono: clienteTelefono,
        monto_total: montoTotal,
        estado: "pendiente",
        mp_payment_id: null,
        mp_preference_id: preference.id
      })
      .select("id")
      .maybeSingle();

    if (reservaError) {
      console.error(reservaError);
      return NextResponse.json({ message: "Error guardando la reserva" }, { status: 500 });
    }

    return NextResponse.json({
      initPoint: preference.init_point,
      reservationId: reserva?.id
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { message: "Error al crear la preferencia de pago" },
      { status: 500 }
    );
  }
}

