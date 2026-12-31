import { useMemo } from "react";
import { scopeLabels, useHandoverData } from "@/Handover/useHandoverData";
import useVisitDateRange from "@/Handover/useVisitDateRange";
import { filterVisitDates, formatVisitDate, todayInNepal, visitDay } from "@/Handover/visitDates";

export default function useVisitorReport(routeName) {
    const { data, handover, loading, error, scopeKey } = useHandoverData(routeName);
    const filters = useVisitDateRange();
    const { range } = filters;
    const filteredVisitors = useMemo(() => filterVisitDates(data, range), [data, range]);
    const referenceDate = range.start || range.end || todayInNepal();
    const month = referenceDate.slice(0, 7);
    const year = referenceDate.slice(0, 4);

    const totals = useMemo(() => {
        let total = 0;
        let monthly = 0;
        let yearly = 0;

        for (const visitor of filteredVisitors) {
            const amount = parseFloat(visitor.income) || 0;
            const date = visitDay(visitor.date);
            total += amount;
            if (date.startsWith(month)) monthly += amount;
            if (date.startsWith(year)) yearly += amount;
        }

        return { total, monthly, yearly };
    }, [filteredVisitors, month, year]);

    return {
        filters,
        ...totals,
        filteredVisitors,
        loading,
        error,
        scopeKey,
        handover,
        currentMonth: formatVisitDate(referenceDate, { month: "long", year: "numeric" }),
        currentYear: year,
    };
}

export function writeReportPeriod(doc, handover, { start, end }) {
    const scope = scopeLabels[handover?.scope ?? "all"];
    const handoverDate = handover?.date ? ` | Handover date: ${handover.date}` : "";
    doc.text(`Data period: ${scope}${handoverDate}`, 14, 28);

    if (start || end) {
        const rangeDescription = start && end ? `${start} to ${end}` : start ? `From ${start}` : `Through ${end}`;
        doc.text(`Date range: ${rangeDescription}`, 14, 34);
        return 40;
    }

    return 34;
}
