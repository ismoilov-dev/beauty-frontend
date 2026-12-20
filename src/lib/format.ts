export const formatMoney = (x: number) => `${x.toLocaleString("ru-RU").replace(/\u00a0|\u202f/g, " ")} so'm`;
export const formatNumber = (x: number) => x.toLocaleString("ru-RU").replace(/\u00a0|\u202f/g, " ");
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  }).format(new Date(iso));
export const formatDay = (iso: string) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
export const normalizePhone = (raw: string) => {
  const d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("998")) return `+${d}`;
  if (d.length === 9) return `+998${d}`;
  return raw;
};
export const formatCard = (raw: string) =>
  raw.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
export const digitsToInt = (raw: string): number => {
  const d = raw.replace(/\D/g, "");
  return d ? parseInt(d, 10) : 0;
};
