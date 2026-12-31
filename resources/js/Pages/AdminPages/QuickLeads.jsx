import React, { useMemo, useState } from "react";
import axios from "axios";
import { Head } from "@inertiajs/react";
import { Edit, Plus, Search, Trash2, X } from "lucide-react";
import AdminWrapper from "@/AdminWrapper/AdminWrapper";
import MyTable from "./MyTable";
import { useHandoverData } from "@/Handover/useHandoverData";

const emptyForm = { name: "", phone_number: "", interested_in: "", remarks: "" };

const QuickLeads = () => {
    const [revision, setRevision] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [editingLead, setEditingLead] = useState(null);
    const [formIsOpen, setFormIsOpen] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const { data: leads, loading, error } = useHandoverData(
        "quick-leads.index",
        { revision },
    );

    const filteredLeads = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return leads;
        return leads.filter((lead) =>
            [lead.name, lead.phone_number, lead.interested_in, lead.remarks]
                .some((value) => value?.toLowerCase().includes(query)),
        );
    }, [leads, searchQuery]);

    const openForm = (lead = null) => {
        setFormIsOpen(true);
        setEditingLead(lead);
        setForm(lead ? {
            name: lead.name ?? "",
            phone_number: lead.phone_number ?? "",
            interested_in: lead.interested_in ?? "",
            remarks: lead.remarks ?? "",
        } : emptyForm);
        setFormError("");
    };

    const closeForm = () => {
        setFormIsOpen(false);
        setEditingLead(null);
        setForm(emptyForm);
        setFormError("");
    };

    const saveLead = async (event) => {
        event.preventDefault();
        setSaving(true);
        setFormError("");
        try {
            if (editingLead) {
                await axios.put(route("quick-leads.update", { id: editingLead.id }), form);
            } else {
                await axios.post(route("quick-leads.store"), form);
            }
            setRevision((value) => !value);
            closeForm();
        } catch (saveError) {
            const errors = saveError.response?.data?.errors;
            setFormError(errors ? Object.values(errors).flat().join(" ") : "Could not save this quick lead.");
        } finally {
            setSaving(false);
        }
    };

    const deleteLead = async (lead) => {
        if (!window.confirm(`Delete the quick lead for ${lead.name}?`)) return;
        try {
            await axios.delete(route("quick-leads.destroy", { id: lead.id }));
            setRevision((value) => !value);
        } catch {
            window.alert("Could not delete this quick lead.");
        }
    };

    const columns = useMemo(() => [
         {
                Header: "ID",
                accessor: (row, i) => i + 1,
                id: "rowIndex",
                width: 60,
            },
        { Header: "Name", accessor: "name" },
        { Header: "Phone Number", accessor: "phone_number" },
        { Header: "Interested In", accessor: "interested_in" },
       {
    Header: "Remarks",
    accessor: (row) => row.remarks || "-",
},
        {
            Header: "Actions",
            id: "actions",
            accessor: "id",
            disableSortBy: true,
            Cell: ({ row }) => (
                <div className="flex gap-2">
                    <button onClick={() => openForm(row.original)} className="rounded-full p-2 text-blue-600 transition-colors hover:bg-blue-50" title="Edit lead" aria-label={`Edit ${row.original.name}`}>
                        <Edit size={16} />
                    </button>
                    <button onClick={() => deleteLead(row.original)} className="rounded-full p-2 text-red-600 transition-colors hover:bg-red-50" title="Delete lead" aria-label={`Delete ${row.original.name}`}>
                        <Trash2 size={16} />
                    </button>
                </div>
            ),
        },
    ], []);

    return (
        <AdminWrapper dataError={error}>
            <Head title="Quick Leads" />
            <div className="py-4">
                <div className="mb-8 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-800 lg:text-3xl">Quick Leads</h1>
                    <button onClick={() => openForm()} className="flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-white transition hover:bg-indigo-700">
                        <Plus size={18} /> Create
                    </button>
                </div>

                <div className="relative mb-6 max-w-md">
                    <Search size={20} className="pointer-events-none absolute inset-y-0 left-3 my-auto text-gray-400" />
                    <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search quick leads..." className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500" />
                </div>

                {formIsOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) closeForm(); }}>
                        <form onSubmit={saveLead} className="w-full max-w-lg rounded-xl bg-white shadow-xl">
                            <div className="flex items-center justify-between border-b p-5">
                                <h2 className="text-xl font-semibold text-gray-900">{editingLead ? "Edit Quick Lead" : "Add Quick Lead"}</h2>
                                <button type="button" onClick={closeForm} className="rounded-full p-1 text-gray-500 hover:bg-gray-100" aria-label="Close form"><X size={22} /></button>
                            </div>
                            <div className="space-y-4 p-5">
                                {[
                                    ["name", "Name", "Enter customer name"],
                                    ["phone_number", "Phone Number", "Enter phone number"],
                                    ["interested_in", "Interested In", "What are they interested in?"],
                                ].map(([field, label, placeholder]) => (
                                    <label key={field} className="block text-sm font-medium text-gray-700">
                                        {label} <span className="text-red-600" aria-hidden="true">*</span>
                                        <input required type="text" placeholder={placeholder} value={form[field]} onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
                                    </label>
                                ))}
                                <label className="block text-sm font-medium text-gray-700">
                                    Remarks <span className="text-gray-400">(optional)</span>
                                    <textarea
                                        rows={3}
                                        placeholder="Add any remarks"
                                        value={form.remarks}
                                        onChange={(event) => setForm((current) => ({ ...current, remarks: event.target.value }))}
                                        className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                </label>
                                {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}
                            </div>
                            <div className="flex justify-end gap-3 border-t p-5">
                                <button type="button" onClick={closeForm} className="rounded-full bg-gray-100 px-4 py-2 text-gray-700 hover:bg-gray-200">Cancel</button>
                                <button type="submit" disabled={saving} className="rounded-full bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700 disabled:opacity-60">{saving ? "Saving..." : editingLead ? "Update" : "Save"}</button>
                            </div>
                        </form>
                    </div>
                )}

                {loading ? (
                    <div className="py-16 text-center text-gray-600">Loading quick leads...</div>
                ) : filteredLeads.length ? (
                    <MyTable columns={columns} data={filteredLeads} />
                ) : (
                    <div className="rounded-xl border border-gray-200 bg-white py-16 text-center text-gray-500">
                        {searchQuery ? "No quick leads match your search." : "No quick leads yet. Create one to get started."}
                    </div>
                )}
            </div>
        </AdminWrapper>
    );
};

export default QuickLeads;
