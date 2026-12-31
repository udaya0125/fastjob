import React, { cloneElement, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { components } from "react-select";

const rowHeight = 36;
const overscan = 5;

function MenuList({ children, focusedOption, innerRef, maxHeight, ...props }) {
    const listRef = useRef(null);
    const [firstRow, setFirstRow] = useState(0);
    const optionCount = Array.isArray(children) ? children.length : 0;
    const virtualized = optionCount > 30;
    const focusedIndex = useMemo(
        () => virtualized ? children.findIndex((child) => child.props.data === focusedOption) : -1,
        [children, focusedOption, virtualized],
    );

    const setListRef = useCallback((node) => {
        listRef.current = node;
        innerRef(node);
    }, [innerRef]);

    useLayoutEffect(() => {
        const list = listRef.current;
        if (!list || focusedIndex < 0) return;

        const top = focusedIndex * rowHeight;
        const bottom = top + rowHeight;
        if (top < list.scrollTop) {
            list.scrollTop = top;
        } else if (bottom > list.scrollTop + list.clientHeight) {
            list.scrollTop = bottom - list.clientHeight;
        }
        setFirstRow(Math.floor(list.scrollTop / rowHeight));
    }, [focusedIndex, focusedOption, maxHeight]);

    if (!virtualized) {
        return (
            <components.MenuList {...props} innerRef={innerRef} maxHeight={maxHeight}>
                {children}
            </components.MenuList>
        );
    }

    const visibleRows = Math.ceil(maxHeight / rowHeight);
    const visibleStart = Math.min(firstRow, optionCount - visibleRows);
    const start = Math.max(0, visibleStart - overscan);
    const end = Math.min(optionCount, visibleStart + visibleRows + overscan + 1);
    const rows = [];

    const renderRow = (index) => {
        const option = children[index];
        return cloneElement(option, {
            innerProps: {
                ...option.props.innerProps,
                "aria-posinset": index + 1,
                "aria-setsize": optionCount,
                style: {
                    position: "absolute",
                    insetInline: 0,
                    top: index * rowHeight,
                    height: rowHeight,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                },
            },
        });
    };

    // Keep the active descendant mounted while the user scrolls away from it.
    if (focusedIndex >= 0 && focusedIndex < start) rows.push(renderRow(focusedIndex));
    for (let index = start; index < end; index += 1) rows.push(renderRow(index));
    if (focusedIndex >= end) rows.push(renderRow(focusedIndex));

    return (
        <components.MenuList
            {...props}
            innerRef={setListRef}
            maxHeight={maxHeight}
            innerProps={{
                ...props.innerProps,
                onScroll: ({ currentTarget }) => setFirstRow(Math.floor(currentTarget.scrollTop / rowHeight)),
            }}
        >
            <div aria-hidden="true" style={{ height: optionCount * rowHeight }} />
            {rows}
        </components.MenuList>
    );
}

function Option({ innerProps, ...props }) {
    return (
        <components.Option
            {...props}
            innerProps={{
                ...innerProps,
                onMouseMove: undefined,
                onMouseOver: undefined,
                title: typeof props.children === "string" ? props.children : undefined,
            }}
        />
    );
}

export const visitorMenuComponents = { MenuList, Option };
