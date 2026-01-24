'use client';

import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { formatDate, getNextSaturday } from '@/lib/utils';

interface DatePickerProps {
  startDate: string;
  endDate: string;
  onChange: (start: string, end: string) => void;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Fun messages based on number of ski days
const SKI_DAY_MESSAGES: Record<number, string> = {
  1: "One epic day of shredding!",
  2: "2 days of shredding!",
  3: "3 days of powder heaven!",
  4: "4 days - now we're talking!",
  5: "5 days of mountain life!",
  6: "6 days? Living the dream!",
  7: "Full week of stoke!",
};

export default function DatePicker({ startDate, endDate, onChange }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const date = startDate ? new Date(startDate + 'T00:00:00') : getNextSaturday();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const [selectingEnd, setSelectingEnd] = useState(false);
  const [activeQuickSelect, setActiveQuickSelect] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Check if current selection matches a quick select
  useEffect(() => {
    if (!startDate || !endDate) {
      setActiveQuickSelect(null);
      return;
    }

    const today = new Date();
    const dayOfWeek = today.getDay();

    // This weekend (Sat-Sun)
    const thisSat = new Date(today);
    thisSat.setDate(today.getDate() + ((6 - dayOfWeek + 7) % 7 || 7));
    const thisSun = new Date(thisSat);
    thisSun.setDate(thisSat.getDate() + 1);

    // Next weekend
    const nextSat = new Date(thisSat);
    nextSat.setDate(thisSat.getDate() + 7);
    const nextSun = new Date(nextSat);
    nextSun.setDate(nextSat.getDate() + 1);

    if (startDate === formatDate(thisSat) && endDate === formatDate(thisSun)) {
      setActiveQuickSelect('this-weekend');
    } else if (startDate === formatDate(nextSat) && endDate === formatDate(nextSun)) {
      setActiveQuickSelect('next-weekend');
    } else {
      setActiveQuickSelect(null);
    }
  }, [startDate, endDate]);

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handleDateClick = (day: number) => {
    const clickedDate = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    );
    const dateStr = formatDate(clickedDate);

    if (!selectingEnd) {
      onChange(dateStr, dateStr);
      setSelectingEnd(true);
    } else {
      if (dateStr < startDate) {
        onChange(dateStr, startDate);
      } else {
        onChange(startDate, dateStr);
      }
      setSelectingEnd(false);
      setIsOpen(false);
    }
  };

  const handleQuickSelect = (type: 'this-weekend' | 'next-weekend' | 'mlk-weekend') => {
    const today = new Date();
    const dayOfWeek = today.getDay();

    let satDate: Date;
    let sunDate: Date;

    if (type === 'this-weekend') {
      satDate = new Date(today);
      satDate.setDate(today.getDate() + ((6 - dayOfWeek + 7) % 7 || 7));
      sunDate = new Date(satDate);
      sunDate.setDate(satDate.getDate() + 1);
    } else if (type === 'next-weekend') {
      satDate = new Date(today);
      satDate.setDate(today.getDate() + ((6 - dayOfWeek + 7) % 7 || 7) + 7);
      sunDate = new Date(satDate);
      sunDate.setDate(satDate.getDate() + 1);
    } else {
      // MLK Weekend (3rd Monday of January) - approximate for demo
      satDate = new Date(today.getFullYear(), 0, 15);
      while (satDate.getDay() !== 6) satDate.setDate(satDate.getDate() + 1);
      sunDate = new Date(satDate);
      sunDate.setDate(satDate.getDate() + 2); // Include Monday
    }

    onChange(formatDate(satDate), formatDate(sunDate));
    setSelectingEnd(false);
    setIsOpen(false);
  };

  const isDateInRange = (day: number) => {
    if (!startDate || !endDate) return false;
    const dateStr = formatDate(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    );
    return dateStr >= startDate && dateStr <= endDate;
  };

  const isDateSelected = (day: number) => {
    const dateStr = formatDate(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    );
    return dateStr === startDate || dateStr === endDate;
  };

