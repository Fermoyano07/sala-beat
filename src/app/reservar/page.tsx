"use client";

import { useEffect, useMemo, useState } from "react";
import { format, addDays } from "date-fns";
import { es } from "date-fns/locale";
import { Card, CardFooter, CardTitle } from "@/components/ui/card";

type Equipo = {
  id: string;
  nombre: string;
  marca: string;
  modelo: string;
  precio_por_hora: number;
};

type Slot = {
  id: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  disponible: boolean;
};

const HOURS = Array.from({ length: 12 }).map((_, i) => 10 + i); // 10 a 21

export default function ReservarPage() {
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedEquipoId, setSelectedEquipoId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/equipos");
        const data = await res.json();
        setEquipos(data.equipos ?? []);
        if (data.equipos?.length) {
          setSelectedEquipoId(data.equipos[0].id);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!selectedEquipoId) return;
    const fetchSlots = async () => {
      try {
        const params = new URLSearchParams({
          equipoId: selectedEquipoId,
          fecha: format(selectedDate, "yyyy-MM-dd")
        });
        const res = await fetch(`/api/slots?${params.toString()}`);
        const data = await res.json();
        setSlots(data.slots ?? []);
      } catch (e) {
        console.error(e);
      }
    };
    fetchSlots();
  }, [selectedEquipoId, selectedDate]);

  const selectedEquipo = useMemo(
    () => equipos.find((e) => e.id === selectedEquipoId),
    [equipos, selectedEquipoId]
  );

  const selectedSlot = useMemo(
    () => slots.find((s) => s.id === selectedSlotId),
    [slots, selectedSlotId]
  );

  const total = useMemo(() => {
    if (!selectedEquipo || !selectedSlot) return 0;
    return selectedEquipo.precio_por_hora;
  }, [selectedEquipo, selectedSlot]);

  const handleCreatePreference = async () => {
    if (!selectedEquipo || !selectedSlot || !nombre || !email || !telefono) {
      setError("Completá todos los datos y elegí un horario disponible.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/mp/create-preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          equipoId: selectedEquipo.id,
          slotId: selectedSlot.id,
          clienteNombre: nombre,
          clienteEmail: email,
          clienteTelefono: telefono
        })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Error al iniciar el pago");
      }
      const data = await res.json();
      if (data.initPoint) {
        window.location.href = data.initPoint;
      } else {
        throw new Error("No se recibió URL de pago");
      }
    } catch (e: any) {
      console.error(e);
      setError(e.message ?? "Ocurrió un error al iniciar el pago.");
      setLoading(false);
    }
  };

  const isSlotAvailable = (hour: number) => {
    const h = `${hour.toString().padStart(2, "0")}:00:00`;
    return slots.some((s) => s.hora_inicio === h && s.disponible);
  };

  const getSlotIdForHour = (hour: number) => {
    const h = `${hour.toString().padStart(2, "0")}:00:00`;
    return slots.find((s) => s.hora_inicio === h && s.disponible)?.id ?? "";
  };

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-[0.25em] text-gray-400">
          Turnero · La Sala del Beat
        </p>
        <h1 className="font-grotesk text-3xl md:text-4xl font-semibold">Reservá tu sesión</h1>
        <p className="text-gray-300 text-sm md:text-base">
          Elegí equipo, día y horario. El pago se realiza con MercadoPago en un paso seguro.
        </p>
      </header>

      <div className="grid lg:grid-cols-[3fr,2fr] gap-8">
        {/* Columna izquierda: selección */}
        <div className="space-y-6">
          <Card>
            <CardTitle>1. Elegí el equipo</CardTitle>
            <select
              value={selectedEquipoId}
              onChange={(e) => {
                setSelectedEquipoId(e.target.value);
                setSelectedSlotId("");
              }}
              className="mt-3 w-full rounded-lg bg-black/50 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:border-neonCyan"
            >
              {equipos.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.nombre} · {eq.marca} {eq.modelo}
                </option>
              ))}
            </select>
          </Card>

          <Card>
            <CardTitle>2. Elegí fecha</CardTitle>
            <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {Array.from({ length: 7 }).map((_, idx) => {
                const d = addDays(new Date(), idx);
                const isSelected =
                  format(d, "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd");
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedDate(d);
                      setSelectedSlotId("");
                    }}
                    className={`min-w-[90px] rounded-xl border px-3 py-2 text-xs flex flex-col items-start gap-0.5 ${
                      isSelected
                        ? "border-neonCyan/80 bg-neonCyan/15"
                        : "border-white/10 bg-black/40 hover:border-neonCyan/60"
                    }`}
                  >
                    <span className="uppercase tracking-wide text-[0.6rem] text-gray-300">
                      {format(d, "EEE", { locale: es })}
                    </span>
                    <span className="font-semibold">
                      {format(d, "d MMM", { locale: es })}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardTitle>3. Elegí horario</CardTitle>
            <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-2">
              {HOURS.map((h) => {
                const available = isSlotAvailable(h);
                const slotId = getSlotIdForHour(h);
                const isSelected = selectedSlotId === slotId;
                return (
                  <button
                    key={h}
                    type="button"
                    disabled={!available}
                    onClick={() => setSelectedSlotId(slotId)}
                    className={`rounded-xl border px-2 py-1.5 text-xs ${
                      !available
                        ? "border-white/5 text-gray-600 cursor-not-allowed bg-black/30"
                        : isSelected
                          ? "border-neonViolet/80 bg-neonViolet/20 text-white"
                          : "border-white/15 bg-black/50 hover:border-neonViolet/60"
                    }`}
                  >
                    {h}:00
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Columna derecha: formulario + resumen */}
        <div className="space-y-6">
          <Card>
            <CardTitle>4. Tus datos</CardTitle>
            <div className="mt-3 space-y-3 text-sm">
              <div>
                <label className="block text-xs text-gray-300 mb-1">Nombre completo</label>
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full rounded-lg bg-black/50 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:border-neonCyan"
                  placeholder="Cómo querés que te llamemos"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-300 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg bg-black/50 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:border-neonCyan"
                  placeholder="mail@ejemplo.com"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-300 mb-1">Teléfono / WhatsApp</label>
                <input
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  className="w-full rounded-lg bg-black/50 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:border-neonCyan"
                  placeholder="+54 9 ..."
                />
              </div>
            </div>
          </Card>

          <Card>
            <CardTitle>Resumen de reserva</CardTitle>
            <div className="mt-3 text-sm space-y-1 text-gray-200">
              <p>
                <span className="text-gray-400">Equipo:</span>{" "}
                {selectedEquipo
                  ? `${selectedEquipo.nombre} · ${selectedEquipo.marca} ${selectedEquipo.modelo}`
                  : "-"}
              </p>
              <p>
                <span className="text-gray-400">Fecha:</span>{" "}
                {selectedSlot
                  ? format(new Date(selectedSlot.fecha), "d 'de' MMMM", { locale: es })
                  : format(selectedDate, "d 'de' MMMM", { locale: es })}
              </p>
              <p>
                <span className="text-gray-400">Horario:</span>{" "}
                {selectedSlot ? selectedSlot.hora_inicio.slice(0, 5) : "-"}
              </p>
              <p className="pt-2 text-base">
                <span className="text-gray-400">Total:</span>{" "}
                <span className="text-neonCyan font-semibold">
                  {total ? `$${total} USD` : "-"}
                </span>
              </p>
            </div>

            {error && (
              <p className="mt-3 text-xs text-red-400 bg-red-500/10 border border-red-500/40 rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <CardFooter>
              <button
                type="button"
                onClick={handleCreatePreference}
                disabled={loading}
                className="btn-neon w-full justify-center text-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Redirigiendo a MercadoPago..." : "Ir a pagar con MercadoPago"}
              </button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
