const nepalCalendar = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
});

export function todayInNepal(now = new Date()) {
    const parts = Object.fromEntries(
        nepalCalendar.formatToParts(now).map(({ type, value }) => [type, value]),
    );
    return `${parts.year}-${parts.month}-${parts.day}`;
}

export function visitDay(value) {
    return value?.slice(0, 10) ?? "";
}

export function formatVisitDate(value, options) {
    if (!value) return "-";
    const date = new Date(`${visitDay(value)}T00:00:00Z`);
    return date.toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
}

export function filterVisitDates(rows, { start, end }) {
    if (!start && !end) return rows;

    return rows.filter((row) => {
        const date = visitDay(row.date);
        return date && (!start || date >= start) && (!end || date <= end);
    });
}
