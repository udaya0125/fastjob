import AdminWrapper from "@/AdminWrapper/AdminWrapper";
import React, { useMemo } from "react";
import { formatVisitDate } from "@/Handover/visitDates";
import VisitDateRangeFilter from "@/Handover/VisitDateRangeFilter";
import useVisitorReport, { writeReportPeriod } from "./useVisitorReport";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import {
    Calendar,
    Smartphone,
    CreditCard,
    BarChart,
    DollarSign,
    TrendingUp,
    Download,
} from "lucide-react";
import MyTable from "../AdminPages/MyTable";
import { Head } from "@inertiajs/react";

const BankIncome = () => {
    const {
        filteredVisitors, loading, error, scopeKey, handover,
        filters,
        total, monthly, yearly, currentMonth, currentYear,
    } = useVisitorReport("ourvisitors.phone-pay");

    const { range, isFiltered, handleClearFilters } = filters;

    const handleDownloadPDF = () => {
        const doc = new jsPDF({
            orientation: "landscape", // wide table
            unit: "mm",
            format: "a4",
        });

        // Title
        doc.setFontSize(16);
        doc.text("Bank Income", 14, 15);

        // Subtitle (date + filter info)
        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);

        const tableStart = writeReportPeriod(doc, handover, range);

        // Summary
        doc.text(
            `Total Income: ${
                total.toFixed(2)
            }`,
            200,
            22,
        );

        // Table
        autoTable(doc, {
            startY: tableStart,
            head: [
                [
                    "SN",
                    "Name",
                    "Company",
                    "Salary",
                    "Percent",
                    "Income",
                    "Payment Method",
                    "Date",
                    "Citizenship",
                ],
            ],
            body: filteredVisitors.map((v, index) => [
                index + 1,
                v.name || "-",
                v.companyname || "-",
                v.salary ? parseFloat(v.salary).toFixed(2) : "-",
                v.percent ? `${parseFloat(v.percent).toFixed(2)}%` : "-",
                v.income ? parseFloat(v.income).toFixed(2) : "-",
                v.payment_method || "-",
                formatVisitDate(v.date),
                v.citizenship || "-",
            ]),
            styles: {
                fontSize: 8,
                cellPadding: 3,
            },
            headStyles: {
                fillColor: [31, 41, 55], // dark gray
                textColor: 255,
            },
            alternateRowStyles: {
                fillColor: [245, 247, 250],
            },
        });

        doc.save("bank-income-report.pdf");
    };

    // Define columns for phone pay reports table
    const phonePayColumns = useMemo(
        () => [
            {
                Header: "SN",
                accessor: (row, i) => i + 1,
                id: "rowIndex",
                width: 60,
            },

            {
                Header: "Name",
                accessor: "name",
            },
            {
                Header: "Company",
                accessor: "companyname",
            },
            {
                Header: "Salary",
                accessor: "salary",
                Cell: ({ value }) => {
                    return value ? `${parseFloat(value).toFixed(2)}` : "-";
                },
            },
            {
                Header: "Percentage",
                accessor: "percent",
                Cell: ({ value }) => {
                    return value ? `${parseFloat(value).toFixed(2)}%` : "-";
                },
            },
            {
                Header: "Income",
                accessor: "income",
                Cell: ({ value }) => {
                    return value ? `${parseFloat(value).toFixed(2)}` : "-";
                },
            },
            {
                Header: "Payment Method",
                accessor: "payment_method",
                Cell: ({ value }) => value || "-",
            },
            {
                Header: "Date",
                accessor: "date",
                Cell: ({ value }) => {
                    if (!value) return "-";
                    return formatVisitDate(value, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                    });
                },
            },
            {
                Header: "Citizenship",
                accessor: "citizenship",
            },
        ],
        [],
    );

    return (
        <AdminWrapper dataError={error}>
            <Head title="Bank Income Report" />
            <div className="py-4">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">
                            Bank Report Details
                        </h1>
                    </div>
                </div>

                {/* Summary Cards - Simple Design */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {/* Total Income Card */}
                    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                        <div>
                            <p className="text-sm text-gray-600 font-medium">
                                Total Income
                            </p>
                        </div>
                        <p className="text-2xl font-bold text-gray-900 mt-2">
                            NPR {total.toFixed(2)}
                        </p>
                    </div>

                    {/* Monthly Income Card */}
                    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 font-medium">
                                  Monthly Income ({currentMonth})
                                </p>
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                           NPR {monthly.toFixed(2)}
                        </p>
                    </div>

                    {/* Yearly Income Card */}
                    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 font-medium">
                                  Yearly Income ({currentYear})
                                </p>
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                           NPR {yearly.toFixed(2)}
                        </p>
                    </div>
                </div>

                <div className="mb-6">
                    <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-gray-200 bg-white p-4 sm:flex-row sm:items-end">
                        <VisitDateRangeFilter filters={filters} />
                        <button
                            onClick={handleDownloadPDF}
                            disabled={loading}
                            aria-busy={loading}
                            className="flex shrink-0 items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                        >
                            <Download className="w-5 h-5 text-gray-600" />
                            <span className="text-sm font-medium text-gray-700">
                                PDF
                            </span>
                        </button>
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-16">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-gray-600"></div>
                        <p className="mt-4 text-gray-600">
                            Loading digital payment reports...
                        </p>
                    </div>
                )}

                {/* Table View */}
                {!loading && filteredVisitors.length > 0 && (
                    <div className="mb-8">
                        <MyTable
                            key={scopeKey}
                            columns={phonePayColumns}
                            data={filteredVisitors}
                            tableClassName="border border-gray-200 rounded-lg overflow-hidden"
                        />
                    </div>
                )}

                {/* No Results for Date Filter State */}
                {!loading && isFiltered && filteredVisitors.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                        <Calendar
                            size={48}
                            className="mx-auto text-gray-300 mb-4"
                        />
                        <p className="text-gray-400 text-lg mb-2">
                            No digital payments found for the selected date
                            range
                        </p>
                        <button
                            onClick={handleClearFilters}
                            className="text-gray-600 hover:text-gray-800 font-medium"
                        >
                            Clear date filters
                        </button>
                    </div>
                )}

                {/* Empty State (when no data at all) */}
                {!loading && !isFiltered && filteredVisitors.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                        <Smartphone
                            size={48}
                            className="mx-auto text-gray-300 mb-4"
                        />
                        <p className="text-gray-400 text-lg">
                            No digital payment transactions found
                        </p>
                        <p className="text-gray-500 mt-2">
                            Transactions with Phone Pay, UPI, or mobile payments
                            will appear here
                        </p>
                    </div>
                )}
            </div>
        </AdminWrapper>
    );
};

export default BankIncome;
