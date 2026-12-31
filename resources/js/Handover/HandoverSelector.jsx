import { Link, router, usePage } from "@inertiajs/react";
import { useState } from "react";
import { scopeLabels } from "./useHandoverData";

export default function HandoverSelector() {
    const { auth, handover } = usePage().props;
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(false);

    if (!handover) return null;

    const selectScope = (event) => {
        setSaving(true);
        setError(false);
        router.patch(route("handover.scope"), { scope: event.target.value }, {
            preserveScroll: true,
            onError: () => setError(true),
            onFinish: () => setSaving(false),
        });
    };

    return (
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm">
            <label htmlFor="handover-scope" className="font-medium text-gray-700">Data period</label>
            <select
                id="handover-scope"
                className="rounded-md border-gray-300 text-sm"
                value={handover.scope}
                onChange={selectScope}
                disabled={saving || !handover.date}
            >
                {Object.entries(scopeLabels).map(([value, label]) => (
                    <option key={value} value={value} disabled={!handover.date && value !== "all"}>
                        {label}
                    </option>
                ))}
            </select>
            {handover.date ? (
                <span className="text-gray-600">Handover date {handover.date}</span>
            ) : auth.user?.roles === "Admin" ? (
                <Link href={route("handover.edit")} className="text-blue-700 underline">Set the handover date</Link>
            ) : (
                <span className="text-gray-600">Handover date pending</span>
            )}
            {saving && <span role="status" className="text-gray-600">Changing period…</span>}
            {error && <span role="alert" className="text-red-700">The period could not be changed.</span>}
        </div>
    );
}
