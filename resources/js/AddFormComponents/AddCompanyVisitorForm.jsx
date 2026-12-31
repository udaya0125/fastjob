import { todayInNepal } from "@/Handover/visitDates";
import CalendarDateField from "@/Components/CalendarDateField";
import React, { useState, useEffect, useContext } from "react";
import { X } from "lucide-react";
import axios from "axios";
import { useForm, Controller } from "react-hook-form";
import VisitorSelect, { VisitorCustomerSelect } from "@/Components/VisitorSelect";
import { MainContextData } from "@/Context/MainContext";
import AddEmployerForm from "./AddEmployerForm";
import AddCustomerForm from "./AddCustomerForm";

const AddCompanyVisitorForm = ({ customers, customersLoading, setReloadTrigger, onClose }) => {
    const [submitting, setSubmitting] = useState(false);
    const [companyOptions, setCompanyOptions] = useState([]);
    const [companiesLoading, setCompaniesLoading] = useState(false);

    const {
        showAddForm,
        setShowAddForm,
        editingEmployer,
        setEditingEmployer,
        reloadEmployerTrigger,
        setReloadEmployerTrigger,
        handleAddNewEmployee,
    } = useContext(MainContextData);
    const {
        showForm,
        editingCustomer,
        handleFormClose,
        handleSuccess,
        handleAddNew,
    } = useContext(MainContextData);

    const {
        control,
        handleSubmit,
        reset,
        setValue,
        formState: { errors },
    } = useForm({
        defaultValues: {
            customer: null,
            customer_number: "",
            companyname: "",
            position: "",
            date: todayInNepal(),
            status: "Pending",
        },
    });

    // Add this useEffect to lock body scroll when form mounts
    useEffect(() => {
        // Lock body scroll
        document.body.style.overflow = "hidden";
        document.body.style.position = "fixed";
        document.body.style.width = "100%";

        // Cleanup function to restore scroll when component unmounts
        return () => {
            document.body.style.overflow = "unset";
            document.body.style.position = "static";
            document.body.style.width = "auto";
        };
    }, []); // Empty dependency array means this runs once on mount

    useEffect(() => {
        fetchCompanyOptions();
    }, []);

    // Fetch company names only
    const fetchCompanyOptions = async () => {
        try {
            setCompaniesLoading(true);
            const response = await axios.get(
                route("ouremployersdetails.employeeindex"),
            );
            const employers = response.data.data || [];

            // Extract company names only
            const companyOptionsSet = new Set();

            employers.forEach((employer) => {
                if (employer.name) companyOptionsSet.add(employer.name);
            });

            // Format company options
            const companyFormatted = Array.from(companyOptionsSet).map(
                (company) => ({
                    value: company,
                    label: company,
                }),
            );
            setCompanyOptions(companyFormatted);
        } catch (error) {
            console.error("Error fetching employers:", error);
            setCompanyOptions([]);
        } finally {
            setCompaniesLoading(false);
        }
    };

    // Handle Create User
    const handleCreate = async (formData) => {
        try {
            const response = await axios.post(
                route("ourvisitors.store"),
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
            console.log("Error creating user", error);
            throw error;
        }
    };

    // Handle form submission
    const onSubmit = async ({ customer, ...data }) => {
        // Basic validation
        if (!customer?.name || !data.customer_number || !data.companyname) {
            alert("Please fill in all required fields");
            return;
        }

        const formData = new FormData();
        formData.append("name", customer.name);

        // Append form data
        Object.keys(data).forEach((key) => {
            if (
                data[key] !== null &&
                data[key] !== undefined &&
                data[key] !== ""
            ) {
                formData.append(key, data[key]);
            }
        });

        try {
            setSubmitting(true);
            await handleCreate(formData);
            onClose();
            reset();
        } catch (error) {
            console.log("Error saving data", error);
            alert(
                error.response?.data?.message ||
                    "Failed to save visitor. Please check the form data.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Handle cancel
    const handleCancel = () => {
        reset();
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div
                className="bg-white rounded-xl shadow-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto relative"
                style={{ zIndex: 100 }}
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                        Add New Visitor
                    </h2>
                    <button
                        onClick={handleCancel}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>
                {showAddForm && (
                    <AddEmployerForm
                        editingEmployer={editingEmployer}
                        setEditingEmployer={setEditingEmployer}
                        reloadEmployerTrigger={reloadEmployerTrigger}
                        setReloadEmployerTrigger={setReloadEmployerTrigger}
                        onClose={() => {
                            setShowAddForm(false);
                            setEditingEmployer(null);
                        }}
                    />
                )}

                {showForm && (
                    <AddCustomerForm
                        editingCustomer={editingCustomer}
                        onClose={handleFormClose}
                        onSuccess={handleSuccess}
                    />
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Date Field */}
                        <Controller
                            name="date"
                            control={control}
                            rules={{ required: "Date is required" }}
                            render={({ field, fieldState }) => (
                                <CalendarDateField
                                    {...field}
                                    label="Date"
                                    disabled={submitting}
                                    error={fieldState.error?.message}
                                />
                            )}
                        />

                        {/* Name Field - React Select */}
                        <div className="relative">
                            <div className="flex items-center justify-between mb-1">
                                <label htmlFor="add-visitor-customer" className="block text-sm font-medium text-gray-700">
                                    Name<span className="text-red-500">*</span>
                                </label>
                                <button
                                    type="button"
                                    onClick={handleAddNew}
                                    className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-2 py-1 rounded-full flex items-center gap-1 transition-colors"
                                >
                                    <span>+</span>
                                    <span>Add New</span>
                                </button>
                            </div>
                            <VisitorCustomerSelect
                                inputId="add-visitor-customer"
                                control={control}
                                setValue={setValue}
                                customers={customers}
                                isLoading={customersLoading}
                                isDisabled={submitting}
                            />
                        </div>

                        {/* Contact Number Field */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Contact Number
                                <span className="text-red-500">*</span>
                            </label>
                            <Controller
                                name="customer_number"
                                control={control}
                                rules={{
                                    required: "Contact number is required",
                                    pattern: {
                                        value: /^[0-9\s\-+()]+$/,
                                        message:
                                            "Please enter a valid contact number",
                                    },
                                }}
                                render={({ field }) => (
                                    <input
                                        {...field}
                                        type="text"
                                        placeholder="Enter contact number"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        disabled={submitting}
                                    />
                                )}
                            />
                            {errors.customer_number && (
                                <p className="text-red-500 text-xs mt-1">
                                    {errors.customer_number.message}
                                </p>
                            )}
                        </div>

                        {/* Company Name Field - React Select */}
                        <div className="relative">
                            <div className="flex items-center justify-between mb-1">
                                <label htmlFor="add-visitor-company" className="block text-sm font-medium text-gray-700">
                                    Company Name
                                    <span className="text-red-500">*</span>
                                </label>
                                <button
                                    type="button"
                                    onClick={handleAddNewEmployee}
                                    className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-2 py-1 rounded-full flex items-center gap-1 transition-colors"
                                >
                                    <span>+</span>
                                    <span>Add New</span>
                                </button>
                            </div>
                            <Controller
                                name="companyname"
                                control={control}
                                rules={{ required: "Company name is required" }}
                                render={({ field, fieldState }) => (
                                    <VisitorSelect
                                        {...field}
                                        inputId="add-visitor-company"
                                        aria-invalid={fieldState.invalid}
                                        options={companyOptions}
                                        value={
                                            companyOptions.find(
                                                (option) =>
                                                    option.value ===
                                                    field.value,
                                            ) || null
                                        }
                                        onChange={(selected) =>
                                            field.onChange(
                                                selected?.value || "",
                                            )
                                        }
                                        isLoading={companiesLoading}
                                        loadingMessage={() =>
                                            "Loading companies..."
                                        }
                                        noOptionsMessage={() =>
                                            "No companies found"
                                        }
                                        isDisabled={submitting}
                                    />
                                )}
                            />
                            {errors.companyname && (
                                <p className="text-red-500 text-xs mt-1">
                                    {errors.companyname.message}
                                </p>
                            )}
                        </div>

                        {/* Position Field - Text Input */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Position<span className="text-red-500">*</span>
                            </label>
                            <Controller
                                name="position"
                                control={control}
                                render={({ field }) => (
                                    <input
                                        {...field}
                                        type="text"
                                        placeholder="Enter position (e.g., Manager, Director, etc.)"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        disabled={submitting}
                                    />
                                )}
                            />
                        </div>

                        {/* Status Field */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Status<span className="text-red-500">*</span>
                            </label>
                            <Controller
                                name="status"
                                control={control}
                                rules={{ required: "Status is required" }}
                                render={({ field }) => (
                                    <select
                                        {...field}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        disabled={submitting}
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="Confirm">Confirm</option>
                                        <option value="Training">
                                            Training
                                        </option>
                                        <option value="Rejected">
                                            Rejected
                                        </option>
                                    </select>
                                )}
                            />
                            {errors.status && (
                                <p className="text-red-500 text-xs mt-1">
                                    {errors.status.message}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-full hover:bg-gray-50 transition-colors"
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700  transition-colors flex items-center gap-2 disabled:opacity-50"
                        >
                            {submitting ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    Saving...
                                </>
                            ) : (
                                "Add Visitor"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddCompanyVisitorForm;
