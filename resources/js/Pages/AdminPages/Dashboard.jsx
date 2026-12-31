import React from "react";
import useVisitDateRange from "@/Handover/useVisitDateRange";
import VisitDateRangeFilter from "@/Handover/VisitDateRangeFilter";
import { filterVisitDates, todayInNepal, visitDay } from "@/Handover/visitDates";
import {
    Users,
    DollarSign,
    CreditCard,
    Smartphone,
    Clock,
    CheckCircle,
    TrendingUp,
    PieChart as PieChartIcon,
    Calendar,
    X,
} from "lucide-react";
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Legend,
    Tooltip,
} from "recharts";
import {
    BuildingOffice2Icon,
    UserIcon,
    UsersIcon,
    ClipboardDocumentCheckIcon,
} from "@heroicons/react/24/outline";
import AdminWrapper from "@/AdminWrapper/AdminWrapper";
import { useHandoverData } from "@/Handover/useHandoverData";
import { Head, Link, usePage } from "@inertiajs/react";

const cards = [
    {
        title: "Employer Details",
        breadcrumb: "Employer",
        icon: BuildingOffice2Icon,
        link: "/employer-details",
    },
    {
        title: "Customer Details",
        breadcrumb: "Customer",
        icon: UserIcon,
        link: "/customer-details",
    },
    {
        title: "Company Visitors",
        breadcrumb: "Visitors",
        icon: UsersIcon,
        link: "/company-visitor-details",
    },
    {
        title: "Fixed Jobs",
        breadcrumb: "Fixed Jobs",
        icon: ClipboardDocumentCheckIcon,
        link: "/fixed-job-details",
    },
];

const dashboardRoutes = [
    "ourvisitors.index",
    "ourvisitors.paid",
    "ourvisitors.pending",
    "ourvisitors.cash",
    "ourvisitors.phone-pay",
];

