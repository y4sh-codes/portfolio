export type ContributionDay = {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
};

export type ContributionResponse = {
  total: Record<string, number>;
  contributions: ContributionDay[];
};

export type ContributionWeek = (ContributionDay | null)[];

export type ContributionMonth = {
  label: string;
  weekIndex: number;
};

export type ContributionSummary = {
  total: number;
  activeDays: number;
  peakCount: number;
  peakDate: string;
  longestStreak: number;
  currentStreak: number;
  weeks: ContributionWeek[];
  months: ContributionMonth[];
  rangeLabel: string;
};

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatContributionDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

export function buildContributionSummary(
  data: ContributionResponse,
): ContributionSummary {
  const sorted = [...data.contributions].sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  const total =
    typeof data.total?.lastYear === "number"
      ? data.total.lastYear
      : sorted.reduce((acc, day) => acc + day.count, 0);

  let activeDays = 0;
  let peakCount = 0;
  let peakDate = sorted[0]?.date ?? "";
  let longestStreak = 0;
  let running = 0;

  for (const day of sorted) {
    if (day.count > 0) {
      activeDays += 1;
      running += 1;
      if (running > longestStreak) longestStreak = running;
      if (day.count > peakCount) {
        peakCount = day.count;
        peakDate = day.date;
      }
    } else {
      running = 0;
    }
  }

  // Current streak counts backwards from the latest day (tolerating today being 0).
  let currentStreak = 0;
  let idx = sorted.length - 1;
  if (idx >= 0 && sorted[idx].count === 0) idx -= 1;
  while (idx >= 0 && sorted[idx].count > 0) {
    currentStreak += 1;
    idx -= 1;
  }

  // Group into Sunday-first weeks for GitHub-authentic calendar columns.
  const weeks: ContributionWeek[] = [];
  let currentWeek: ContributionWeek = [null, null, null, null, null, null, null];

  sorted.forEach((day, i) => {
    const [y, m, d] = day.date.split("-").map(Number);
    const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (i > 0 && weekday === 0) {
      weeks.push(currentWeek);
      currentWeek = [null, null, null, null, null, null, null];
    }
    currentWeek[weekday] = day;
  });
  if (currentWeek.some(Boolean)) weeks.push(currentWeek);

  const months: ContributionMonth[] = [];
  let lastMonth = -1;
  weeks.forEach((week, weekIndex) => {
    const validDays = week.filter((d): d is ContributionDay => d !== null);
    if (validDays.length === 0) return;

    // Prefer the week containing the 1st of a month so mid-week starts land in the exact column.
    const firstOfMonth = validDays.find(
      (d) => Number(d.date.split("-")[2]) === 1,
    );
    const targetDay =
      firstOfMonth ?? (weekIndex === 0 ? validDays[0] : undefined);
    if (!targetDay) return;

    const monthNum = Number(targetDay.date.split("-")[1]) - 1;
    if (monthNum === lastMonth) return;

    // Avoid crowding the initial partial month right next to the 1st of the next month (e.g., Dec 28 vs Jan 1).
    if (
      months.length > 0 &&
      weekIndex - months[months.length - 1].weekIndex < 2
    ) {
      if (firstOfMonth && months.length === 1 && months[0].weekIndex === 0) {
        months[0] = { label: MONTH_NAMES[monthNum], weekIndex };
        lastMonth = monthNum;
      }
      return;
    }

    months.push({ label: MONTH_NAMES[monthNum], weekIndex });
    lastMonth = monthNum;
  });

  const first = sorted[0]?.date ?? "";
  const last = sorted[sorted.length - 1]?.date ?? "";
  const rangeLabel =
    first && last
      ? `${formatContributionDate(first)} — ${formatContributionDate(last)}`
      : "Last 12 months";

  return {
    total,
    activeDays,
    peakCount,
    peakDate,
    longestStreak,
    currentStreak,
    weeks,
    months,
    rangeLabel,
  };
}
