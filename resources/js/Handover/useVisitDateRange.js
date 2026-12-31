import { useState } from "react";

const emptyRange = { start: "", end: "" };

export default function useVisitDateRange() {
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [range, setRange] = useState(emptyRange);
    const [resetVersion, setResetVersion] = useState(0);
    const isReversed = Boolean(startDate && endDate && startDate > endDate);
    const canApply = Boolean(startDate || endDate) && !isReversed;

    const applyDateFilter = () => {
        if (!canApply) return;
        setRange({ start: startDate, end: endDate });
    };

    const setDateRange = (start, end) => {
        setStartDate(start);
        setEndDate(end);
        setRange({ start, end });
        setResetVersion((version) => version + 1);
    };

    return {
        startDate,
        setStartDate,
        endDate,
        setEndDate,
        range,
        resetVersion,
        isReversed,
        canApply,
        isFiltered: Boolean(range.start || range.end),
        applyDateFilter,
        setDateRange,
        handleClearFilters: () => setDateRange("", ""),
    };
}
