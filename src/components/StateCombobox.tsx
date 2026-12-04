"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { INDIAN_STATES_AND_UTS } from "@/constants/indianStates";

interface StateComboboxProps {
  value: string;
  onChange: (nextValue: string) => void;
  error?: string;
}

export function StateCombobox({ value, onChange, error }: StateComboboxProps) {
  const inputId = useId();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const filteredStates = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (!query) return INDIAN_STATES_AND_UTS;
    return INDIAN_STATES_AND_UTS.filter((state) =>
      state.toLowerCase().includes(query)
    );
  }, [value]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function handleSelect(stateName: string) {
    onChange(stateName);
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      setIsOpen(true);
      setActiveIndex(0);
      return;
    }

    if (!isOpen) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) =>
        filteredStates.length === 0 ? -1 : (prev + 1) % filteredStates.length
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        filteredStates.length === 0
          ? -1
          : (prev - 1 + filteredStates.length) % filteredStates.length
      );
    } else if (event.key === "Enter" && activeIndex >= 0 && filteredStates[activeIndex]) {
      event.preventDefault();
      handleSelect(filteredStates[activeIndex]);
    } else if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-sm font-semibold text-[#252525]"
      >
        State <span className="text-[#711B2B]">*</span>
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#711B2B]/60"
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search or enter state (e.g., Chhattisgarh)"
          autoComplete="off"
          className={`w-full rounded-xl border bg-white py-2.5 pl-10 pr-10 text-sm text-[#252525] placeholder:text-[#8E827C] transition focus:outline-none focus:ring-2 ${
            error
              ? "border-red-500 focus:border-red-500 focus:ring-red-200"
              : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
          }`}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Toggle state dropdown"
          onClick={() => setIsOpen((prev) => !prev)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#6E625D] hover:bg-[#F7F5F3] hover:text-[#711B2B]"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute z-30 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-[#DDD3C8] bg-white p-1.5 shadow-lg"
        >
          {filteredStates.length > 0 ? (
            filteredStates.map((stateName, index) => {
              const isSelected =
                value.trim().toLowerCase() === stateName.toLowerCase();
              const isActive = index === activeIndex;
              return (
                <li
                  key={stateName}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(stateName);
                  }}
                  className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                    isSelected
                      ? "bg-[#711B2B] font-semibold text-white"
                      : isActive
                        ? "bg-[#F7F5F3] text-[#252525]"
                        : "text-[#252525] hover:bg-[#F7F5F3]"
                  }`}
                >
                  <span>{stateName}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0" />}
                </li>
              );
            })
          ) : (
            <li className="px-3 py-2.5 text-xs text-[#6E625D]">
              No preset match. Using custom state:{" "}
              <span className="font-semibold text-[#252525]">{value}</span>
            </li>
          )}
        </ul>
      )}

      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
