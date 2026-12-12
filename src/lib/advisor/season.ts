/** Annual festive window: December through 7 January, in the agency's timezone. */
export function advisorSeason(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos", year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(date);
  const part = (type: string) => Number(parts.find(p => p.type === type)?.value);
  const month = part("month"), day = part("day"), year = part("year");
  const active = month === 12 || (month === 1 && day <= 7);
  return {
    active,
    key: active ? `gits_festive_greeted_${month === 1 ? year - 1 : year}` : "gits_greeted",
    greeting: month === 1
      ? "Happy New Year from all of us at GITS!"
      : day < 25
        ? "Season’s greetings from all of us at GITS! Wishing you a wonderful festive season."
        : "Merry Christmas and best wishes for the New Year from all of us at GITS!",
  };
}
