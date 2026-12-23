const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2023-08" → "Aug 2023" */
export function monthYear(ym: string): string {
  const [year, month] = ym.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

/** A job's dates; null end means it is current. */
export function span(start: string, end: string | null): string {
  return `${monthYear(start)} to ${end ? monthYear(end) : "now"}`;
}
