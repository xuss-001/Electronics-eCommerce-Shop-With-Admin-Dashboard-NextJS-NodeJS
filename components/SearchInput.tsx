"use client";
import { useRouter, usePathname } from "next/navigation";
import React, { useState } from "react";
import { sanitize } from "@/lib/sanitize";

const MAX_SEARCH_LENGTH = 100;

const SearchInput = () => {
  const [searchInput, setSearchInput] = useState<string>("");
  const router = useRouter();
  const pathname = usePathname();

  const charCount = searchInput.length;
  const isOverLimit = charCount > MAX_SEARCH_LENGTH;
  const isEmpty = !searchInput.trim();

  const searchProducts = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed || isOverLimit) return;

    const sanitizedSearch = sanitize(trimmed);
    const targetUrl = `/search?search=${encodeURIComponent(sanitizedSearch)}`;

    if (pathname.startsWith("/search")) {
      router.replace(targetUrl, { scroll: false });
    } else {
      router.push(targetUrl);
    }
    setSearchInput("");
  };

  return (
    <form className="flex w-full justify-center" onSubmit={searchProducts}>
      <div className="w-[70%] max-sm:w-full">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Type here"
          maxLength={MAX_SEARCH_LENGTH}
          className={`bg-gray-50 input input-bordered w-full rounded-r-none outline-none focus:outline-none ${
            isOverLimit ? "input-error" : ""
          }`}
        />
        {charCount > 0 && (
          <div className={`text-xs mt-1 px-2 ${isOverLimit ? "text-red-500" : "text-gray-400"}`}>
            {charCount}/{MAX_SEARCH_LENGTH}
          </div>
        )}
      </div>
      <button
        type="submit"
        className="btn bg-blue-500 text-white rounded-l-none rounded-r-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={isEmpty || isOverLimit}
      >
        Search
      </button>
    </form>
  );
};

export default SearchInput;
