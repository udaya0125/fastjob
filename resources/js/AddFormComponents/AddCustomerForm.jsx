// import React, { useState, useEffect } from "react";
// import { X } from "lucide-react";
// import axios from "axios";

// const AddCustomerForm = ({ editingCustomer, onClose, onSuccess }) => {
//     const [submitting, setSubmitting] = useState(false);
//     const [customerForm, setCustomerForm] = useState({
//         name: "",
//         reference_by: "",
//         permanent_address: "",
//         temporary_address: "",
//         contact_number: "",
//         experience: "",
//         interested_in: "",
//     });

//     // Add this useEffect to lock body scroll when form mounts
//     useEffect(() => {
//         // Lock body scroll
//         document.body.style.overflow = "hidden";
//         document.body.style.position = "fixed";
//         document.body.style.width = "100%";

//         // Cleanup function to restore scroll when component unmounts
//         return () => {
//             document.body.style.overflow = "unset";
//             document.body.style.position = "static";
//             document.body.style.width = "auto";
//         };
//     }, []); // Empty dependency array means this runs once on mount

//     // Use Effect for setting form data when editing
//     useEffect(() => {
//         if (editingCustomer) {
//             setCustomerForm({
//                 name: editingCustomer.name || "",
//                 reference_by: editingCustomer.reference_by || "",
//                 permanent_address: editingCustomer.permanent_address || "",
//                 temporary_address: editingCustomer.temporary_address || "",
//                 contact_number: editingCustomer.contact_number || "",
//                 experience: editingCustomer.experience || "",
//                 interested_in: editingCustomer.interested_in || "",
//             });
//         } else {
//             // Reset form for new customer
//             setCustomerForm({
//                 name: "",
//                 reference_by: "",
//                 permanent_address: "",
//                 temporary_address: "",
//                 contact_number: "",
//                 experience: "",
//                 interested_in: "",
//             });
//         }
//     }, [editingCustomer]);

//     // Handle Submit
//     const handleSubmit = async (e) => {
//         e.preventDefault();

//         // Basic validation
//         if (!customerForm.name.trim() || !customerForm.contact_number.trim()) {
//             alert("Please fill in all required fields");
//             return;
//         }

//         try {
//             setSubmitting(true);

//             if (editingCustomer) {
//                 // Editing existing customer
//                 await axios.put(
//                     route("ourcustomers.update", { id: editingCustomer.id }),
//                     customerForm,
//                 );
//             } else {
//                 // Creating new customer
//                 await axios.post(route("ourcustomers.store"), customerForm);
//             }

//             onSuccess();
//         } catch (error) {
//             console.log("Error saving data", error);
//             alert(error.response?.data?.message || "Something went wrong!");
//         } finally {
//             setSubmitting(false);
//         }
//     };

//     // Handle change
//     const handleChange = (e) => {
//         const { name, value } = e.target;
//         setCustomerForm((prev) => ({
//             ...prev,
//             [name]: value,
//         }));
//     };

//     return (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
//             <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
//                 {/* Header - Same as AddEmployerForm */}
//                 <div className="flex justify-between items-center mb-6">
//                     <h2 className="text-2xl font-bold text-gray-800">
//                         {editingCustomer ? "Edit Customer" : "Add New Customer"}
//                     </h2>
//                     <button
//                         onClick={onClose}
//                         className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//                     >
//                         <X size={24} />
//                     </button>
//                 </div>

//                 {/* Form - Same layout as AddEmployerForm */}
//                 <form onSubmit={handleSubmit} className="space-y-4">
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                         {/* Name */}
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-1">
//                                 Name<span className="text-red-500">*</span>
//                             </label>
//                             <input
//                                 type="text"
//                                 name="name"
//                                 value={customerForm.name}
//                                 onChange={handleChange}
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//                                 placeholder="Enter customer name"
//                                 required
//                                 disabled={submitting}
//                             />
//                         </div>

//                         {/* Contact Number */}
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-1">
//                                 Contact Number
//                                 <span className="text-red-500">*</span>
//                             </label>
//                             <input
//                                 type="text"
//                                 name="contact_number"
//                                 value={customerForm.contact_number}
//                                 onChange={handleChange}
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//                                 placeholder="Enter contact number"
//                                 required
//                                 disabled={submitting}
//                             />
//                         </div>

