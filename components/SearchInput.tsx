"use client";
import { useRouter, usePathname } from "next/navigation";
import React, { useState } from "react";
import { sanitize } from "@/lib/sanitize";

const SearchInput = () => {
  const [searchInput, setSearchInput] = useState<string>("");
  const router = useRouter();
  const pathname = usePathname();

  const searchProducts = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) return;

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
      <input
        type="text"
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        placeholder="Type here"
        className="bg-gray-50 input input-bordered w-[70%] rounded-r-none outline-none focus:outline-none max-sm:w-full"
      />
      <button type="submit" className="btn bg-blue-500 text-white rounded-l-none rounded-r-xl hover:bg-blue-600 disabled:opacity-50"
        disabled={!searchInput.trim()}
      >
        Search
      </button>
    </form>
  );
};

export default SearchInput;
