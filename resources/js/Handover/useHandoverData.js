import { usePage } from "@inertiajs/react";
import axios from "axios";
import { useEffect, useState } from "react";

const emptyRows = [];

export const scopeLabels = {
    all: "All Data",
    new: "New Data",
    archived: "Archived Data",
};

export function useHandoverData(routeNames, { revision, enabled = true } = {}) {
    const handover = usePage().props.handover;
    const scope = handover?.scope ?? "all";
    const key = `${handover?.date ?? ""}:${scope}`;
    const [result, setResult] = useState(null);
    const [failedKey, setFailedKey] = useState(null);

    useEffect(() => {
        if (!enabled) return;

        const controller = new AbortController();
        const { signal } = controller;
        const fetchRows = async (name) => {
            const { data } = await axios.get(route(name), {
                params: { data_scope: scope },
                signal,
            });
            return data.data ?? data;
        };

        setFailedKey(null);
        const request = Array.isArray(routeNames)
            ? Promise.all(routeNames.map(fetchRows))
            : fetchRows(routeNames);

        request.then((data) => {
            if (!signal.aborted) setResult({ key, data });
        }).catch((error) => {
            if (signal.aborted) return;
            console.error("Could not load business data", error);
            setFailedKey(key);
        });

        return () => controller.abort();
    }, [enabled, key, revision, routeNames, scope]);

    const hasResult = result?.key === key;
    const error = failedKey === key;

    return {
        data: hasResult ? result.data : emptyRows,
        loading: enabled && !hasResult && !error,
        error,
        handover,
        scopeKey: key,
    };
}
