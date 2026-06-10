"use client";

import { useEffect } from "react";
import { usePaginationStore } from "@/app/_zustand/paginationStore";

interface PaginationBridgeProps {
  totalPages: number;
  page: number;
}

export default function PaginationBridge({ totalPages, page }: PaginationBridgeProps) {
  const { setTotalPages, setPage } = usePaginationStore();

  useEffect(() => {
    setTotalPages(totalPages);
    setPage(page);
  }, [totalPages, page, setTotalPages, setPage]);

  return null;
}
