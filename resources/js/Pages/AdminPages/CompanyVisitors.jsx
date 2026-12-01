import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import MyTable from "./MyTable";
import AdminWrapper from "@/AdminWrapper/AdminWrapper";
import { Download, Edit, Plus, Search, Trash2, X } from "lucide-react";
import EditCompanyVisitorForm from "@/EditFormComponents/EditCompanyVisitorForm";
import AddCompanyVisitorForm from "@/AddFormComponents/AddCompanyVisitorForm";
import { Head } from "@inertiajs/react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const navy = [9, 45, 84];
const pageWidth = 210;

const hasValue = (value) =>
    value !== null && value !== undefined && String(value).trim() !== "";

const normalize = (value) => String(value || "").trim().toLowerCase();

const formatDate = (value) => {
    if (!value) return "";
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(`${value}T00:00:00`)
        : new Date(value);

    return Number.isNaN(date.getTime())
        ? String(value)
        : date.toLocaleDateString("en-CA");
};

const experienceText = (value) =>
    String(value || "")
        .replace(/<li[^>]*>/gi, "- ")
        .replace(/<\/li>/gi, "\n")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/\n\s*\n/g, "\n")
        .replace(/[ \t]+/g, " ")
        .trim();

const drawFooter = (doc) => {
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setDrawColor(...navy);
    doc.setLineWidth(0.5);
    doc.line(12, pageHeight - 16, 48, pageHeight - 16);
    doc.line(162, pageHeight - 16, 198, pageHeight - 16);
    doc.setTextColor(20, 25, 35);
    doc.setFont("times", "bold");
    doc.setFontSize(10);
    doc.text(
        "Ref By Sunil Bhandari (Fast Job Solution) 9856008893",
        pageWidth / 2,
        pageHeight - 14,
        { align: "center" },
    );
};

const drawSectionTitle = (doc, title, y) => {
    doc.setFillColor(...navy);
    doc.roundedRect(15, y, Math.min(128, 18 + title.length * 2.7), 10, 5, 5, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("times", "bold");
    doc.setFontSize(15);
    doc.text(title, 21, y + 6.7);
    doc.setTextColor(20, 25, 35);
    return y + 16;
};

const generateCustomerCv = (customer) => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageHeight = doc.internal.pageSize.getHeight();

    // Decorative navy corners, matching the provided CV design.
    doc.setFillColor(...navy);
    doc.triangle(0, 0, 35, 0, 0, 35, "F");
    doc.triangle(pageWidth, pageHeight, pageWidth - 35, pageHeight, pageWidth, pageHeight - 35, "F");

    doc.setTextColor(...navy);
    doc.setFont("times", "bold");
    doc.setFontSize(30);
    doc.text("Curriculum Vitae", pageWidth / 2, 21, { align: "center" });
    doc.setDrawColor(...navy);
    doc.setLineWidth(0.55);
    doc.line(22, 27, 188, 27);
    doc.setFillColor(0, 91, 150);
    doc.rect(87, 26.2, 36, 1.6, "F");

    let y = 36;
    const personalRows = [
        ["Name", customer.name],
        ["Date of Birth", formatDate(customer.date_of_birth)],
        ["Father's Name", customer.father_name],
        ["Nationality", customer.nationality],
        ["Marital Status", customer.marital_status],
        ["Gender", customer.gender],
        ["Religion", customer.religion],
        ["Citizenship No.", customer.citizenship_number],
        ["Licence No.", customer.license_number],
    ].filter(([, value]) => hasValue(value));

    if (personalRows.length) {
        y = drawSectionTitle(doc, "Personal Information", y);
        doc.setFont("times", "bold");
        doc.setFontSize(11);
        personalRows.forEach(([label, value]) => {
            doc.text(label, 28, y);
            doc.text(":", 73, y);
            doc.setFont("times", "normal");
            doc.text(String(value), 83, y);
            doc.setFont("times", "bold");
            y += 7;
        });
        y += 3;
    }

    const contactRows = [
        ["Permanent Address", customer.permanent_address],
        ["Temporary Address", customer.temporary_address],
        ["Mobile No.", customer.contact_number],
    ].filter(([, value]) => hasValue(value));

    if (contactRows.length) {
        doc.setDrawColor(...navy);
        doc.setLineWidth(0.35);
        doc.line(15, y, 195, y);
        y += 6;
        y = drawSectionTitle(doc, "Contact Details", y);
        doc.setFont("times", "normal");
        doc.setFontSize(11);
        contactRows.forEach(([label, value]) => {
            doc.setFont("times", "bold");
            doc.text(label, 30, y);
            doc.text(":", 80, y);
            doc.setFont("times", "normal");
            doc.text(String(value), 88, y);
            y += 7;
        });
        y += 3;
    }

    const educations = (customer.educations || []).filter((education) =>
        [
            education.level,
            education.name_of_board,
            education.passed_year,
            education.gpa,
            education.remarks,
        ].some(hasValue),
    );

    if (educations.length) {
        doc.setDrawColor(...navy);
        doc.setLineWidth(0.35);
        doc.line(15, y, 195, y);
        y += 6;
        y = drawSectionTitle(doc, "Academic Qualification", y);
        autoTable(doc, {
            startY: y,
            margin: { left: 15, right: 15 },
            head: [["S.N.", "Level", "Name of Board", "Passed Year", "GPA/Division", "Remarks"]],
            body: educations.map((education, index) => [
                index + 1,
                education.level || "",
                education.name_of_board || "",
                education.passed_year || "",
                education.gpa || "",
                education.remarks || "",
            ]),
            theme: "grid",
            styles: { font: "times", fontSize: 9, cellPadding: 2.2, textColor: [20, 25, 35] },
            headStyles: { fillColor: navy, textColor: 255, fontStyle: "bold" },
            columnStyles: { 0: { cellWidth: 12 }, 1: { cellWidth: 28 }, 2: { cellWidth: 46 }, 3: { cellWidth: 30 }, 4: { cellWidth: 31 }, 5: { cellWidth: 28 } },
        });
        y = doc.lastAutoTable.finalY + 9;
    }

    const experience = experienceText(customer.experience);
    if (experience && y < pageHeight - 35) {
        doc.setDrawColor(...navy);
        doc.setLineWidth(0.35);
        doc.line(15, y, 195, y);
        y += 6;
        y = drawSectionTitle(doc, "Experience and Extra Qualification", y);
        doc.setFont("times", "normal");
        doc.setFontSize(11);
        const lines = doc.splitTextToSize(experience, 155);
        doc.text(lines, 28, y);
    }

    drawFooter(doc);
    const filename = String(customer.name || "customer")
        .trim()
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-|-$/g, "");
    doc.save(`${filename || "customer"}-cv.pdf`);
};

