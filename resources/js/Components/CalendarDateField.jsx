import React, { forwardRef, useMemo } from "react";
import { DualCalendarPicker } from "hrms-dual-calendar-picker";
import "hrms-dual-calendar-picker/styles.css";

const CalendarDateField = forwardRef(function CalendarDateField(
    { value = "", onChange, required = true, ...props },
    ref,
) {
    const date = useMemo(() => ({ english: value }), [value]);

    return (
        <DualCalendarPicker
            {...props}
            ref={ref}
            value={date}
            onChange={({ english }) => onChange(english)}
            required={required}
            allowEmpty={!required}
        />
    );
});

export default CalendarDateField;
