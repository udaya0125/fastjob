import React from "react";
import { Printer } from "lucide-react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import printStyles from "./customerCv.css?inline";

const hasValue = (value) =>
    value != null && String(value).trim() !== "";

function experienceText(value) {
    const template = document.createElement("template");
    template.innerHTML = String(value ?? "")
        .replace(/<li\b[^>]*>/gi, "\n• ")
        .replace(/<\/(?:div|li|p|h[1-6])>|<br\s*\/?>/gi, "\n");
    template.content.querySelectorAll("script, style").forEach((node) => node.remove());

    return template.content.textContent
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .join("\n");
}

function DetailSection({ title, rows }) {
    const fields = rows.filter(([, value]) => hasValue(value));
    if (!fields.length) return null;

    return (
        <section>
            <h2>{title}</h2>
            <dl className="details">
                {fields.map(([label, value]) => (
                    <div key={label}>
                        <dt>{label}</dt>
                        <dd>{String(value).trim()}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

const educationColumns = [
    ["Level", "level"],
    ["Name of Board", "name_of_board"],
    ["Passed Year", "passed_year"],
    ["GPA/Division", "gpa"],
    ["Remarks", "remarks"],
];

function CustomerCv({ customer }) {
    const name = String(customer.name ?? "").trim();
    const personalRows = [
        ["Date of Birth", customer.date_of_birth?.slice(0, 10)],
        ["Father's Name", customer.father_name],
        ["Nationality", customer.nationality],
        ["Marital Status", customer.marital_status],
        ["Gender", customer.gender],
        ["Religion", customer.religion],
        ["Citizenship No.", customer.citizenship_number],
        ["Licence No.", customer.license_number],
    ];
    const contactRows = [
        ["Permanent Address", customer.permanent_address],
        ["Temporary Address", customer.temporary_address],
        ["Mobile No.", customer.contact_number],
    ];
    const educations = (customer.educations ?? []).filter((education) =>
        educationColumns.some(([, field]) => hasValue(education[field])),
    );
    const experience = experienceText(customer.experience);

    return (
        <table className="sheet" role="presentation">
            <thead aria-hidden="true"><tr><td /></tr></thead>
            <tfoot aria-hidden="true"><tr><td /></tr></tfoot>
            <tbody>
                <tr>
                    <td>
                        <main>
                            <header>
                                {name && <p>Curriculum Vitae</p>}
                                <h1>{name || "Curriculum Vitae"}</h1>
                            </header>
                            <DetailSection title="Personal Information" rows={personalRows} />
                            <DetailSection title="Contact Details" rows={contactRows} />
                            {educations.length > 0 && (
                                <section>
                                    <h2>Academic Qualification</h2>
                                    <table className="education">
                                        <thead>
                                            <tr>
                                                <th scope="col">S.N.</th>
                                                {educationColumns.map(([label, field]) => (
                                                    <th key={field} scope="col">{label}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {educations.map((education, index) => (
                                                <tr key={education.id ?? index}>
                                                    <td>{index + 1}</td>
                                                    {educationColumns.map(([, field]) => (
                                                        <td key={field}>{education[field]}</td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </section>
                            )}
                            {experience && (
                                <section>
                                    <h2>Experience and Extra Qualification</h2>
                                    <p className="experience">{experience}</p>
                                </section>
                            )}
                            <footer>Ref By Sunil Bhandari (Fast Job Solution) 9856008893</footer>
                        </main>
                    </td>
                </tr>
            </tbody>
        </table>
    );
}

let closePrintFrame;

export function printCustomerCv(customer) {
    closePrintFrame?.();
    const frame = document.createElement("iframe");
    frame.title = "Customer CV print preview";
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    Object.assign(frame.style, {
        position: "fixed",
        left: "-10000px",
        width: "1px",
        height: "1px",
        border: "0",
    });
    frame.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Curriculum Vitae</title><style>${printStyles}</style></head><body><div id="customer-cv"></div></body></html>`;

    let root;
    const cleanup = () => {
        root?.unmount();
        frame.remove();
        if (closePrintFrame === cleanup) closePrintFrame = null;
    };

    frame.addEventListener("load", () => {
        const printWindow = frame.contentWindow;
        try {
            root = createRoot(frame.contentDocument.getElementById("customer-cv"));
            flushSync(() => root.render(<CustomerCv customer={customer} />));
            printWindow.addEventListener("afterprint", cleanup, { once: true });
            printWindow.focus();
            printWindow.print();
        } catch {
            cleanup();
            window.alert("Could not open the print dialog. Please try again.");
        }
    }, { once: true });

    closePrintFrame = cleanup;
    document.body.append(frame);
}

export function PrintCvButton({ customerName, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors"
            title="Print CV"
            aria-label={`Print CV for ${customerName}`}
        >
            <Printer size={18} aria-hidden="true" />
        </button>
    );
}
