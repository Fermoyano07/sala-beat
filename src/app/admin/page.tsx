"use client";

import { useEffect, useState } from "react";

type Reserva = {
  id: string;
  fecha: string;
  hora_inicio: string;
  cliente_nombre: string;
  cliente_email: string;
  equipo_nombre: string;
  estado: string;
};

type Equipo = {
  id: string;
  nombre: string;
  marca: string;
  modelo: string;
  precio_por_hora: number;
  activo: boolean;
};

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState<{ accessToken: string } | null>(null);

  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLoggedIn = Boolean(session);

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Error al iniciar sesión");
      }
      const data = await res.json();
      setSession({ accessToken: data.accessToken });
    } catch (e: any) {
      setError(e.message ?? "No se pudo iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoggedIn) return;
    const fetchData = async () => {
      const res = await fetch("/api/admin/dashboard");
      const data = await res.json();
      setReservas(data.reservas ?? []);
      setEquipos(data.equipos ?? []);
    };
    fetchData();
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <div className="max-w-sm mx-auto mt-16 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-xs uppercase tracking-[0.25em] text-gray-400">Panel admin</p>
          <h1 className="font-grotesk text-3xl font-semibold">Ingresar</h1>
          <p className="text-gray-300 text-sm">
            Acceso solo para el equipo de La Sala del Beat.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/40 p-5 space-y-4 text-sm">
          <div>
            <label className="block text-xs text-gray-300 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-sm focus:outline-none focus:border-neonCyan"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-300 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-sm focus:outline-none focus:border-neonCyan"
            />
          </div>
          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/40 rounded-md px-3 py-2">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={handleLogin}
            disabled={loading}
            className="btn-neon w-full justify-center text-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Ingresando..." : "Entrar"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 mt-6">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-gray-400">Panel admin</p>
          <h1 className="font-grotesk text-3xl font-semibold">Reservas y disponibilidad</h1>
        </div>
        <button
          type="button"
          onClick={() => setSession(null)}
          className="btn-outline-neon text-xs"
        >
          Cerrar sesión
        </button>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Próximas reservas</h2>
        <div className="rounded-2xl border border-white/10 bg-black/40 text-xs md:text-sm overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="text-left px-3 py-2">Fecha</th>
                <th className="text-left px-3 py-2">Hora</th>
                <th className="text-left px-3 py-2">Cliente</th>
                <th className="text-left px-3 py-2">Equipo</th>
                <th className="text-left px-3 py-2">Estado</th>
              </tr>
            </thead>
            <tbody>
              {reservas.map((r) => (
                <tr key={r.id} className="border-b border-white/5 last:border-b-0">
                  <td className="px-3 py-2">{r.fecha}</td>
                  <td className="px-3 py-2">{r.hora_inicio}</td>
                  <td className="px-3 py-2">
                    {r.cliente_nombre}
                    <br />
                    <span className="text-gray-400">{r.cliente_email}</span>
                  </td>
                  <td className="px-3 py-2">{r.equipo_nombre}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 ${
                        r.estado === "pagado"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : r.estado === "pendiente"
                            ? "bg-yellow-500/20 text-yellow-300"
                            : "bg-red-500/20 text-red-300"
                      }`}
                    >
                      {r.estado}
                    </span>
                  </td>
                </tr>
              ))}
              {reservas.length === 0 && (
                <tr>
                  <td className="px-3 py-4 text-center text-gray-400" colSpan={5}>
                    No hay reservas registradas todavía.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Equipos</h2>
        <div className="rounded-2xl border border-white/10 bg-black/40 text-xs md:text-sm overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="text-left px-3 py-2">Nombre</th>
                <th className="text-left px-3 py-2">Marca / Modelo</th>
                <th className="text-left px-3 py-2">Precio / h</th>
                <th className="text-left px-3 py-2">Activo</th>
              </tr>
            </thead>
            <tbody>
              {equipos.map((e) => (
                <tr key={e.id} className="border-b border-white/5 last:border-b-0">
                  <td className="px-3 py-2">{e.nombre}</td>
                  <td className="px-3 py-2">
                    {e.marca} · {e.modelo}
                  </td>
                  <td className="px-3 py-2">${e.precio_por_hora}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 ${
                        e.activo
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-red-500/20 text-red-300"
                      }`}
                    >
                      {e.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                </tr>
              ))}
              {equipos.length === 0 && (
                <tr>
                  <td className="px-3 py-4 text-center text-gray-400" colSpan={4}>
                    No hay equipos cargados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
