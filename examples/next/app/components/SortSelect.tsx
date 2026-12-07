"use client";

import { useRouter } from "next/navigation";
import { Select } from "@freshcery/react";

const options = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "name", label: "A–Z" },
];

interface SortSelectProps {
  value: string;
  category: string;
  query: string;
}

export function SortSelect({ value, category, query }: SortSelectProps) {
  const router = useRouter();

  return (
    <label className="sort-select">
      <span>Sort</span>
      <Select
        value={value}
        onChange={(event) => {
          const params = new URLSearchParams();
          if (category !== "all") params.set("category", category);
          if (query) params.set("q", query);
          if (event.target.value !== "featured") params.set("sort", event.target.value);
          const queryString = params.toString();
          router.push(queryString ? `/shop?${queryString}` : "/shop", { scroll: false });
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </label>
  );
}
