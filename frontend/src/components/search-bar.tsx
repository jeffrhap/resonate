"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Search, X } from "lucide-react";

// Search field states from the INPUTS & FORMS board; mobile adds the
// back chevron + Cancel affordance from the SEARCH · RESULTS screen.
export const SearchBar = ({ query, total }: { query: string; total?: string }) => {
  const router = useRouter();
  const [value, setValue] = useState(query);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(value.trim() ? `/search?q=${encodeURIComponent(value.trim())}` : "/search");
  };

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/"
        aria-label="Back"
        className="text-text-secondary transition-colors hover:text-text-primary lg:hidden"
      >
        <ChevronLeft size={22} />
      </Link>
      <form
        onSubmit={submit}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors focus-within:border-accent focus-within:ring-[3px] focus-within:ring-accent-soft lg:px-5 lg:py-3.5"
      >
        <Search size={18} aria-hidden className="shrink-0 text-text-secondary" />
        <label htmlFor="search-input" className="sr-only">
          Search artists, tracks and playlists
        </label>
        <input
          id="search-input"
          type="search"
          placeholder="SEARCH ARTISTS, TRACKS…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="min-w-0 flex-1 bg-transparent font-mono text-[13px] font-medium tracking-[0.8px] text-text-primary outline-none placeholder:text-text-tertiary"
        />
        {total && (
          <span className="hidden font-mono text-[11px] tracking-[1px] text-text-tertiary lg:block">
            {total}
          </span>
        )}
        {value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setValue("")}
            className="flex size-[26px] shrink-0 items-center justify-center rounded-full bg-surface-hover text-text-tertiary transition-colors hover:text-text-primary"
          >
            <X size={14} aria-hidden />
          </button>
        )}
      </form>
      <Link
        href="/"
        className="font-mono text-xs font-medium tracking-[0.8px] text-accent lg:hidden"
      >
        Cancel
      </Link>
    </div>
  );
};
