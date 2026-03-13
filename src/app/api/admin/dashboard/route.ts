import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseClient";

export async function GET() {
  const { data: reservas, error: reservasError } = await supabaseAdmin
    .from("reservas")
    .select(
      `
      id,
      cliente_nombre,
      cliente_email,
      estado,
      slots(fecha, hora_inicio),
      equipos(nombre)
    `
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (reservasError) {
    console.error(reservasError);
    return NextResponse.json({ message: "Error cargando reservas" }, { status: 500 });
  }

  const reservasMapped =
    reservas?.map((r: any) => ({
      id: r.id,
      fecha: r.slots?.fecha,
      hora_inicio: r.slots?.hora_inicio,
      cliente_nombre: r.cliente_nombre,
      cliente_email: r.cliente_email,
      equipo_nombre: r.equipos?.nombre,
      estado: r.estado
    })) ?? [];

  const { data: equipos, error: equiposError } = await supabaseAdmin
    .from("equipos")
    .select("id, nombre, marca, modelo, precio_por_hora, activo")
    .order("created_at", { ascending: true });

  if (equiposError) {
    console.error(equiposError);
    return NextResponse.json({ message: "Error cargando equipos" }, { status: 500 });
  }

  return NextResponse.json({
    reservas: reservasMapped,
    equipos: equipos ?? []
  });
}

