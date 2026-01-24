'use client';

import { useState, useRef, useEffect } from 'react';
import { Clock, Calendar, ChevronLeft, ChevronRight, Sunrise, Sun, Sunset, Moon, Ticket } from 'lucide-react';
import { formatDate, formatTime } from '@/lib/utils';

interface FunTimePickerProps {
  date: string;
  time: string;
  departureType: 'leave' | 'arrive';
  onDateChange: (date: string) => void;
  onTimeChange: (time: string) => void;
  onDepartureTypeChange: (type: 'leave' | 'arrive') => void;
}

const TIME_PRESETS = [
  { label: 'Crack of dawn', time: '05:00', icon: Sunrise, emoji: '' },
  { label: 'Early bird', time: '06:30', icon: Sunrise, emoji: '' },
  { label: 'Morning', time: '08:00', icon: Sun, emoji: '' },
  { label: 'Mid-morning', time: '10:00', icon: Sun, emoji: '' },
  { label: 'Afternoon', time: '14:00', icon: Sunset, emoji: '' },
  { label: 'After work', time: '17:00', icon: Moon, emoji: '' },
];

const TIMES = [
  '04:00', '04:30', '05:00', '05:30', '06:00', '06:30',
  '07:00', '07:30', '08:00', '08:30', '09:00', '09:30',
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30',
  '19:00', '19:30', '20:00',
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function FunTimePicker({
  date,
  time,
  departureType,
  onDateChange,
  onTimeChange,
  onDepartureTypeChange,
}: FunTimePickerProps) {
  const [isTimeOpen, setIsTimeOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [showAllTimes, setShowAllTimes] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = date ? new Date(date + 'T00:00:00') : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const timeRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (timeRef.current && !timeRef.current.contains(event.target as Node)) {
        setIsTimeOpen(false);
        setShowAllTimes(false);
      }
      if (dateRef.current && !dateRef.current.contains(event.target as Node)) {
        setIsDateOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getDaysInMonth = (d: Date) => {
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (d: Date) => {
    return new Date(d.getFullYear(), d.getMonth(), 1).getDay();
  };

  const handleDateClick = (day: number) => {
    const selectedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    onDateChange(formatDate(selectedDate));
    setIsDateOpen(false);
  };

  const handleQuickDate = (daysFromNow: number | 'this-weekend' | 'next-weekend') => {
    let targetDate: Date;
    const today = new Date();

    if (daysFromNow === 'this-weekend') {
      // Find this Saturday
      const dayOfWeek = today.getDay();
      const daysUntilSaturday = (6 - dayOfWeek + 7) % 7 || 7;
      targetDate = new Date(today);
      targetDate.setDate(today.getDate() + (daysUntilSaturday === 0 ? 0 : daysUntilSaturday));
    } else if (daysFromNow === 'next-weekend') {
      // Find next Saturday (skip this weekend)
      const dayOfWeek = today.getDay();
      const daysUntilSaturday = ((6 - dayOfWeek + 7) % 7 || 7) + 7;
      targetDate = new Date(today);
      targetDate.setDate(today.getDate() + daysUntilSaturday);
    } else {
      targetDate = new Date(today);
      targetDate.setDate(today.getDate() + daysFromNow);
    }

    onDateChange(formatDate(targetDate));
    setIsDateOpen(false);
  };

  const isDateDisabled = (day: number) => {
    const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d < today;
  };

  const isDateSelected = (day: number) => {
    const dateStr = formatDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day));
    return dateStr === date;
  };

  const isWeekend = (day: number) => {
    const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const dayOfWeek = d.getDay();
    return dayOfWeek === 0 || dayOfWeek === 6;
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const displayDate = () => {
    if (!date) return 'Pick a day';
    const d = new Date(date + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const getTimeLabel = () => {
    const preset = TIME_PRESETS.find((p) => p.time === time);
    if (preset) return preset.label;
    return time ? formatTime(time) : 'Pick a time';
  };

  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);

  return (
    <div className="space-y-4">
      {/* Departure type toggle - styled like a lift ticket */}
      <div className="relative bg-gradient-to-r from-mountain-700 to-mountain-800 rounded-xl p-1 shadow-lg">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20">
          <Ticket className="w-6 h-6 text-white" />
        </div>
        <div className="flex relative z-10">
          <button
            type="button"
            onClick={() => onDepartureTypeChange('leave')}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-semibold transition-all ${
              departureType === 'leave'
                ? 'bg-white text-mountain-700 shadow-md'
                : 'text-white/80 hover:text-white'
            }`}
          >
            Leave at
          </button>
          <button
            type="button"
            onClick={() => onDepartureTypeChange('arrive')}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-semibold transition-all ${
              departureType === 'arrive'
                ? 'bg-white text-mountain-700 shadow-md'
                : 'text-white/80 hover:text-white'
            }`}
          >
            Arrive by
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Date picker */}
        <div className="relative" ref={dateRef}>
          <button
            type="button"
            onClick={() => {
              setIsDateOpen(!isDateOpen);
              setIsTimeOpen(false);
            }}
            className="w-full flex items-center justify-between px-4 py-4 bg-gradient-to-r from-white to-powder-50 border-2 border-powder-200 rounded-xl shadow-sm hover:border-powder-400 focus:outline-none focus:ring-2 focus:ring-powder-500 focus:border-transparent transition-all min-h-[56px]"
          >
            <span className={date ? 'text-slate-800 font-medium' : 'text-gray-500'}>
              {displayDate()}
            </span>
            <Calendar className="w-5 h-5 text-powder-500" />
          </button>

          {isDateOpen && (
            <div className="absolute z-50 w-80 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl p-4">
              {/* Quick date buttons */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => handleQuickDate('this-weekend')}
                  className="py-2 px-3 bg-sunset-100 text-sunset-700 rounded-lg text-sm font-medium hover:bg-sunset-200 transition-colors"
                >
                  This weekend
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDate('next-weekend')}
                  className="py-2 px-3 bg-powder-100 text-powder-700 rounded-lg text-sm font-medium hover:bg-powder-200 transition-colors"
                >
                  Next weekend
                </button>
              </div>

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

              <div className="grid grid-cols-7 gap-1 mb-2">
                {DAYS.map((day) => (
                  <div key={day} className="text-center text-xs font-semibold text-gray-500 py-1">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`empty-${i}`} className="p-2" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const disabled = isDateDisabled(day);
                  const selected = isDateSelected(day);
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
                            ? 'bg-gradient-to-br from-mountain-600 to-cyan-500 text-white shadow-md'
                            : weekend
                              ? 'bg-sunset-50 text-sunset-700 hover:bg-sunset-100'
                              : 'hover:bg-powder-100'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Time picker */}
        <div className="relative" ref={timeRef}>
          <button
            type="button"
            onClick={() => {
              setIsTimeOpen(!isTimeOpen);
              setIsDateOpen(false);
            }}
            className="w-full flex items-center justify-between px-4 py-4 bg-gradient-to-r from-white to-powder-50 border-2 border-powder-200 rounded-xl shadow-sm hover:border-powder-400 focus:outline-none focus:ring-2 focus:ring-powder-500 focus:border-transparent transition-all min-h-[56px]"
          >
            <span className={time ? 'text-slate-800 font-medium' : 'text-gray-500'}>
              {getTimeLabel()}
            </span>
            <Clock className="w-5 h-5 text-powder-500" />
          </button>

          {isTimeOpen && (
            <div className="absolute z-50 w-64 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
              {!showAllTimes ? (
                <>
                  <div className="p-3 space-y-2">
                    {TIME_PRESETS.map((preset) => {
                      const Icon = preset.icon;
                      const isSelected = time === preset.time;
                      return (
                        <button
                          key={preset.time}
                          type="button"
                          onClick={() => {
                            onTimeChange(preset.time);
                            setIsTimeOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                            isSelected
                              ? 'bg-gradient-to-r from-mountain-600 to-cyan-500 text-white'
                              : 'hover:bg-powder-100'
                          }`}
                        >
                          <Icon className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-sunset-500'}`} />
                          <span className="font-medium">{preset.label}</span>
                          <span className={`ml-auto text-sm ${isSelected ? 'text-white/80' : 'text-gray-500'}`}>
                            {formatTime(preset.time)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAllTimes(true)}
                    className="w-full py-3 border-t border-gray-100 text-powder-600 text-sm font-medium hover:bg-powder-50 transition-colors"
                  >
                    Pick exact time...
                  </button>
                </>
              ) : (
                <div className="max-h-60 overflow-y-auto">
                  <button
                    type="button"
                    onClick={() => setShowAllTimes(false)}
                    className="w-full py-2 border-b border-gray-100 text-powder-600 text-sm font-medium hover:bg-powder-50 transition-colors sticky top-0 bg-white"
                  >
                    Back to presets
                  </button>
                  {TIMES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        onTimeChange(t);
                        setIsTimeOpen(false);
                        setShowAllTimes(false);
                      }}
                      className={`w-full px-4 py-3 text-left hover:bg-powder-50 transition-colors ${
                        time === t ? 'bg-powder-100 text-powder-700 font-medium' : 'text-slate-800'
                      }`}
                    >
                      {formatTime(t)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
