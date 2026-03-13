import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseClient";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("equipos")
    .select("id, nombre, marca, modelo, precio_por_hora")
    .eq("activo", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error(error);
    return NextResponse.json({ message: "Error cargando equipos" }, { status: 500 });
  }

  return NextResponse.json({ equipos: data ?? [] });
}