  const isDateDisabled = (day: number) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const isWeekend = (day: number) => {
    const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const dayOfWeek = d.getDay();
    return dayOfWeek === 0 || dayOfWeek === 6;
  };

  const prevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    );
  };

  const nextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    );
  };

  const getSkiDays = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T00:00:00');
    return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  };

  const getSkiDayMessage = () => {
    const days = getSkiDays();
    if (days <= 0) return '';
    return SKI_DAY_MESSAGES[days] || `${days} days of adventure!`;
  };

  const displayValue = () => {
    if (!startDate) return 'Select ski dates';
    if (startDate === endDate) {
      return new Date(startDate + 'T00:00:00').toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T00:00:00');
    return `${start.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })} - ${end.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })}`;
  };

  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  const skiDays = getSkiDays();

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          setSelectingEnd(false);
        }}
        className="w-full flex items-center justify-between px-4 py-4 bg-gradient-to-r from-white to-powder-50 border-2 border-powder-200 rounded-xl shadow-sm hover:border-powder-400 focus:outline-none focus:ring-2 focus:ring-powder-500 focus:border-transparent transition-all min-h-[56px]"
      >
        <div className="flex flex-col items-start">
          <span className={startDate ? 'text-slate-800 font-medium' : 'text-gray-500'}>
            {displayValue()}
          </span>
          {skiDays > 0 && (
            <span className="text-xs text-cyan-600 font-medium flex items-center gap-1 mt-0.5">
              <Sparkles className="w-3 h-3" />
              {getSkiDayMessage()}
            </span>
          )}
        </div>
        <Calendar className="w-5 h-5 text-powder-500 flex-shrink-0" />
      </button>

      {isOpen && (
        <div className="absolute z-[100] w-80 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl p-4">
          {/* Quick select chips */}
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              type="button"
              onClick={() => handleQuickSelect('this-weekend')}
              className={`quick-chip ${activeQuickSelect === 'this-weekend' ? 'active' : ''}`}
            >
              This Weekend
            </button>
            <button
              type="button"
              onClick={() => handleQuickSelect('next-weekend')}
              className={`quick-chip ${activeQuickSelect === 'next-weekend' ? 'active' : ''}`}
            >
              Next Weekend
            </button>
            <button
              type="button"
              onClick={() => handleQuickSelect('mlk-weekend')}
              className={`quick-chip ${activeQuickSelect === 'mlk-weekend' ? 'active' : ''}`}
            >
              MLK Weekend
            </button>
          </div>

          {/* Month navigation */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={prevMonth}
              className="p-2 hover:bg-powder-100 rounded-full transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <span className="font-bold text-slate-800">
              {MONTHS[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="p-2 hover:bg-powder-100 rounded-full transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Day headers */}
          <div className="calendar-grid mb-2">
            {DAYS.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-semibold text-gray-500 py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="calendar-grid">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="calendar-day" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const disabled = isDateDisabled(day);
              const selected = isDateSelected(day);
              const inRange = isDateInRange(day);
              const weekend = isWeekend(day);

              return (
                <button
                  key={day}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleDateClick(day)}
                  className={`p-2 text-sm text-center rounded-lg transition-all font-medium ${
                    disabled
                      ? 'text-gray-300 cursor-not-allowed'
                      : selected
                        ? 'bg-gradient-to-br from-mountain-600 to-cyan-500 text-white shadow-md scale-105'
                        : inRange
                          ? 'bg-powder-200 text-powder-800'
                          : weekend
                            ? 'bg-sunset-50 text-sunset-700 hover:bg-sunset-100'
                            : 'text-slate-700 hover:bg-powder-100'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Selection status */}
          <div className="mt-4 pt-3 border-t border-gray-100">
            {skiDays > 0 ? (
              <div className="text-center">
                <span className="text-sm font-medium text-cyan-600 flex items-center justify-center gap-1">
                  <Sparkles className="w-4 h-4" />
                  {getSkiDayMessage()}
                </span>
              </div>
            ) : (
              <div className="text-center text-sm text-gray-500">
                {selectingEnd
                  ? 'Select end date (or click same date for single day)'
                  : 'Select start date'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
