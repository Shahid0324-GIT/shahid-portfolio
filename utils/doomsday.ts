// Avengers: Doomsday. Everything about it disappears from the site at this moment, which is
// when Marvel's own YouTube countdown reaches zero: midnight in New York as 18 December
// 2026 begins, or 10:30 that morning in India. Indian cinemas open it on 17 December.
export const DOOMSDAY = Date.parse("2026-12-18T00:00:00-05:00");
export const DOOMSDAY_KEY = "event:Avengers: Doomsday";
export const beforeDoomsday = (now = Date.now()) => now < DOOMSDAY;
