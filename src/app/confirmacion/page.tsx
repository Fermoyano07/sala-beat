import { supabaseAdmin } from "@/lib/supabaseClient";
import { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Confirmación de reserva · La Sala del Beat"
};

type Props = {
  searchParams: {
    status?: string;
    reservationId?: string;
  };
};

export default async function ConfirmacionPage({ searchParams }: Props) {
  const status = searchParams.status ?? "pending";
  const reservationId = searchParams.reservationId;

  let reserva: any = null;

  if (reservationId) {
    const { data, error } = await supabaseAdmin
      .from("reservas")
      .select("*, equipos(nombre, marca, modelo)")
      .eq("id", reservationId)
      .maybeSingle();

    if (error) {
      console.error(error);
      throw new Error("Error cargando la reserva");
    }

    if (!data) {
      notFound();
    }

    reserva = data;
  }

  const titleByStatus: Record<string, string> = {
    approved: "¡Reserva confirmada!",
    success: "¡Reserva confirmada!",
    pending: "Pago pendiente",
    failure: "Pago rechazado"
  };

  const textByStatus: Record<string, string> = {
    approved:
      "Tu pago fue aprobado y tu horario quedó reservado. Te enviamos un mail con todos los datos.",
    success:
      "Tu pago fue aprobado y tu horario quedó reservado. Te enviamos un mail con todos los datos.",
    pending:
      "MercadoPago todavía está procesando el pago. Te avisaremos por mail cuando se confirme.",
    failure:
      "El pago fue rechazado o cancelado. Podés volver a intentar desde el turnero cuando quieras."
  };

  const normalizedStatus =
    status === "approved" || status === "success"
      ? "approved"
      : status === "failure"
        ? "failure"
        : status === "pending"
          ? "pending"
          : "pending";

  return (
    <div className="max-w-xl mx-auto mt-10 space-y-6">
      <div className="text-center space-y-3">
        <p className="text-xs uppercase tracking-[0.25em] text-gray-400">
          Estado de tu reserva
        </p>
        <h1 className="font-grotesk text-3xl font-semibold">
          {titleByStatus[normalizedStatus]}
        </h1>
        <p className="text-gray-300 text-sm md:text-base">
          {textByStatus[normalizedStatus]}
        </p>
      </div>

      {reserva && (
        <div className="rounded-2xl border border-neonCyan/40 bg-black/40 p-5 text-sm space-y-2">
          <p className="text-xs text-gray-400 uppercase">Resumen de tu reserva</p>
          <p>
            <span className="text-gray-400">Equipo:</span>{" "}
            {reserva.equipos
              ? `${reserva.equipos.nombre} · ${reserva.equipos.marca} ${reserva.equipos.modelo}`
              : reserva.equipo_id}
          </p>
          <p>
            <span className="text-gray-400">Cliente:</span> {reserva.cliente_nombre}
          </p>
          <p>
            <span className="text-gray-400">Email:</span> {reserva.cliente_email}
          </p>
          <p>
            <span className="text-gray-400">Teléfono:</span> {reserva.cliente_telefono}
          </p>
          <p>
            <span className="text-gray-400">Monto:</span>{" "}
            <span className="text-neonCyan font-semibold">${reserva.monto_total} USD</span>
          </p>
          <p className="text-xs text-gray-400 pt-2">
            Revisá tu correo (incluida la carpeta de spam) por si el mail de confirmación cayó ahí.
          </p>
        </div>
      )}

      <div className="text-center text-xs text-gray-500">
        Si tenés dudas, escribinos por WhatsApp o Instagram. Gracias por elegir La Sala del Beat.
      </div>
    </div>
  );
}
