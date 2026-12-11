const MONEDA = {
  es: new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }),
  en: new Intl.NumberFormat("en-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }),
};


export function formatearCOP(importe, idioma) {
  const moneda = idioma === "en" ? MONEDA.en : MONEDA.es;
  if (typeof importe === "bigint") return moneda.format(importe);
  const valor = Math.round(importe);
  return moneda.format(valor === 0 ? 0 : valor);
}
