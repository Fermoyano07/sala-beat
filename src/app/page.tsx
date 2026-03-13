import Link from "next/link";
import Image from "next/image";
import { Card, CardFooter, CardSubtitle, CardTitle } from "@/components/ui/card";

const mockEquipos = [
  {
    id: "1",
    nombre: "Cabina Pro DJ",
    marca: "Pioneer DJ",
    modelo: "CDJ-3000 + DJM-900NXS2",
    precio_por_hora: 40
  },
  {
    id: "2",
    nombre: "Controlador + Booth",
    marca: "Denon",
    modelo: "Prime 4",
    precio_por_hora: 25
  },
  {
    id: "3",
    nombre: "Vinilos + Mixer",
    marca: "Technics",
    modelo: "SL-1210MK7 + Allen & Heath Xone",
    precio_por_hora: 35
  }
];

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="grid md:grid-cols-[3fr,2fr] gap-10 items-center mt-6">
        <div className="space-y-6">
          <p className="uppercase tracking-[0.3em] text-xs text-gray-400">
            Buenos Aires · DJ Studio
          </p>
          <h1 className="font-grotesk text-4xl md:text-6xl font-semibold leading-tight neon-text">
            La Sala del Beat
          </h1>
          <p className="text-gray-300 text-base md:text-lg max-w-xl">
            Un espacio diseñado para DJs y productores. Alquilá equipos de alta gama por hora,
            reservá online y caé a romper la pista.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/reservar" className="btn-neon text-sm md:text-base">
              Reservá tu sesión
            </Link>
            <a href="#servicios" className="btn-outline-neon text-sm md:text-base">
              Ver equipos
            </a>
          </div>
        </div>

        <div className="relative h-64 md:h-80 lg:h-96">
          <div className="absolute inset-0 rounded-3xl neon-border-violet" />
          <Image
            src="https://images.pexels.com/photos/167636/pexels-photo-167636.jpeg"
            alt="Cabina de DJ con luces de neón"
            fill
            priority
            className="object-cover rounded-3xl"
          />
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs md:text-sm">
            <span className="px-3 py-1 rounded-full bg-black/60 border border-white/10">
              Setup profesional listo para tocar
            </span>
            <span className="px-3 py-1 rounded-full bg-black/60 border border-neonCyan/40">
              Desde $25 USD / hora
            </span>
          </div>
        </div>
      </section>

      {/* Servicios */}
      <section id="servicios" className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-semibold font-grotesk">
              Equipos disponibles
            </h2>
            <p className="text-gray-300 text-sm md:text-base">
              Elegí tu setup ideal. Todo siempre calibrado y listo para grabar o practicar.
            </p>
          </div>
          <Link href="/reservar" className="hidden md:inline-flex btn-outline-neon">
            Ir al turnero
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {mockEquipos.map((eq) => (
            <Card key={eq.id}>
              <CardTitle>{eq.nombre}</CardTitle>
              <CardSubtitle>
                {eq.marca} · {eq.modelo}
              </CardSubtitle>
              <p className="text-sm text-gray-400">
                Sonido tratado, monitores calibrados, ambiente oscuro y luces de neón.
              </p>
              <CardFooter>
                <span className="text-neonCyan font-semibold">
                  ${eq.precio_por_hora} / hora
                </span>
                <Link href="/reservar" className="btn-outline-neon text-xs">
                  Reservar
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="space-y-6">
        <h2 className="text-2xl md:text-3xl font-semibold font-grotesk">
          ¿Cómo funciona?
        </h2>
        <div className="grid md:grid-cols-3 gap-6 text-sm md:text-base">
          <Card>
            <CardTitle>1. Elegí tu setup</CardTitle>
            <p className="text-gray-300">
              Seleccioná el equipo que mejor se adapte a tu estilo: CDJs, controladores, vinilos o
              setup híbrido.
            </p>
          </Card>
          <Card>
            <CardTitle>2. Reservá tu horario</CardTitle>
            <p className="text-gray-300">
              Elegí la fecha y franja horaria disponible en el turnero online. Sin mensajes, sin
              llamadas.
            </p>
          </Card>
          <Card>
            <CardTitle>3. Pagá y listo</CardTitle>
            <p className="text-gray-300">
              Pagás online con MercadoPago, recibís la confirmación por mail y venís a romperla.
            </p>
          </Card>
        </div>
      </section>

      {/* Galería */}
      <section className="space-y-6">
        <h2 className="text-2xl md:text-3xl font-semibold font-grotesk">Galería</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            "https://images.pexels.com/photos/164745/pexels-photo-164745.jpeg",
            "https://images.pexels.com/photos/167491/pexels-photo-167491.jpeg",
            "https://images.pexels.com/photos/164716/pexels-photo-164716.jpeg"
          ].map((src, idx) => (
            <div
              key={idx}
              className="relative h-40 md:h-56 lg:h-64 rounded-2xl overflow-hidden neon-border"
            >
              <Image src={src} alt={`Foto sala ${idx + 1}`} fill className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 pt-6 mt-10 text-xs md:text-sm text-gray-400 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <span>© {new Date().getFullYear()} La Sala del Beat</span>
        <div className="flex gap-4">
          <a
            href="https://wa.me/5491112345678"
            target="_blank"
            rel="noreferrer"
            className="hover:text-neonCyan"
          >
            WhatsApp
          </a>
          <a
            href="https://www.instagram.com"
            target="_blank"
            rel="noreferrer"
            className="hover:text-neonViolet"
          >
            Instagram
          </a>
          <a href="mailto:contacto@lasaladelbeat.com" className="hover:text-neonCyan">
            contacto@lasaladelbeat.com
          </a>
        </div>
      </footer>
    </div>
  );
}
