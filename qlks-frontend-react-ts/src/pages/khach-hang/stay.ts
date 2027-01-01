// datetime-local uses the hotel's wall clock, including on devices abroad.
export function hotelNow(now = new Date()) {
  return new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 16);
}

export function defaultStay(now = new Date()) {
  const start = new Date(hotelNow(now) + "Z");
  start.setUTCHours(start.getUTCHours() + 2, 0);
  const end = new Date(hotelNow(now) + "Z");
  end.setUTCHours(36, 0);
  return { start: start.toISOString().slice(0, 16), end: end.toISOString().slice(0, 16) };
}

export function stayError(start: string, end: string) {
  const valid = (v: string) => /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)
    && Number.isFinite(Date.parse(v + "Z")) && new Date(v + "Z").toISOString().slice(0, 16) === v;
  if (!valid(start) || !valid(end)) return "Vui lòng chọn đủ ngày giờ nhận và trả phòng.";
  if (start <= hotelNow()) return "Giờ nhận phòng đã qua. Vui lòng chọn lại.";
  if (end <= start) return "Giờ trả phòng phải sau giờ nhận phòng.";
  return null;
}
