"use client";
import React from "react";
import { Icon } from "@iconify/react";
import Link from "next/link";
import { Button } from "@heroui/react";

import { Product } from "@/app/types/shop";

interface ProductCardsProps {
    data: Product[];
    onAddToCart?: (product: Product) => void;
    addingProductId?: string | null;
}

export function ProductCards({ data, onAddToCart, addingProductId }: ProductCardsProps) {
    if (!data || data.length === 0) {
        return <div className="p-4 text-center text-default-500">No data</div>;
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {data.map((product) => (
                <div
                    key={product.id}
                    className="flex flex-col bg-white dark:bg-default-100 border border-default-200 rounded-large shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                >
                    <div className="h-48 w-full p-4 bg-white flex items-center justify-center border-b border-default-100">
                        <img
                            src={product.image}
                            alt={product.title}
                            className="max-h-full max-w-full object-contain"
                        />
                    </div>
                    <div className="p-4 flex flex-col flex-1 gap-2">
                        <span className="text-tiny text-default-500 uppercase font-bold tracking-wider">
                            {product.category}
                        </span>
                        <h3 className="text-sm font-medium line-clamp-2 min-h-[40px] text-default-800">
                            {product.title}
                        </h3>
                        <div className="flex justify-between items-center mt-auto pt-3">
                            <span className="text-lg font-bold text-default-900">
                                ${product.price.toFixed(2)}
                            </span>
                            <div className="flex items-center gap-1 text-sm text-default-600">
                                <Icon icon="lucide:star" className="text-warning-500 text-base" />
                                <span className="font-medium">{product.rating?.rate}</span>
                                <span className="text-default-400 text-xs">({product.rating?.count})</span>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-2">
                            <Button
                                as={Link}
                                href={`/products/${product.id}`}
                                size="sm"
                                variant="flat"
                                className="flex-1"
                            >
                                Details
                            </Button>
                            <Button
                                size="sm"
                                color="primary"
                                className="flex-1"
                                onPress={() => onAddToCart?.(product)}
                                isLoading={addingProductId === product.id}
                            >
                                Add to Cart
                            </Button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
