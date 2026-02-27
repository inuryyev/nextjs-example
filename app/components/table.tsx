
"use client";
import React, { useCallback } from "react";
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    Chip
} from "@heroui/react";
import { Icon } from "@iconify/react";

export interface Column {
    key: string;
    label: string;
}

export interface RowData {
    id: string | number;
    [key: string]: unknown;
}

interface DataTableProps {
    columns: Column[];
    data: RowData[];
    emptyContent?: string;
    onViewRow?: (row: RowData) => void;
    onAddToCartRow?: (row: RowData) => void;
}

export function DataTable({
    columns,
    data,
    emptyContent = "No rows to display.",
    onViewRow,
    onAddToCartRow,
}: DataTableProps) {
    const renderCell = useCallback((item: RowData, columnKey: React.Key): React.ReactNode => {
        const keyString = String(columnKey);


        const cellValue = keyString.includes('.')
            ? keyString.split('.').reduce<unknown>((obj, keyPart) => {
                if (!obj || typeof obj !== "object") {
                    return undefined;
                }
                return (obj as Record<string, unknown>)[keyPart];
            }, item)
            : item[keyString as keyof RowData];

        switch (keyString) {
            case "status":
                return (
                    <Chip
                        color={cellValue === "Active" ? "success" : "danger"}
                        size="sm"
                        variant="flat"
                    >
                        {cellValue as string}
                    </Chip>
                );
            case "actions":
                return (
                    <div className="flex items-center gap-3">
                        <button
                            className="text-default-400 hover:text-primary transition-colors cursor-pointer outline-none"
                            onClick={() => onViewRow?.(item)}
                            type="button"
                            aria-label="View details"
                        >
                            <Icon icon="lucide:eye" className="text-lg" />
                        </button>
                        <button
                            className="text-default-400 hover:text-success transition-colors cursor-pointer outline-none"
                            onClick={() => onAddToCartRow?.(item)}
                            type="button"
                            aria-label="Add to cart"
                        >
                            <Icon icon="lucide:shopping-cart" className="text-lg" />
                        </button>
                        <button
                            className="text-default-400 hover:text-secondary transition-colors cursor-pointer outline-none"
                            type="button"
                            aria-label="Edit (placeholder)"
                        >
                            <Icon icon="lucide:edit" className="text-lg" />
                        </button>
                        <button
                            className="text-default-400 hover:text-danger transition-colors cursor-pointer outline-none"
                            type="button"
                            aria-label="Delete (placeholder)"
                        >
                            <Icon icon="lucide:trash-2" className="text-lg" />
                        </button>
                    </div>
                );
            case "image":
                return (
                    <img src={cellValue as string} alt="image" className="w-10 h-10 rounded-full" />
                );
            default:
                if (cellValue == null) {
                    return "";
                }
                if (
                    typeof cellValue === "string" ||
                    typeof cellValue === "number" ||
                    typeof cellValue === "boolean"
                ) {
                    return cellValue;
                }
                return String(cellValue);
        }
    }, [onAddToCartRow, onViewRow]);

    return (
        <Table
            aria-label="Data table component"
            shadow="md"
            classNames={{
                wrapper: "border-none shadow-md",
                th: "bg-default-100 text-default-600 font-medium"
            }}
        >
            <TableHeader columns={columns}>
                {(column) => (
                    <TableColumn
                        key={column.key}
                        align={column.key === "actions" ? "center" : "start"}
                    >
                        {column.label}
                    </TableColumn>
                )}
            </TableHeader>
            <TableBody items={data} emptyContent={emptyContent}>
                {(item) => (
                    <TableRow key={item.id}>
                        {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                    </TableRow>
                )}
            </TableBody>
        </Table>
    );
}
