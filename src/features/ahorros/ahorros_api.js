const base = import.meta.env.DEV
  ? "/api-finanzas"
  : "https://api-finanzas.jairocolon.com";

async function solicitar(ruta, { metodo = "GET", datos, clave, signal } = {}) {
  const headers = { Accept: "application/json" };
  if (datos) headers["Content-Type"] = "application/json";
  if (clave) headers["Idempotency-Key"] = clave;

  const respuesta = await fetch(base + ruta, {
    method: metodo,
    credentials: "include",
    headers,
    body: datos ? JSON.stringify(datos) : undefined,
    signal,
  });

  if (respuesta.status === 204) return null;

  const cuerpo = await respuesta.json();
  if (!respuesta.ok) {
    const error = new Error(cuerpo.error);
    error.codigo = cuerpo.error;
    throw error;
  }

  return cuerpo;
}

export const ahorrosApi = {
  sesion: (signal) => solicitar("/v1/auth/me", { signal }),
  iniciar: (datos) => solicitar("/v1/auth/login", { metodo: "POST", datos }),
  solicitarRegistro: (datos) =>
    solicitar("/v1/auth/registro", { metodo: "POST", datos }),
  confirmarRegistro: (datos) =>
    solicitar("/v1/auth/registro/confirmar", { metodo: "POST", datos }),
  solicitarRecuperacion: (datos) =>
    solicitar("/v1/auth/recuperar", { metodo: "POST", datos }),
  confirmarRecuperacion: (datos) =>
    solicitar("/v1/auth/recuperar/confirmar", { metodo: "POST", datos }),
  salir: () => solicitar("/v1/auth/logout", { metodo: "POST" }),
  listar: (signal) => solicitar("/v1/ahorros", { signal }),
  crear: (datos, clave) =>
    solicitar("/v1/ahorros", { metodo: "POST", datos, clave }),
  editar: (id, datos) =>
    solicitar(`/v1/ahorros/${id}`, { metodo: "PATCH", datos }),
  eliminar: (id) => solicitar(`/v1/ahorros/${id}`, { metodo: "DELETE" }),
  movimientos: (id) => solicitar(`/v1/ahorros/${id}/movimientos`),
  registrarMovimiento: (id, datos, clave) =>
    solicitar(`/v1/ahorros/${id}/movimientos`, {
      metodo: "POST",
      datos,
      clave,
    }),
};