//                         {/* Reference By */}
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-1">
//                                 Reference By
//                             </label>
//                             <input
//                                 type="text"
//                                 name="reference_by"
//                                 value={customerForm.reference_by}
//                                 onChange={handleChange}
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//                                 placeholder="Who referred this customer?"
//                                 disabled={submitting}
//                             />
//                         </div>

//                         {/* Experience */}
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-1">
//                                 Experience
//                                 <span className="text-red-500">*</span>
//                             </label>
//                             <input
//                                 type="text"
//                                 name="experience"
//                                 value={customerForm.experience}
//                                 onChange={handleChange}
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//                                 placeholder="e.g., 5 years in sales"
//                                 disabled={submitting}
//                             />
//                         </div>
//                     </div>

//                     {/* Address Section - Both addresses in one line */}
//                     <div className="flex flex-col md:flex-row gap-4">
//                         {/* Permanent Address */}
//                         <div className="flex-1">
//                             <label className="block text-sm font-medium text-gray-700 mb-1">
//                                 Permanent Address
//                                 <span className="text-red-500">*</span>
//                             </label>
//                             <textarea
//                                 name="permanent_address"
//                                 value={customerForm.permanent_address}
//                                 onChange={handleChange}
//                                 rows="2"
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
//                                 placeholder="Enter permanent address"
//                                 disabled={submitting}
//                             />
//                         </div>

//                         {/* Temporary Address */}
//                         <div className="flex-1">
//                             <label className="block text-sm font-medium text-gray-700 mb-1">
//                                 Temporary Address
//                                 <span className="text-red-500">*</span>
//                             </label>
//                             <textarea
//                                 name="temporary_address"
//                                 value={customerForm.temporary_address}
//                                 onChange={handleChange}
//                                 rows="2"
//                                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
//                                 placeholder="Enter temporary address"
//                                 disabled={submitting}
//                             />
//                         </div>
//                     </div>

//                     {/* Interested In */}
//                     <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Interested In<span className="text-red-500">*</span>
//                         </label>
//                         <input
//                             type="text"
//                             name="interested_in"
//                             value={customerForm.interested_in}
//                             onChange={handleChange}
//                             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//                             placeholder="e.g., Real Estate, Cars, etc."
//                             disabled={submitting}
//                         />
//                     </div>

//                     {/* Form Actions - Same as AddEmployerForm */}
//                     <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
//                         <button
//                             type="button"
//                             onClick={onClose}
//                             className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-50 transition-colors"
//                             disabled={submitting}
//                         >
//                             Cancel
//                         </button>
//                         <button
//                             type="submit"
//                             className="px-4 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50"
//                             disabled={submitting}
//                         >
//                             {submitting ? (
//                                 <>
//                                     <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
//                                     {editingCustomer
//                                         ? "Updating..."
//                                         : "Saving..."}
//                                 </>
//                             ) : editingCustomer ? (
//                                 "Update Customer"
//                             ) : (
//                                 "Add Customer"
//                             )}
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// };

// export default AddCustomerForm;



import React, { useState, useEffect } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import axios from "axios";
import ReactQuill from "react-quill";
import {
    createDualDate,
    DualCalendarPicker,
    EMPTY_DUAL_DATE,
} from "hrms-dual-calendar-picker";
import "react-quill/dist/quill.snow.css";
import "hrms-dual-calendar-picker/styles.css";

const quillModules = {
    toolbar: [
        [{ header: [1, 2, 3, false] }],
        ["bold", "italic", "underline"],
        [{ list: "ordered" }, { list: "bullet" }],
        ["link"],
        ["clean"],
    ],
};

const quillFormats = [
    "header",
    "bold",
    "italic",
    "underline",
    "list",
    "bullet",
    "link",
];

const emptyEducation = () => ({
    level: "",
    name_of_board: "",
    passed_year: "",
    gpa: "",
    remarks: "",
});

const emptyForm = {
    name: "",
    reference_by: "",
    permanent_address: "",
    temporary_address: "",
    contact_number: "",
    experience: "",
    interested_in: "",
    date_of_birth: "",
    father_name: "",
    nationality: "",
    gender: "",
    religion: "",
    marital_status: "",
    citizenship_number: "",
    license_number: "",
};

const inputClass =
    "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent";
const labelClass = "block text-sm font-medium text-gray-700 mb-1";

