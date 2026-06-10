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
  
  const { page, incrementPage, decrementPage, setPage } = usePaginationStore();
  const isInternalUpdateRef = useRef(false);

  useEffect(() => {
    if (isInternalUpdateRef.current) {
      isInternalUpdateRef.current = false;
      return;
    }

    const pageFromUrl = searchParams.get("page");
    if (pageFromUrl) {
      const pageNum = parseInt(pageFromUrl, 10);
      const clampedPage = isNaN(pageNum) ? 1 : Math.max(1, pageNum);
      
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
  }, [searchParams, setPage, page, pathname, router]);

  const updateUrlPage = (newPage: number) => {
    const safePage = Math.max(1, newPage);
    const params = new URLSearchParams(searchParams.toString());
    if (safePage === 1) {
      params.delete("page");
    } else {
      params.set("page", safePage.toString());
    }
    isInternalUpdateRef.current = true;
    const queryString = params.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  };

  const handleDecrement = () => {
    if (page > 1) {
      const newPage = page - 1;
      decrementPage();
      updateUrlPage(newPage);
    }
  };

  const handleIncrement = () => {
    const newPage = page + 1;
    incrementPage();
    updateUrlPage(newPage);
  };

  return (
    <div className="join flex justify-center py-16">
      <button
        className="join-item btn btn-lg bg-blue-500 text-white hover:bg-white hover:text-blue-500"
        onClick={handleDecrement}
      >
        «
      </button>
      <button className="join-item btn btn-lg bg-blue-500 text-white hover:bg-white hover:text-blue-500">
        Page {page}
      </button>
      <button
        className="join-item btn btn-lg bg-blue-500 text-white hover:bg-white hover:text-blue-500"
        onClick={handleIncrement}
      >
        »
      </button>
    </div>
  );
};

export default Pagination;