const Dashboard = () => {
    const user = usePage().props.auth.user;
    const isAdmin = user?.roles === "Admin";
    const isUser = user?.roles === "User";
    const { data, loading, error } = useHandoverData(dashboardRoutes, { enabled: isAdmin });
    const filters = useVisitDateRange();
    const { range, isFiltered, setDateRange, handleClearFilters } = filters;
    const [allVisitors = [], paidVisitors = [], pendingVisitors = [], cashVisitors = [], phonePayVisitors = []] = data;
    const filteredData = {
        allVisitors: filterVisitDates(allVisitors, range),
        paidVisitors: filterVisitDates(paidVisitors, range),
        pendingVisitors: filterVisitDates(pendingVisitors, range),
        cashVisitors: filterVisitDates(cashVisitors, range),
        phonePayVisitors: filterVisitDates(phonePayVisitors, range),
    };

    const applyPredefinedFilter = (days) => {
        const end = todayInNepal();
        const start = new Date(end + "T00:00:00Z");
        start.setUTCDate(start.getUTCDate() - days + 1);
        setDateRange(start.toISOString().slice(0, 10), end);
    };

    // Calculate dashboard data from filtered visitors
    const calculateDashboardData = () => {
        const totalVisitors = filteredData.allVisitors.length;
        const confirmedVisitors = filteredData.allVisitors.filter(
            (v) => v.status === "Confirm",
        ).length;

        // Calculate total income from paid visitors
        const totalIncome = filteredData.paidVisitors.reduce(
            (sum, visitor) => sum + (parseFloat(visitor.income) || 0),
            0,
        );

        // Calculate pending income
        const pendingIncome = filteredData.pendingVisitors.reduce(
            (sum, visitor) => sum + (parseFloat(visitor.income) || 0),
            0,
        );

        // Calculate PhonePay income
        const phonePayIncome = filteredData.phonePayVisitors.reduce(
            (sum, visitor) => sum + (parseFloat(visitor.income) || 0),
            0,
        );

        // Calculate Cash income
        const cashIncome = filteredData.cashVisitors.reduce(
            (sum, visitor) => sum + (parseFloat(visitor.income) || 0),
            0,
        );

        // Calculate this month's income (assuming 'date' field exists)
        const currentMonth = todayInNepal().slice(0, 7);
        const thisMonthIncome = filteredData.paidVisitors
            .filter((visitor) => visitDay(visitor.date).startsWith(currentMonth))
            .reduce((sum, visitor) => sum + (parseFloat(visitor.income) || 0), 0);

        // Calculate total paid income (only paid, not including pending)
        const paidIncome = totalIncome;

        return {
            visitors: {
                total: totalVisitors,
                confirmed: confirmedVisitors,
                pending: totalVisitors - confirmedVisitors,
            },
            payments: {
                total:
                    filteredData.paidVisitors.length +
                    filteredData.pendingVisitors.length,
                paid: filteredData.paidVisitors.length,
                pending: filteredData.pendingVisitors.length,
            },
            income: {
                total: totalIncome + pendingIncome, // Total includes both paid and pending
                paid: totalIncome, // Only paid income
                pending: pendingIncome,
                phonePay: phonePayIncome,
                cash: cashIncome,
                thisMonth: thisMonthIncome,
            },
        };
    };

    const dashboardData = calculateDashboardData();

    // Format currency for PhonePay (without NPR symbol for chart display)
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-NP", {
            maximumFractionDigits: 0,
        }).format(amount);
    };

    // Format cash amounts with NPR symbol for display
    const formatCashWithSymbol = (amount) => {
        return new Intl.NumberFormat("en-NP", {
            style: "currency",
            currency: "NPR",
            maximumFractionDigits: 0,
        }).format(amount);
    };

    // Format cash amounts without symbol for chart display
    const formatCash = (amount) => {
        return new Intl.NumberFormat("en-NP", {
            maximumFractionDigits: 0,
        }).format(amount);
    };

    // Data for Pie Chart - Payment Methods (Income Distribution)
    // Only include actual payment methods (PhonePay and Cash) - exclude Pending
    const paymentMethodData = [
        {
            name: "FonePay",
            value: dashboardData.income.phonePay,
            amount: dashboardData.income.phonePay,
            color: "#3B82F6",
            formatted: formatCurrency(dashboardData.income.phonePay),
            formattedWithSymbol: formatCashWithSymbol(
                dashboardData.income.phonePay,
            ),
        },
        {
            name: "Cash",
            value: dashboardData.income.cash,
            amount: dashboardData.income.cash,
            color: "#10B981",
            formatted: formatCash(dashboardData.income.cash),
            formattedWithSymbol: formatCashWithSymbol(
                dashboardData.income.cash,
            ),
        },
    ].filter((item) => item.value > 0);

    // Data for Pie Chart - Payment Status (Count)
    const paymentStatusData = [
        {
            name: "Paid",
            value: dashboardData.income.paid,
            amount: dashboardData.income.paid,
            color: "#8B5CF6",
            formatted: formatCurrency(dashboardData.income.paid),
            formattedWithSymbol: formatCashWithSymbol(
                dashboardData.income.paid,
            ),
        },
        {
            name: "Pending",
            value: dashboardData.income.pending,
            amount: dashboardData.income.pending,
            color: "#F59E0B",
            formatted: formatCurrency(dashboardData.income.pending),
            formattedWithSymbol: formatCashWithSymbol(
                dashboardData.income.pending,
            ),
        },
    ].filter((item) => item.value > 0);

    // Calculate total values for percentage calculations
    const totalPaymentMethodValue = paymentMethodData.reduce(
        (sum, item) => sum + item.value,
        0,
    );
    const totalPaymentStatusValue = paymentStatusData.reduce(
        (sum, item) => sum + item.value,
        0,
    );

    // Custom tooltip for payment method pie chart
    const PaymentMethodTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            const total = totalPaymentMethodValue;
            const percentage =
                total > 0 ? ((data.amount / total) * 100).toFixed(1) : "0.0";

            return (
                <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                    <div className="flex items-center mb-2">
                        <div
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: data.color }}
                        ></div>
                        <p className="font-semibold text-gray-800">
                            {data.name}
                        </p>
                    </div>
                    <p className="text-gray-600">
                        Amount:{" "}
                        <span className="font-semibold">
                            {data.name === "Cash"
                                ? formatCashWithSymbol(data.amount)
                                : `NPR ${data.formatted}`}
                        </span>
                    </p>
                    <p className="text-gray-600">
                        Percentage:{" "}
                        <span className="font-semibold">{percentage}%</span>
                    </p>
                </div>
            );
        }
        return null;
    };

    // Custom tooltip for payment status pie chart
    const PaymentStatusTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            const total = totalPaymentStatusValue;
            const percentage =
                total > 0 ? ((data.amount / total) * 100).toFixed(1) : "0.0";

            return (
                <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                    <div className="flex items-center mb-2">
                        <div
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: data.color }}
                        ></div>
                        <p className="font-semibold text-gray-800">
                            {data.name}
                        </p>
                    </div>
                    <p className="text-gray-600">
                        Amount:{" "}
                        <span className="font-semibold">
                            {formatCashWithSymbol(data.amount)}
                        </span>
                    </p>
                    <p className="text-gray-600">
                        Percentage:{" "}
                        <span className="font-semibold">{percentage}%</span>
                    </p>
                </div>
            );
        }
        return null;
    };

    const StatCard = ({
        title,
        value,
        icon: Icon,
        color,
        change,
        suffix,
        isCash = false,
    }) => {
        const formattedValue = isCash
            ? formatCashWithSymbol(value)
            : formatCurrency(value);

        return (
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-sm font-medium">
                            {title}
                        </p>
                        <div className="flex items-end mt-2">
                            <p className={`text-2xl font-bold ${color}`}>
                                {typeof value === "number" && value >= 1000
                                    ? isCash
                                        ? formattedValue
                                        : `${formattedValue}`
                                    : isCash
                                      ? `NPR ${value.toLocaleString()}`
                                      : value.toLocaleString()}
                                {suffix && !isCash && (
                                    <span className="text-lg ml-1">
                                        {suffix}
                                    </span>
                                )}
                            </p>
                            {change && (
                                <span className="text-green-500 text-sm font-medium ml-3 flex items-center">
                                    <TrendingUp className="w-4 h-4 mr-1" />
                                    {change}%
                                </span>
                            )}
                        </div>
                    </div>
                    <div
                        className={`p-3 rounded-full ${
                            color === "text-blue-600"
                                ? "bg-blue-50"
                                : color === "text-green-600"
                                  ? "bg-green-50"
                                  : color === "text-red-600"
                                    ? "bg-red-50"
                                    : color === "text-purple-600"
                                      ? "bg-purple-50"
                                      : color === "text-yellow-600"
                                        ? "bg-yellow-50"
                                        : "bg-gray-50"
                        }`}
                    >
                        <Icon className={`w-6 h-6 ${color}`} />
                    </div>
                </div>
            </div>
        );
    };

    // Fixed PieChartCard with amounts for payment status
    const PieChartCard = ({ title, data, total, isPaymentMethod = true }) => {
        const hasData = data.length > 0;

        const totalValue = data.reduce((sum, item) => sum + item.value, 0);

        return (
            <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-semibold text-gray-800 text-lg">
                        {title}
                    </h3>
                    <div className="p-2 rounded-full bg-gray-50">
                        <PieChartIcon className="w-5 h-5 text-gray-600" />
                    </div>
                </div>
                {hasData ? (
                    <div className="flex flex-col lg:flex-row items-center">
                        <div className="w-full lg:w-1/2 h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={50}
                                        outerRadius={70}
                                        paddingAngle={2}
                                        dataKey="value"
                                        label={({ name, percent }) =>
                                            `${name}: ${(percent * 100).toFixed(1)}%`
                                        }
                                        labelLine={false}
                                    >
                                        {data.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.color}
                                                stroke="#fff"
                                                strokeWidth={2}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        content={
                                            isPaymentMethod
                                                ? PaymentMethodTooltip
                                                : PaymentStatusTooltip
                                        }
                                    />
                                    <Legend
                                        verticalAlign="bottom"
                                        height={36}
                                        formatter={(value, entry) => {
                                            const dataItem = data.find(
                                                (item) => item.name === value,
                                            );
                                            return (
                                                <span className="text-sm text-gray-600">
                                                    {value} (
                                                    {isPaymentMethod
                                                        ? dataItem?.name ===
                                                          "Cash"
                                                            ? formatCashWithSymbol(
                                                                  dataItem?.amount,
                                                              )
                                                            : `NPR ${dataItem?.formatted}`
                                                        : formatCashWithSymbol(
                                                              dataItem?.amount,
                                                          )}
                                                    )
                                                </span>
                                            );
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="w-full lg:w-1/2 mt-6 lg:mt-0 lg:pl-6">
                            <div className="space-y-4">
                                {data.map((item, index) => {
                                    const percentage =
                                        totalValue > 0
                                            ? (
                                                  (item.value / totalValue) *
                                                  100
                                              ).toFixed(1)
                                            : "0.0";

                                    return (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between p-3 rounded-lg hover:shadow transition-shadow"
                                            style={{
                                                backgroundColor: `${item.color}15`,
                                            }}
                                        >
                                            <div className="flex items-center">
                                                <div
                                                    className="w-4 h-4 rounded-full mr-3 border border-white"
                                                    style={{
                                                        backgroundColor:
                                                            item.color,
                                                    }}
                                                ></div>
                                                <div>
                                                    <span className="font-medium text-gray-700 block">
                                                        {item.name}
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        {isPaymentMethod
                                                            ? item.name ===
                                                              "Cash"
                                                                ? formatCashWithSymbol(
                                                                      item.amount,
                                                                  )
                                                                : `NPR ${item.formatted}`
                                                            : formatCashWithSymbol(
                                                                  item.amount,
                                                              )}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-gray-800 text-lg">
                                                    {percentage}%
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div className="pt-4 border-t border-gray-200">
                                    <div className="flex justify-between items-center">
                                        <span className="font-semibold text-gray-800">
                                            Total{" "}
                                            {isPaymentMethod
                                                ? "Paid Income"
                                                : "Income"}
                                        </span>
                                        <span className="text-xl font-bold text-gray-900">
                                            {formatCashWithSymbol(total)}
                                        </span>
                                    </div>
                                    {!isPaymentMethod && (
                                        <div className="flex justify-between items-center mt-1">
                                            <span className="text-sm text-gray-500">
                                                Paid:{" "}
                                                {formatCashWithSymbol(
                                                    dashboardData.income.paid,
                                                )}
                                            </span>
                                            <span className="text-sm text-gray-500">
                                                Pending:{" "}
                                                {formatCashWithSymbol(
                                                    dashboardData.income
                                                        .pending,
                                                )}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <div className="text-gray-400 mb-2">
                            <PieChartIcon className="w-16 h-16 mx-auto" />
                        </div>
                        <p className="text-gray-500">
                            No data available for this chart
                        </p>
                    </div>
                )}
            </div>
        );
    };

    return (
        <>
            <AdminWrapper dataError={error}>
                <Head title="Dashboard" />
                {isAdmin && (
                    <>
                        <div className="">
                            <div className="">
                                {/* Header */}
                                <div className="mb-8">
                                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                                        Dashboard Overview
                                    </h1>
                                </div>

                                {/* Date Filter Section */}
                                <div className="mb-6">
                                    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
                                        {/* Quick Filter Buttons */}
                                        <div className="flex flex-wrap gap-3">
                                            <button
                                                onClick={() =>
                                                    applyPredefinedFilter(7)
                                                }
                                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                            >
                                                <Calendar size={16} />
                                                Last 7 Days
                                            </button>
                                            <button
                                                onClick={() =>
                                                    applyPredefinedFilter(30)
                                                }
                                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                            >
                                                <Calendar size={16} />
                                                Last 30 Days
                                            </button>
                                            {isFiltered && (
                                                <button
                                                    onClick={handleClearFilters}
                                                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                                >
                                                    <X size={16} />
                                                    Clear Filter
                                                </button>
                                            )}
                                        </div>

                                        <div className="border-t border-gray-200 pt-4">
                                            <VisitDateRangeFilter
                                                filters={filters}
                                                applyLabel="Apply Filter"
                                                showClear={false}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {loading ? (
                                    <div className="min-h-screen p-4 md:p-6 flex items-center justify-center">
                                        <div className="text-center">
                                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                                            <p className="mt-4 text-gray-600">
                                                Loading dashboard data...
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        {/* Main Stats Grid */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                                            <StatCard
                                                title="Total Visitors"
                                                value={
                                                    dashboardData.visitors.total
                                                }
                                                icon={Users}
                                                color="text-blue-600"
                                                suffix="visitors"
                                            />

                                            <StatCard
                                                title="Total Income"
                                                value={`NPR ${dashboardData.income.total}`}
                                                icon={DollarSign}
                                                color="text-green-600"
                                            />

                                            <StatCard
                                                title="Pending Payments"
                                                value={
                                                    dashboardData.payments
                                                        .pending
                                                }
                                                icon={Clock}
                                                color="text-yellow-600"
                                                suffix="payments"
                                            />

                                            <StatCard
                                                title="Completed Payments"
                                                value={
                                                    dashboardData.payments.paid
                                                }
                                                icon={CheckCircle}
                                                color="text-purple-600"
                                                suffix="payments"
                                            />
                                        </div>

                                        {/* Pie Charts Section */}
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                                            <PieChartCard
                                                title="Income Distribution by Payment Method"
                                                data={paymentMethodData}
                                                total={
                                                    dashboardData.income.paid
                                                }
                                                isPaymentMethod={true}
                                            />

                                            <PieChartCard
                                                title="Payment Status Overview"
                                                data={paymentStatusData}
                                                total={
                                                    dashboardData.income.paid +
                                                    dashboardData.income.pending
                                                }
                                                isPaymentMethod={false}
                                            />
                                        </div>

                                        {/* Second Row - Payment Methods Income */}
                                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                                            <StatCard
                                                title="FonePay Income"
                                                value={`NPR ${dashboardData.income.phonePay}`}
                                                icon={Smartphone}
                                                color="text-blue-600"
                                            />

                                            <StatCard
                                                title="Cash Income"
                                                value={
                                                    dashboardData.income.cash
                                                }
                                                icon={DollarSign}
                                                color="text-green-600"
                                                isCash={true}
                                            />

                                            <StatCard
                                                title="Pending Income"
                                                value={`NPR ${dashboardData.income.pending}`}
                                                icon={CreditCard}
                                                color="text-red-600"
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </>
                )}

                {isUser && (
                    <>
                        <div className="max-w-7xl mx-auto py-4">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-10">
                                Dashboard
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {cards.map((card, index) => {
                                    const Icon = card.icon;

                                    return (
                                        <Link
                                            key={index}
                                            href={card.link}
                                            className="block"
                                        >
                                            <div className="bg-white rounded-2xl p-6 min-h-[180px] cursor-pointer transition-all duration-300 shadow-xl hover:-translate-y-1 hover:shadow-2xl">
                                                {/* Card Top Breadcrumb */}
                                                <div className="flex items-center gap-2 mb-6">
                                                    <span className="text-xl font-semibold text-gray-800">
                                                        Home
                                                    </span>
                                                    <span className="text-sm text-gray-500">
                                                        | {card.breadcrumb}
                                                    </span>
                                                </div>

                                                {/* Card Content */}
                                                <div className="flex items-center gap-6">
                                                    <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-gray-100">
                                                        <Icon className="w-7 h-7 text-gray-700" />
                                                    </div>

                                                    <h3 className="text-lg font-medium text-gray-800">
                                                        {card.title}
                                                    </h3>
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    </>
                )}
            </AdminWrapper>
        </>
    );
};

export default Dashboard;
