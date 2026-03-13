import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseClient";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const equipoId = searchParams.get("equipoId");
  const fecha = searchParams.get("fecha");

  if (!equipoId || !fecha) {
    return NextResponse.json({ message: "Falta equipoId o fecha" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("slots")
    .select("id, fecha, hora_inicio, hora_fin, disponible")
    .eq("equipo_id", equipoId)
    .eq("fecha", fecha)
    .order("hora_inicio", { ascending: true });

  if (error) {
    console.error(error);
    return NextResponse.json({ message: "Error cargando slots" }, { status: 500 });
  }

  return NextResponse.json({ slots: data ?? [] });
}

