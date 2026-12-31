import React, { forwardRef, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import Select from "react-select";
import { visitorMenuComponents } from "./VisitorSelectMenu";

const optionLabel = (option) => option.label;
const optionValue = (option) => option.value;
const customerLabel = (customer) => customer.name;
const customerValue = (customer) => String(customer.id ?? "");
const normalizeSearch = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

const selectStyles = {
    control: (base, { isFocused, selectProps }) => {
        const invalid = selectProps["aria-invalid"];
        const borderColor = invalid ? "#ef4444" : isFocused ? "#6366f1" : "#d1d5db";

        return {
            ...base,
            minHeight: 42,
            borderRadius: 8,
            borderColor,
            boxShadow: isFocused ? "0 0 0 2px rgba(99, 102, 241, 0.2)" : "none",
            "&:hover": { borderColor: invalid || isFocused ? borderColor : "#9ca3af" },
        };
    },
    input: (base) => ({
        ...base,
        "& input, & input:focus": {
            backgroundColor: "transparent",
            border: 0,
            boxShadow: "none",
            outline: "none",
        },
    }),
    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
    menuList: (base) => ({
        ...base,
        paddingBlock: 0,
        overscrollBehavior: "contain",
        overflowAnchor: "none",
    }),
    option: (base, { isFocused, isSelected }) => ({
        ...base,
        backgroundColor: isSelected ? "#6366f1" : isFocused ? "#eef2ff" : "white",
        color: isSelected ? "white" : "#374151",
        cursor: "pointer",
        "&:hover": { backgroundColor: isSelected ? "#6366f1" : "#eef2ff" },
    }),
};

const VisitorSelect = forwardRef(function VisitorSelect(
    { options, getOptionLabel = optionLabel, getOptionValue = optionValue, ...props },
    ref,
) {
    const [inputValue, setInputValue] = useState("");
    const searchIndex = useMemo(() => options.map((option) => ({
        option,
        text: normalizeSearch(`${getOptionLabel(option)} ${getOptionValue(option)}`),
    })), [options, getOptionLabel, getOptionValue]);
    const filteredOptions = useMemo(() => {
        const search = normalizeSearch(inputValue);
        return search
            ? searchIndex.filter(({ text }) => text.includes(search)).map(({ option }) => option)
            : options;
    }, [inputValue, options, searchIndex]);

    return (
        <Select
            ref={ref}
            options={filteredOptions}
            getOptionLabel={getOptionLabel}
            getOptionValue={getOptionValue}
            inputValue={inputValue}
            onInputChange={setInputValue}
            filterOption={null}
            placeholder="Select or type to search..."
            styles={selectStyles}
            components={visitorMenuComponents}
            menuPortalTarget={document.body}
            menuPosition="fixed"
            menuPlacement="auto"
            captureMenuScroll={false}
            maxMenuHeight={200}
            {...props}
        />
    );
});

export function VisitorCustomerSelect({ control, setValue, customers, ...props }) {
    const { options, nameCounts } = useMemo(() => {
        const nameCounts = new Map();
        const options = customers.map(({ id, name, contact_number }) => {
            nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
            return { id, name, contact_number: contact_number?.trim() ?? "" };
        });
        return { options, nameCounts };
    }, [customers]);

    return (
        <Controller
            name="customer"
            control={control}
            rules={{ required: "Name is required" }}
            render={({ field, fieldState }) => {
                const savedCustomer = field.value;
                const matchingOption = savedCustomer && options.find((option) =>
                    savedCustomer.id != null
                        ? option.id === savedCustomer.id
                        : option.name === savedCustomer.name &&
                          option.contact_number === savedCustomer.contact_number,
                );

                return (
                    <>
                        <VisitorSelect
                            {...field}
                            {...props}
                            aria-invalid={fieldState.invalid}
                            options={options}
                            value={matchingOption ?? savedCustomer}
                            getOptionLabel={customerLabel}
                            getOptionValue={customerValue}
                            formatOptionLabel={(customer, { context }) =>
                                context === "menu" && nameCounts.get(customer.name) > 1
                                    ? `${customer.name} · ${customer.contact_number || `#${customer.id}`}`
                                    : customer.name
                            }
                            onChange={(customer) => {
                                field.onChange(customer);
                                setValue("customer_number", customer?.contact_number ?? "", {
                                    shouldDirty: true,
                                    shouldValidate: true,
                                });
                            }}
                            loadingMessage={() => "Loading names..."}
                            noOptionsMessage={() => "No names found"}
                        />
                        {fieldState.error && (
                            <p className="text-red-500 text-xs mt-1">{fieldState.error.message}</p>
                        )}
                    </>
                );
            }}
        />
    );
}

export default VisitorSelect;
