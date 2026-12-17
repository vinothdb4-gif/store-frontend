"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addMonths, subMonths, isSameDay, isSameMonth, isBefore, isAfter, parseISO, differenceInCalendarDays } from "date-fns";

interface DateRangePickerProps {
  startDate: Date | null;
  endDate: Date | null;
  onChange: (start: Date | null, end: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  blockedRanges?: { start: Date; end: Date }[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function DateRangePicker({
  startDate,
  endDate,
  onChange,
  minDate = new Date(),
  maxDate,
  disabledDates = [],
  blockedRanges = [],
  placeholder = "Select dates",
  className = "",
  disabled = false,
}: DateRangePickerProps) {
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(startDate || new Date()));
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (inputRef.current && !inputRef.current.contains(event.target as Node) &&
          popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isDateDisabled = (date: Date) => {
    if (isBefore(date, minDate)) return true;
    if (maxDate && isAfter(date, maxDate)) return true;
    if (disabledDates.some(d => isSameDay(d, date))) return true;
    return false;
  };

  const isDateInRange = (date: Date) => {
    if (!startDate || !endDate) return false;
    return !isBefore(date, startDate) && !isAfter(date, endDate);
  };

  const isDateRangeStart = (date: Date) => Boolean(startDate && isSameDay(date, startDate));
  const isDateRangeEnd = (date: Date) => Boolean(endDate && isSameDay(date, endDate));

  const isDateBlocked = (date: Date) => {
    return blockedRanges.some(range => 
      !isBefore(date, range.start) && !isAfter(date, range.end)
    );
  };

  const handleDayClick = (date: Date) => {
    if (isDateDisabled(date) || isDateBlocked(date)) return;

    if (!startDate || (startDate && endDate)) {
      onChange(date, null);
    } else if (isBefore(date, startDate)) {
      onChange(date, startDate);
    } else {
      onChange(startDate, date);
    }
  };

  const handleDayHover = (date: Date) => {
    if (!startDate || endDate) return;
    if (isDateDisabled(date) || isDateBlocked(date)) return;
    setHoverDate(date);
  };

  const isHoverInRange = (date: Date) => {
    if (!hoverDate || !startDate) return false;
    if (isBefore(hoverDate, startDate)) {
      return !isBefore(date, hoverDate) && !isAfter(date, startDate);
    }
    return !isBefore(date, startDate) && !isAfter(date, hoverDate);
  };

  const daysInMonth = () => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    const days: Date[] = [];
    let day = start;
    while (!isAfter(day, end)) {
      days.push(day);
      day = addDays(day, 1);
    }
    return days;
  };

  const formatDisplay = () => {
    if (!startDate && !endDate) return placeholder;
    if (startDate && !endDate) return format(startDate, "MMM d, yyyy");
    if (startDate && endDate) return `${format(startDate, "MMM d")} - ${format(endDate, "MMM d, yyyy")}`;
    return placeholder;
  };

  const monthYear = format(currentMonth, "MMMM yyyy");

  return (
    <div className={`relative ${className}`}>
      <button
        ref={inputRef}
        type="button"
        className={`
          w-full px-4 py-2.5 rounded-lg border transition-colors duration-200
          bg-white text-left
          focus:outline-none focus:ring-2 focus:ring-offset-0
          ${startDate || endDate
            ? "border-blue-300 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
            : "border-slate-300 focus:ring-blue-500 focus:border-blue-500 text-slate-500"
          }
        `}
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <span className="flex items-center justify-between w-full">
          <span>{formatDisplay()}</span>
          <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4 4m4-4l-4-4m-8 4H4m0 0l4 4m-4-4l4-4" />
          </svg>
        </span>
      </button>

      {isOpen && (
        <div
          ref={popoverRef}
          className="absolute z-50 mt-2 w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden"
          role="dialog"
          aria-label="Date range picker"
        >
          <div className="p-4 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <button
                type="button"
                className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                aria-label="Previous month"
              >
                <ChevronLeftIcon className="w-5 h-5 text-slate-600" />
              </button>
              <span className="font-medium text-slate-900">{monthYear}</span>
              <button
                type="button"
                className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                aria-label="Next month"
              >
                <ChevronRightIcon className="w-5 h-5 text-slate-600" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-0.5 px-3 py-2 text-center text-xs font-medium text-slate-500">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(day => (
              <div key={day}>{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5 px-3 pb-3">
            {daysInMonth().map((day) => {
              const isCurrentMonthDay = isSameMonth(day, currentMonth);
              const disabled = isDateDisabled(day);
              const blocked = isDateBlocked(day);
              const inRange = isDateInRange(day);
              const isStart = isDateRangeStart(day);
              const isEnd = isDateRangeEnd(day);
              const hoverInRange = isHoverInRange(day);

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  className={`
                    aspect-square rounded-lg text-sm font-medium transition-all duration-150
                    ${!isCurrentMonthDay ? "text-slate-300" : ""}
                    ${disabled || blocked ? "text-slate-200 cursor-not-allowed" : "hover:bg-slate-100"}
                    ${inRange && !isStart && !isEnd ? "bg-blue-50 text-blue-700" : ""}
                    ${isStart ? "bg-blue-600 text-white rounded-l-full" : ""}
                    ${isEnd ? "bg-blue-600 text-white rounded-r-full" : ""}
                    ${hoverInRange && !inRange && !isStart && !isEnd ? "bg-blue-50 text-blue-600" : ""}
                    ${blocked && !disabled ? "bg-amber-50 text-amber-600 cursor-not-allowed" : ""}
                  `}
                  onClick={() => handleDayClick(day)}
                  onMouseEnter={() => handleDayHover(day)}
                  onMouseLeave={() => setHoverDate(null)}
                  disabled={disabled || blocked}
                  aria-label={format(day, "MMMM d, yyyy")}
                  aria-disabled={disabled || blocked}
                  aria-selected={Boolean(inRange || isStart || isEnd)}
                >
                  {format(day, "d")}
                </button>
              );
            })}
          </div>

          <div className="px-4 py-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              onClick={() => { onChange(null, null); setIsOpen(false); }}
            >
              Clear
            </button>
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              onClick={() => setIsOpen(false)}
              disabled={!startDate || !endDate}
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}