// *********************
// Role of the component: Pagination for navigating the shop page
// Name of the component: Pagination.tsx
// Developer: Aleksandar Kuzmanovic
// Version: 1.0
// Component call: <Pagination />
// Input parameters: no input parameters
// Output: Component with the current page and buttons for incrementing and decrementing page
// *********************

"use client";
import { usePaginationStore } from "@/app/_zustand/paginationStore";
import React, { useEffect, useRef } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";

const Pagination = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const { page, totalPages, incrementPage, decrementPage, setPage } = usePaginationStore();
  const isInternalUpdateRef = useRef(false);

  useEffect(() => {
    if (isInternalUpdateRef.current) {
      isInternalUpdateRef.current = false;
      return;
    }

    const pageFromUrl = searchParams.get("page");
    if (pageFromUrl) {
      const pageNum = parseInt(pageFromUrl, 10);
      const clampedPage = isNaN(pageNum) ? 1 : Math.max(1, Math.min(pageNum, totalPages));
      
      if (clampedPage !== page) {
        setPage(clampedPage);
      }
      
      if (pageNum !== clampedPage) {
        const params = new URLSearchParams(searchParams.toString());
        if (clampedPage === 1) {
          params.delete("page");
        } else {
          params.set("page", clampedPage.toString());
        }
        isInternalUpdateRef.current = true;
        const queryString = params.toString();
        router.replace(queryString ? `${pathname}?${queryString}` : pathname);
      }
    } else if (page !== 1) {
      setPage(1);
    }
  }, [searchParams, setPage, page, totalPages, pathname, router]);

  const updateUrlPage = (newPage: number) => {
    const safePage = Math.max(1, Math.min(newPage, totalPages));
    const params = new URLSearchParams(searchParams.toString());
    if (safePage === 1) {
      params.delete("page");
    } else {
      params.set("page", safePage.toString());
    }
    isInternalUpdateRef.current = true;
    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname);
  };

  const isFirstPage = page <= 1;
  const isLastPage = page >= totalPages;

  const handleDecrement = () => {
    if (!isFirstPage) {
      const newPage = page - 1;
      decrementPage();
      updateUrlPage(newPage);
    }
  };

  const handleIncrement = () => {
    if (!isLastPage) {
      const newPage = page + 1;
      incrementPage();
      updateUrlPage(newPage);
    }
  };

  return (
    <div className="join flex justify-center items-center py-16 gap-x-2">
      <button
        className={`join-item btn btn-lg ${isFirstPage ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-blue-500 text-white hover:bg-white hover:text-blue-500"}`}
        onClick={handleDecrement}
        disabled={isFirstPage}
        aria-label="Previous page"
      >
        «
      </button>
      <div className="join-item btn btn-lg bg-blue-500 text-white select-none">
        Page {page} / {totalPages}
      </div>
      <button
        className={`join-item btn btn-lg ${isLastPage ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-blue-500 text-white hover:bg-white hover:text-blue-500"}`}
        onClick={handleIncrement}
        disabled={isLastPage}
        aria-label="Next page"
      >
        {isLastPage ? "Last" : "»"}
      </button>
    </div>
  );
};

export default Pagination;
