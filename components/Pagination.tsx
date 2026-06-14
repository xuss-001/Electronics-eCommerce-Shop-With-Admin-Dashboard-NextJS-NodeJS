// *********************
// Role of the component: Pagination for navigating the shop page
// Name of the component: Pagination.tsx
// Developer: Aleksandar Kuzmanovic
// Version: 1.0
// Component call: <Pagination pageKey="shop" />
// Input parameters: pageKey: string - unique key to isolate pagination per page
// Output: Component with the current page and buttons for incrementing and decrementing page
// *********************

"use client";
import { usePaginationStore } from "@/app/_zustand/paginationStore";
import React, { useEffect } from "react";
import { usePathname } from "next/navigation";

interface PaginationProps {
  pageKey?: string;
}

const Pagination = ({ pageKey }: PaginationProps) => {
  const pathname = usePathname();
  const resolvedKey = pageKey ?? pathname;
  const { getPage, incrementPage, decrementPage, resetPage } = usePaginationStore();
  const page = getPage(resolvedKey);

  useEffect(() => {
    return () => {
      resetPage(resolvedKey);
    };
  }, [resolvedKey, resetPage]);

  return (
    <div className="join flex justify-center py-16">
      <button
        className="join-item btn btn-lg bg-blue-500 text-white hover:bg-white hover:text-blue-500"
        onClick={() => decrementPage(resolvedKey)}
      >
        «
      </button>
      <button className="join-item btn btn-lg bg-blue-500 text-white hover:bg-white hover:text-blue-500">
        Page {page}
      </button>
      <button
        className="join-item btn btn-lg bg-blue-500 text-white hover:bg-white hover:text-blue-500"
        onClick={() => incrementPage(resolvedKey)}
      >
        »
      </button>
    </div>
  );
};

export default Pagination;
