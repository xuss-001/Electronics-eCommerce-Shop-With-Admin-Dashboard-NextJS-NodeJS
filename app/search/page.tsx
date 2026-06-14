"use client";

import { ProductItem, SectionTitle } from "@/components";
import apiClient from "@/lib/api";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { sanitize } from "@/lib/sanitize";
import { useSearchParams, useRouter, usePathname } from "next/navigation";

const MAX_SEARCH_LENGTH = 100;

interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

interface SearchResult {
  products: any[];
  pagination: PaginationInfo;
}

interface ApiError {
  error?: string;
}

const SearchPage = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const urlQuery = searchParams.get("search") || "";

  const [searchInput, setSearchInput] = useState<string>(urlQuery);
  const [products, setProducts] = useState<any[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(!!urlQuery);
  const [error, setError] = useState<string | null>(null);

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchSearchResults = useCallback(async (query: string, page: number) => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setProducts([]);
      setPagination(null);
      setLoading(false);
      setError(null);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.get(
        `/api/search?query=${encodeURIComponent(trimmedQuery)}&page=${page}`,
        { signal: abortController.signal }
      );

      if (abortController.signal.aborted) return;

      if (!data.ok) {
        console.error("Failed to fetch search results:", data.statusText);
        let errorMsg = "Failed to fetch search results";
        try {
          const errData: ApiError = await data.json();
          if (errData?.error) {
            errorMsg = errData.error;
          }
        } catch {
          // ignore
        }
        setError(errorMsg);
        setProducts([]);
        setPagination(null);
      } else {
        const result: SearchResult = await data.json();
        if (abortController.signal.aborted) return;
        setError(null);
        setProducts(result.products || []);
        setPagination(result.pagination || null);
      }
    } catch (error: any) {
      if (error?.name === "AbortError") return;
      console.error("Error fetching search results:", error);
      setError("An unexpected error occurred. Please try again.");
      setProducts([]);
      setPagination(null);
    } finally {
      if (!abortController.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const trimmedUrlQuery = urlQuery.trim();

    if (!trimmedUrlQuery) {
      setProducts([]);
      setPagination(null);
      setHasSearched(false);
      setLoading(false);
      setError(null);
      return;
    }

    if (searchInput !== trimmedUrlQuery) {
      setSearchInput(trimmedUrlQuery);
    }

    setCurrentPage(1);
    setHasSearched(true);
    fetchSearchResults(trimmedUrlQuery, 1);
  }, [urlQuery, fetchSearchResults]);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const trimmedInput = searchInput.trim();

    if (!trimmedInput) {
      setProducts([]);
      setPagination(null);
      setHasSearched(false);
      setError(null);
      if (urlQuery) {
        router.replace(`${pathname}`, { scroll: false });
      }
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      if (trimmedInput !== urlQuery.trim()) {
        router.replace(
          `${pathname}?search=${encodeURIComponent(trimmedInput)}`,
          { scroll: false }
        );
      }
    }, 300);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchInput, urlQuery, pathname, router]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handlePageChange = (newPage: number) => {
    if (!pagination || newPage < 1 || newPage > pagination.totalPages) return;
    setCurrentPage(newPage);
    fetchSearchResults(searchInput, newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const charCount = searchInput.length;
  const isOverLimit = charCount > MAX_SEARCH_LENGTH;

  return (
    <div>
      <SectionTitle title="Search Page" path="Home | Search" />
      <div className="max-w-screen-2xl mx-auto px-10 max-sm:px-5">
        <div className="py-10 flex justify-center">
          <div className="w-full max-w-2xl">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search for products..."
              maxLength={MAX_SEARCH_LENGTH}
              className={`w-full px-4 py-3 text-lg border-2 rounded-xl focus:outline-none transition-colors ${
                isOverLimit || error
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-300 focus:border-blue-500"
              }`}
            />
            <div className="flex justify-between mt-2 px-1 text-sm">
              <span className="text-gray-500">
                Case-insensitive search
              </span>
              <span className={isOverLimit ? "text-red-500 font-semibold" : "text-gray-500"}>
                {charCount}/{MAX_SEARCH_LENGTH}
              </span>
            </div>
            {error && (
              <div className="mt-2 px-3 py-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
                {error}
              </div>
            )}
          </div>
        </div>

        {hasSearched && searchInput && !error && (
          <h3 className="text-4xl text-center py-6 max-sm:text-3xl">
            Showing results for {sanitize(searchInput)}
            {pagination && (
              <span className="text-xl text-gray-500 ml-2">
                ({pagination.totalCount} found)
              </span>
            )}
          </h3>
        )}

        {loading && (
          <div className="flex justify-center py-10">
            <div className="text-xl text-gray-500">Loading...</div>
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-4 justify-items-center gap-x-2 gap-y-5 max-[1300px]:grid-cols-3 max-lg:grid-cols-2 max-[500px]:grid-cols-1">
            {products.length > 0 ? (
              products.map((product: any) => (
                <ProductItem key={product.id} product={product} color="black" />
              ))
            ) : hasSearched ? (
              <h3 className="text-3xl mt-5 text-center w-full col-span-full max-[1000px]:text-2xl max-[500px]:text-lg">
                No products found for specified query
              </h3>
            ) : null}
          </div>
        )}

        {!loading && !error && pagination && pagination.totalPages > 1 && (
          <div className="join flex justify-center py-16">
            <button
              className="join-item btn btn-lg bg-blue-500 text-white hover:bg-white hover:text-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              «
            </button>
            <button className="join-item btn btn-lg bg-blue-500 text-white hover:bg-white hover:text-blue-500">
              Page {currentPage} of {pagination.totalPages}
            </button>
            <button
              className="join-item btn btn-lg bg-blue-500 text-white hover:bg-white hover:text-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= pagination.totalPages}
            >
              »
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