const yesterdayDate = () => {
    const date = new Date();
    date.setDate(date.getDate() - 1);

    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const AddCustomerForm = ({ editingCustomer, onClose, onSuccess }) => {
    const [submitting, setSubmitting] = useState(false);
    const [customerForm, setCustomerForm] = useState(emptyForm);
    const [dateOfBirth, setDateOfBirth] = useState(EMPTY_DUAL_DATE);
    const [educations, setEducations] = useState([emptyEducation()]);

    // Lock body scroll when form mounts
    useEffect(() => {
        document.body.style.overflow = "hidden";
        document.body.style.position = "fixed";
        document.body.style.width = "100%";

        return () => {
            document.body.style.overflow = "unset";
            document.body.style.position = "static";
            document.body.style.width = "auto";
        };
    }, []);

    // Set form data when editing
    useEffect(() => {
        if (editingCustomer) {
            const englishDate = editingCustomer.date_of_birth
                ? String(editingCustomer.date_of_birth).slice(0, 10)
                : "";

            setCustomerForm({
                name: editingCustomer.name || "",
                reference_by: editingCustomer.reference_by || "",
                permanent_address: editingCustomer.permanent_address || "",
                temporary_address: editingCustomer.temporary_address || "",
                contact_number: editingCustomer.contact_number || "",
                experience: editingCustomer.experience || "",
                interested_in: editingCustomer.interested_in || "",
                date_of_birth: englishDate,
                father_name: editingCustomer.father_name || "",
                nationality: editingCustomer.nationality || "",
                gender: editingCustomer.gender || "",
                religion: editingCustomer.religion || "",
                marital_status: editingCustomer.marital_status || "",
                citizenship_number: editingCustomer.citizenship_number || "",
                license_number: editingCustomer.license_number || "",
            });
            setDateOfBirth(
                englishDate ? createDualDate(englishDate) : EMPTY_DUAL_DATE,
            );

            setEducations(
                editingCustomer.educations?.length
                    ? editingCustomer.educations.map((edu) => ({
                          level: edu.level || "",
                          name_of_board: edu.name_of_board || "",
                          passed_year: edu.passed_year || "",
                          gpa: edu.gpa || "",
                          remarks: edu.remarks || "",
                      }))
                    : [emptyEducation()],
            );
        } else {
            setCustomerForm(emptyForm);
            setDateOfBirth(EMPTY_DUAL_DATE);
            setEducations([emptyEducation()]);
        }
    }, [editingCustomer]);



    // Handle change
    const handleChange = (e) => {
        const { name, value } = e.target;
        setCustomerForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const copyPermanentAddress = () => {
        setCustomerForm((prev) => ({
            ...prev,
            temporary_address: prev.permanent_address,
        }));
    };

    const handleDateOfBirthChange = (date) => {
        setDateOfBirth(date);
        setCustomerForm((prev) => ({
            ...prev,
            date_of_birth: date.english || "",
        }));
    };

    // Rich text editor change (Quill returns <p><br></p> when empty)
    const handleExperienceChange = (value) => {
        const isEmpty = !value || value === "<p><br></p>";
        setCustomerForm((prev) => ({
            ...prev,
            experience: isEmpty ? "" : value,
        }));
    };

    // Education handlers
    const handleEducationChange = (index, field, value) => {
        setEducations((prev) =>
            prev.map((edu, i) =>
                i === index ? { ...edu, [field]: value } : edu,
            ),
        );
    };

    const addEducation = () => {
        setEducations((prev) => [...prev, emptyEducation()]);
    };

    const removeEducation = (index) => {
        setEducations((prev) => prev.filter((_, i) => i !== index));
    };

    // Handle Submit
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Basic validation
        if (
            !customerForm.name.trim() ||
            !customerForm.contact_number.trim() ||
            !customerForm.date_of_birth
        ) {
            alert("Please fill in all required fields");
            return;
        }

        // Drop education rows that are completely blank
        const cleanedEducations = educations.filter((edu) =>
            Object.values(edu).some((v) => String(v).trim() !== ""),
        );

        const payload = {
            ...customerForm,
            educations: cleanedEducations,
        };

        try {
            setSubmitting(true);

            if (editingCustomer) {
                await axios.put(
                    route("ourcustomers.update", { id: editingCustomer.id }),
                    payload,
                );
            } else {
                await axios.post(route("ourcustomers.store"), payload);
            }

            onSuccess();
        } catch (error) {
            console.log("Error saving data", error);
            const errors = error.response?.data?.errors;
            if (errors) {
                alert(
                    Object.values(errors)
                        .flat()
                        .slice(0, 5)
                        .join("\n"),
                );
            } else {
                alert(
                    error.response?.data?.message || "Something went wrong!",
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                        {editingCustomer ? "Edit Customer" : "Add New Customer"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Name */}
                        <div>
                            <label className={labelClass}>
                                Name<span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={customerForm.name}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="Enter customer name"
                                required
                                disabled={submitting}
                            />
                        </div>

                        {/* Contact Number */}
                        <div>
                            <label className={labelClass}>
                                Contact Number
                                <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="contact_number"
                                value={customerForm.contact_number}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="Enter contact number"
                                required
                                disabled={submitting}
                            />
                        </div>

                        {/* Date of Birth */}
                        <div>
                            <DualCalendarPicker
                                label="Date of Birth"
                                value={dateOfBirth}
                                onChange={handleDateOfBirthChange}
                                maxDate={yesterdayDate()}
                                required
                                disabled={submitting}
                            />
                        </div>

                        {/* Father Name */}
                        <div>
                            <label className={labelClass}>
                                Father's Name
                                <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="father_name"
                                value={customerForm.father_name}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="Enter father's name"
                                required
                                disabled={submitting}
                            />
                        </div>

                        {/* Gender */}
                        <div>
                            <label className={labelClass}>
                                Gender<span className="text-red-500">*</span>
                            </label>
                            <select
                                name="gender"
                                value={customerForm.gender}
                                onChange={handleChange}
                                className={inputClass}
                                required
                                disabled={submitting}
                            >
                                <option value="">Select gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        {/* Marital Status */}
                        <div>
                            <label className={labelClass}>
                                Marital Status
                                <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="marital_status"
                                value={customerForm.marital_status}
                                onChange={handleChange}
                                className={inputClass}
                                required
                                disabled={submitting}
                            >
                                <option value="">Select marital status</option>
                                <option value="Single">Single</option>
                                <option value="Married">Married</option>
                                <option value="Divorced">Divorced</option>
                                <option value="Widowed">Widowed</option>
                            </select>
                        </div>

                        {/* Nationality */}
                        <div>
                            <label className={labelClass}>
                                Nationality
                                <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="nationality"
                                value={customerForm.nationality}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="Enter nationality"
                                required
                                disabled={submitting}
                            />
                        </div>

                        {/* Religion */}
                        <div>
                            <label className={labelClass}>
                                Religion<span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="religion"
                                value={customerForm.religion}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="Enter religion"
                                required
                                disabled={submitting}
                            />
                        </div>

                        {/* Citizenship Number */}
                        <div>
                            <label className={labelClass}>
                                Citizenship Number
                                <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="citizenship_number"
                                value={customerForm.citizenship_number}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="Enter citizenship number"
                                required
                                disabled={submitting}
                            />
                        </div>

                        {/* License Number (optional) */}
                        <div>
                            <label className={labelClass}>License Number</label>
                            <input
                                type="text"
                                name="license_number"
                                value={customerForm.license_number}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="Enter license number (optional)"
                                disabled={submitting}
                            />
                        </div>

                        {/* Reference By */}
                        <div>
                            <label className={labelClass}>Reference By</label>
                            <input
                                type="text"
                                name="reference_by"
                                value={customerForm.reference_by}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="Who referred this customer?"
                                disabled={submitting}
                            />
                        </div>

                        {/* Interested In */}
                        <div>
                            <label className={labelClass}>
                                Interested In
                                <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="interested_in"
                                value={customerForm.interested_in}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="e.g., Real Estate, Cars, etc."
                                disabled={submitting}
                            />
                        </div>
                    </div>

                    {/* Address Section - Both addresses in one line */}
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Permanent Address */}
                        <div className="flex-1">
                            <label className={labelClass}>
                                Permanent Address
                                <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="permanent_address"
                                value={customerForm.permanent_address}
                                onChange={handleChange}
                                rows="2"
                                className={`${inputClass} resize-none`}
                                placeholder="Enter permanent address"
                                disabled={submitting}
                            />
                        </div>

                        {/* Temporary Address */}
                        <div className="flex-1">
                            <div className="flex items-center justify-between gap-2 mb-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Temporary Address
                                    <span className="text-red-500">*</span>
                                </label>
                                <button
                                    type="button"
                                    onClick={copyPermanentAddress}
                                    disabled={
                                        submitting ||
                                        !customerForm.permanent_address.trim()
                                    }
                                    className="text-xs font-medium text-indigo-600 hover:text-indigo-800 disabled:cursor-not-allowed disabled:text-gray-400"
                                >
                                    Same as permanent address
                                </button>
                            </div>
                            <textarea
                                name="temporary_address"
                                value={customerForm.temporary_address}
                                onChange={handleChange}
                                rows="2"
                                className={`${inputClass} resize-none`}
                                placeholder="Enter temporary address"
                                disabled={submitting}
                            />
                        </div>
                    </div>

                    {/* Experience - Rich Text Editor */}
                    <div>
                        <label className={labelClass}>
                            Experience
                            <span className="text-red-500">*</span>
                        </label>
                        <div className="[&_.ql-editor]:min-h-[140px] [&_.ql-container]:rounded-b-lg [&_.ql-toolbar]:rounded-t-lg">
                            <ReactQuill
                                theme="snow"
                                value={customerForm.experience}
                                onChange={handleExperienceChange}
                                modules={quillModules}
                                formats={quillFormats}
                                placeholder="e.g., 5 years in sales"
                                readOnly={submitting}
                            />
                        </div>
                    </div>

                    {/* Education Section */}
                    <div className="border border-gray-200 rounded-xl p-4">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="text-lg font-semibold text-gray-800">
                                Education
                            </h3>
                            <button
                                type="button"
                                onClick={addEducation}
                                disabled={submitting}
                                className="px-3 py-1.5 flex items-center gap-1 text-sm bg-indigo-50 text-indigo-700 rounded-full hover:bg-indigo-100 transition-colors disabled:opacity-50"
                            >
                                <Plus size={16} />
                                Add Education
                            </button>
                        </div>

                        {educations.length === 0 && (
                            <p className="text-sm text-gray-500">
                                No education added.
                            </p>
                        )}

                        <div
                            className={`space-y-4 ${
                                educations.length > 5
                                    ? "max-h-[620px] overflow-y-auto pr-2"
                                    : ""
                            }`}
                        >
                            {educations.map((edu, index) => (
                                <div
                                    key={index}
                                    className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 bg-gray-50 rounded-lg"
                                >
                                    <div className="md:col-span-12 text-sm font-semibold text-gray-600">
                                        SN: {index + 1}
                                    </div>

                                    {/* Level */}
                                    <div className="md:col-span-3">
                                        <label className={labelClass}>
                                            Level
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            value={edu.level}
                                            onChange={(e) =>
                                                handleEducationChange(
                                                    index,
                                                    "level",
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="e.g., Bachelor"
                                            disabled={submitting}
                                        />
                                    </div>

                                    {/* Board / University */}
                                    <div className="md:col-span-4">
                                        <label className={labelClass}>
                                            Name of Board / University
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            value={edu.name_of_board}
                                            onChange={(e) =>
                                                handleEducationChange(
                                                    index,
                                                    "name_of_board",
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="Board / University"
                                            disabled={submitting}
                                        />
                                    </div>

                                    {/* Passed Year */}
                                    <div className="md:col-span-2">
                                        <label className={labelClass}>
                                            Passed Year
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={4}
                                            value={edu.passed_year}
                                            onChange={(e) =>
                                                handleEducationChange(
                                                    index,
                                                    "passed_year",
                                                    e.target.value.replace(
                                                        /\D/g,
                                                        "",
                                                    ),
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="2020"
                                            disabled={submitting}
                                        />
                                    </div>

                                    {/* GPA */}
                                    <div className="md:col-span-3">
                                        <label className={labelClass}>
                                            GPA / Percentage
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            value={edu.gpa}
                                            onChange={(e) =>
                                                handleEducationChange(
                                                    index,
                                                    "gpa",
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="e.g., 3.6"
                                            disabled={submitting}
                                        />
                                    </div>

                                    {/* Remarks */}
                                    <div className="md:col-span-11">
                                        <label className={labelClass}>
                                            Remarks
                                        </label>
                                        <input
                                            type="text"
                                            value={edu.remarks}
                                            onChange={(e) =>
                                                handleEducationChange(
                                                    index,
                                                    "remarks",
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="Optional remarks"
                                            disabled={submitting}
                                        />
                                    </div>

                                    {/* Remove */}
                                    <div className="md:col-span-1 flex items-end">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeEducation(index)
                                            }
                                            disabled={submitting}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors disabled:opacity-50"
                                            title="Remove education"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-50 transition-colors"
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                            disabled={submitting}
                        >
                            {submitting ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    {editingCustomer
                                        ? "Updating..."
                                        : "Saving..."}
                                </>
                            ) : editingCustomer ? (
                                "Update Customer"
                            ) : (
                                "Add Customer"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddCustomerForm;