const CompanyVisitors = () => {
    const [allVisitor, setAllVisitor] = useState([]);
    const [allCustomers, setAllCustomers] = useState([]);
    const [allEmployers, setAllEmployers] = useState([]);
    const [confirmedVisitors, setConfirmedVisitors] = useState([]);
    const [otherVisitors, setOtherVisitors] = useState([]);
    const [filteredOtherVisitors, setFilteredOtherVisitors] = useState([]);
    const [reloadTrigger, setReloadTrigger] = useState(false);
    const [editingVisitor, setEditingVisitor] = useState(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [showEditForm, setShowEditForm] = useState(false);
    const [selectedConfirmedVisitor, setSelectedConfirmedVisitor] =
        useState(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchLoading, setSearchLoading] = useState(false);

    // For fetching the visitor data and separating confirmed visitors
    useEffect(() => {
        const fetchVisitor = async () => {
            try {
                // Do not replace the table with a loader during CRUD refreshes.
                const response = await axios.get(route("ourvisitors.index"));
                setAllVisitor(response.data);

                // Separate confirmed visitors from others
                const confirmed = response.data.filter(
                    (visitor) => visitor.status === "Confirm",
                );
                const others = response.data.filter(
                    (visitor) => visitor.status !== "Confirm",
                );

                setConfirmedVisitors(confirmed);
                setOtherVisitors(others);
                setFilteredOtherVisitors(others);
            } catch (error) {
                console.error("fetching error ", error);
            } finally {
                setLoading(false);
            }
        };

        fetchVisitor();
        const fetchCustomers = async () => {
            try {
                const response = await axios.get(route("ourcustomers.index"));
                setAllCustomers(response.data.data || response.data || []);
            } catch (error) {
                console.error("Error fetching customer details:", error);
                setAllCustomers([]);
            }
        };
        fetchCustomers();
        const fetchEmployers = async () => {
            try {
                const response = await axios.get(
                    route("ouremployersdetails.employeeindex"),
                );
                setAllEmployers(response.data.data || []);
            } catch (error) {
                console.error("Error fetching company:", error);
                setAllEmployers([]);
            }
        };
        fetchEmployers();
    }, [reloadTrigger]);

    // Search functionality for other visitors
    useEffect(() => {
        const searchVisitors = () => {
            if (!searchQuery.trim()) {
                setFilteredOtherVisitors(otherVisitors);
                return;
            }

            setSearchLoading(true);

            const query = searchQuery.toLowerCase().trim();
            const filtered = otherVisitors.filter((visitor) => {
                const name = visitor.name?.toLowerCase() || "";
                const companyName = visitor.companyname?.toLowerCase() || "";

                return name.includes(query) || companyName.includes(query);
            });

            setFilteredOtherVisitors(filtered);
            setSearchLoading(false);
        };

        // Debounce search to prevent excessive filtering
        const timer = setTimeout(() => {
            searchVisitors();
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery, otherVisitors]);

    // For delete the visitor
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this visitor?"))
            return;

        try {
            const response = await axios.delete(
                route("ourvisitors.destroy", { id: id }),
            );
            console.log(response.data);
            setReloadTrigger((prev) => !prev);
            if (selectedConfirmedVisitor?.id === id) {
                setSelectedConfirmedVisitor(null);
            }
        } catch (error) {
            console.log(error);
            alert("Failed to delete visitor");
        }
    };

    // handleedit
    const handleEdit = (visitor) => {
        setEditingVisitor(visitor);
        setShowEditForm(true);
    };

    // Handle update after the edit
    const handleUpdate = async (formData, id) => {
        try {
            formData.append("_method", "PUT");
            const response = await axios.post(
                route("ourvisitors.update", { id }),
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                },
            );
            setReloadTrigger((prev) => !prev);
            return response.data;
        } catch (error) {
            console.log("Error updating visitor", error);
            throw error;
        }
    };

    // Handle view confirmed visitor details
    const handleViewConfirmedDetails = (visitor) => {
        setSelectedConfirmedVisitor(visitor);
    };

    // Close confirmed visitor details
    const handleCloseConfirmedDetails = () => {
        setSelectedConfirmedVisitor(null);
    };

    // Update confirmed visitor details
    const handleUpdateConfirmedVisitor = async (updatedData) => {
        try {
            const formData = new FormData();
            Object.keys(updatedData).forEach((key) => {
                if (
                    updatedData[key] !== null &&
                    updatedData[key] !== undefined
                ) {
                    formData.append(key, updatedData[key]);
                }
            });

            const response = await handleUpdate(
                formData,
                selectedConfirmedVisitor.id,
            );
            setSelectedConfirmedVisitor(response.data);
            return response;
        } catch (error) {
            console.error("Error updating confirmed visitor", error);
            throw error;
        }
    };

    // Clear search
    const handleClearSearch = () => {
        setSearchQuery("");
    };

    const handleDownloadCv = (visitor) => {
        const visitorName = normalize(visitor.name);
        const visitorNumber = normalize(visitor.customer_number);
        const sameName = allCustomers.filter(
            (customer) => normalize(customer.name) === visitorName,
        );
        const customer =
            sameName.find(
                (item) => normalize(item.contact_number) === visitorNumber,
            ) || sameName[0];

        if (!customer) {
            alert(
                "No customer details were found for this visitor, so a CV cannot be generated.",
            );
            return;
        }

        generateCustomerCv(customer);
    };

    // Define columns for main table (other visitors)
    const columns = useMemo(
        () => [
            {
                Header: "ID",
                accessor: (row, i) => i + 1,
                id: "rowIndex",
                width: 60,
            },
            {
                Header: "Date",
                accessor: "date",
                Cell: ({ value }) => {
                    if (!value) return "-";
                    const date = new Date(value);
                    return date.toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                    });
                },
            },
            {
                Header: "Name",
                accessor: "name",
            },
            {
                Header: "Contact",
                accessor: "customer_number",
                Cell: ({ value }) => (
                    <a
                        href={`tel:${value}`}
                        className="text-blue-600 hover:text-blue-800 hover:underline"
                    >
                        {value}
                    </a>
                ),
            },
            {
                Header: "Company Name",
                accessor: "companyname",
            },
            {
                Header: "Position",
                accessor: "position",
            },
            {
                Header: "Status",
                accessor: "status",
                Cell: ({ value }) => {
                    const statusColors = {
                        Pending: "bg-yellow-100 text-yellow-800",
                        Confirm: "bg-green-100 text-green-800",
                        Training: "bg-blue-100 text-blue-800",
                        Rejected: "bg-red-100 text-red-800",
                    };
                    return (
                        <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[value] || "bg-gray-100 text-gray-800"}`}
                        >
                            {value?.charAt(0).toUpperCase() + value?.slice(1)}
                        </span>
                    );
                },
            },
            {
                Header: "Actions",
                accessor: "actions",
                Cell: ({ row }) => (
                    <div className="flex space-x-2">
                        <button
                            onClick={() => handleEdit(row.original)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                            title="Edit"
                        >
                            <Edit size={18} />
                        </button>
                        <button
                            onClick={() => handleDownloadCv(row.original)}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors"
                            title="Download CV"
                            aria-label={`Download CV for ${row.original.name}`}
                        >
                            <Download size={18} />
                        </button>
                        <button
                            onClick={() => handleDelete(row.original.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                            title="Delete"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                ),
            },
        ],
        [allCustomers],
    );

    return (
        <AdminWrapper>
            <Head title="Company Visitors" />
            <div className="py-4">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">
                            Company Visitors
                        </h1>
                        {/* <div className="text-sm text-gray-500">
                            Total: {allVisitor.length} visitors • Confirmed: {confirmedVisitors.length} • Others: {otherVisitors.length}
                        </div> */}
                    </div>
                    <button
                        onClick={() => {
                            setShowAddForm(true);
                        }}
                        className="px-4 py-2 flex items-center gap-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition duration-200"
                    >
                        <Plus size={18} />
                        <span>Create</span>
                    </button>
                </div>

                {/* Search Bar */}
                <div className="mb-6">
                    <div className="relative max-w-md">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search size={20} className="text-gray-400" />
                        </div>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by name or company name..."
                            className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        />
                        {searchQuery && (
                            <button
                                onClick={handleClearSearch}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                title="Clear search"
                            >
                                <X size={20} />
                            </button>
                        )}
                    </div>

                    {/* Search Info */}
                    {/* <div className="mt-2 flex items-center gap-4 text-sm text-gray-600">
                        <span>
                            Showing {filteredOtherVisitors.length} of {otherVisitors.length} visitors
                        </span>
                        {searchQuery && (
                            <span className="flex items-center gap-1">
                                <Search size={14} />
                                Searching for: "{searchQuery}"
                            </span>
                        )}
                        {searchLoading && (
                            <span className="text-blue-600 flex items-center gap-1">
                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                                Searching...
                            </span>
                        )}
                    </div> */}
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-16">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        <p className="mt-4 text-gray-600">
                            Loading visitors...
                        </p>
                    </div>
                )}

                {/* Table View */}
                {!loading && filteredOtherVisitors.length > 0 && (
                    <div>
                        <MyTable
                            columns={columns}
                            data={filteredOtherVisitors}
                            tableClassName="border-2 border-gray-200 rounded-lg overflow-hidden"
                        />
                    </div>
                )}

                {/* No Search Results State */}
                {!loading &&
                    searchQuery &&
                    filteredOtherVisitors.length === 0 && (
                        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                            <Search
                                size={48}
                                className="mx-auto text-gray-300 mb-4"
                            />
                            <p className="text-gray-400 text-lg mb-2">
                                No visitors found for "{searchQuery}"
                            </p>
                            <p className="text-gray-500 mb-4">
                                Try searching with different keywords
                            </p>
                            <div className="flex gap-3 justify-center">
                                <button
                                    onClick={handleClearSearch}
                                    className="text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    Clear search
                                </button>
                                {/* <span className="text-gray-300">|</span>
                            <button
                                onClick={() => {
                                    setShowAddForm(true);
                                }}
                                className="text-blue-600 hover:text-blue-700 font-medium"
                            >
                                Add new visitor
                            </button> */}
                            </div>
                        </div>
                    )}

                {/* Empty State (when no data at all) */}
                {!loading && !searchQuery && otherVisitors.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                        <p className="text-gray-400 text-lg">
                            No visitors added yet
                        </p>
                        <button
                            onClick={() => {
                                setShowAddForm(true);
                            }}
                            className="mt-4 flex items-center gap-2 mx-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors font-medium"
                        >
                            Add Your First Visitor
                        </button>
                    </div>
                )}

                {/* Add Form Modal */}
                {showAddForm && (
                    <AddCompanyVisitorForm
                        setReloadTrigger={setReloadTrigger}
                        onClose={() => {
                            setShowAddForm(false);
                        }}
                    />
                )}

                {/* Edit Form Modal */}
                {showEditForm && (
                    <EditCompanyVisitorForm
                        editingVisitor={editingVisitor}
                        setReloadTrigger={setReloadTrigger}
                        onClose={() => {
                            setShowEditForm(false);
                            setEditingVisitor(null);
                        }}
                        handleUpdate={handleUpdate}
                    />
                )}
            </div>
        </AdminWrapper>
    );
};

export default CompanyVisitors;
