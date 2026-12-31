import React from "react";
import { Calendar, X } from "lucide-react";
import CalendarDateField from "@/Components/CalendarDateField";

export default function VisitDateRangeFilter({
    filters,
    applyLabel = "Filter",
    showClear = true,
}) {
    const {
        startDate, setStartDate, endDate, setEndDate, resetVersion,
        isReversed, canApply, isFiltered, applyDateFilter, handleClearFilters,
    } = filters;

    return (
        <form
            aria-label="Date range"
            className="min-w-0 w-full"
            onSubmit={(event) => {
                event.preventDefault();
                applyDateFilter();
            }}
        >
            <div className="flex flex-wrap items-end gap-3">
                <React.Fragment key={resetVersion}>
                    <div className="w-full min-w-0 sm:w-56">
                        <CalendarDateField
                            label="Start date"
                            value={startDate}
                            onChange={setStartDate}
                            required={false}
                        />
                    </div>
                    <div className="w-full min-w-0 sm:w-56">
                        <CalendarDateField
                            label="End date"
                            value={endDate}
                            onChange={setEndDate}
                            required={false}
                        />
                    </div>
                </React.Fragment>
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="submit"
                        disabled={!canApply}
                        className="flex items-center justify-center gap-2 rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-900 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
                    >
                        <Calendar size={16} aria-hidden="true" />
                        {applyLabel}
                    </button>
                    {showClear && isFiltered && (
                        <button
                            type="button"
                            onClick={handleClearFilters}
                            className="flex items-center justify-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-800"
                        >
                            <X size={16} aria-hidden="true" />
                            Clear
                        </button>
                    )}
                </div>
            </div>
            {isReversed && (
                <p role="alert" className="mt-2 text-sm text-red-700">
                    Start date must be on or before End date.
                </p>
            )}
        </form>
    );
}
