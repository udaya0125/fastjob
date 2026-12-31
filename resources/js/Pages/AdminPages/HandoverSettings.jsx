import AdminWrapper from "@/AdminWrapper/AdminWrapper";
import CalendarDateField from "@/Components/CalendarDateField";
import { Head, useForm } from "@inertiajs/react";
import { useState } from "react";

export default function HandoverSettings({ handoverDate }) {
    const form = useForm({ handover_date: handoverDate ?? "" });
    const [notice, setNotice] = useState("");

    const changeDate = (date) => {
        form.setData("handover_date", date);
        form.clearErrors("handover_date");
        setNotice("");
    };

    const save = (event) => {
        event.preventDefault();
        setNotice("");
        form.put(route("handover.update"), {
            preserveScroll: true,
            onSuccess: ({ props }) => {
                const savedDate = props.handoverDate ?? "";
                form.setData("handover_date", savedDate);
                form.setDefaults("handover_date", savedDate);
                setNotice(savedDate ? "Handover date saved." : "Handover date cleared.");
            },
        });
    };

    return (
        <AdminWrapper>
            <Head title="Handover Date" />
            <div className="max-w-xl py-4">
                <h1 className="mb-4 text-2xl font-bold text-gray-800">Handover Date</h1>
                <form onSubmit={save} aria-describedby="handover-help" className="space-y-4 rounded-lg border border-gray-200 bg-white p-5">
                    <p id="handover-help" className="text-sm text-gray-600">
                        New Data starts on this date. Earlier records appear in Archived Data.
                        Clear the date and save to show All Data across the application.
                    </p>
                    <CalendarDateField
                        label="Handover date"
                        name="handover_date"
                        value={form.data.handover_date}
                        onChange={changeDate}
                        required={false}
                        disabled={form.processing}
                        error={form.errors.handover_date}
                    />
                    <div className="flex flex-wrap items-center gap-3">
                        <button type="submit" disabled={form.processing} className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
                            Save date
                        </button>
                        <button type="button" disabled={form.processing || !form.data.handover_date} onClick={() => changeDate("")} className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 disabled:opacity-60">
                            Clear date
                        </button>
                        {notice && <p role="status" className="text-sm text-green-700">{notice}</p>}
                    </div>
                </form>
            </div>
        </AdminWrapper>
    );
}
