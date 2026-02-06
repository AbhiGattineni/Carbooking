import React, { useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { getDateAvailabilityStatus } from '../data/carsData';

const AvailabilityCalendar = ({ carId, selectedDate, onDateSelect, minDate, bookings = null, blocks = null }) => {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    today.setDate(today.getDate() + 1); // Start from tomorrow
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const getMinDateObj = () => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    return today;
  };

  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const isDateInPast = (date) => {
    const minDateObj = getMinDateObj();
    // Compare dates without time
    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const minDateOnly = new Date(minDateObj.getFullYear(), minDateObj.getMonth(), minDateObj.getDate());
    return dateOnly < minDateOnly;
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const navigateMonth = (direction) => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
        // Prevent navigating to past months
        const minDateObj = getMinDateObj();
        const minMonth = new Date(minDateObj.getFullYear(), minDateObj.getMonth(), 1);
        if (newDate < minMonth) {
          return prev; // Don't change if trying to go to past
        }
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const handleDateClick = (day) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    if (!isDateInPast(date)) {
      const dateStr = formatDate(date);
      onDateSelect(dateStr);
    }
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const days = [];
    const minDateObj = getMinDateObj();

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-10"></div>);
    }

    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
      const dateStr = formatDate(date);
      const isPast = isDateInPast(date);
      const isSelected = selectedDate === dateStr;
      const availabilityStatus = !isPast ? getDateAvailabilityStatus(carId, dateStr, bookings, blocks) : 'unavailable';
      if (!isPast && dateStr === '2026-02-10') {
        console.log(`Date ${dateStr} availability:`, availabilityStatus, 'bookings:', bookings, 'blocks:', blocks);
      }

      let statusClass = '';
      let statusDot = '';
      
      if (isPast) {
        statusClass = 'opacity-40 cursor-not-allowed bg-gray-100';
      } else {
        switch (availabilityStatus) {
          case 'available':
            statusClass = 'bg-green-50 hover:bg-green-100 border-green-200 text-green-900 cursor-pointer';
            statusDot = 'bg-green-500';
            break;
          case 'limited':
            statusClass = 'bg-yellow-50 hover:bg-yellow-100 border-yellow-200 text-yellow-900 cursor-pointer';
            statusDot = 'bg-yellow-500';
            break;
          case 'unavailable':
            statusClass = 'bg-red-50 hover:bg-red-100 border-red-200 text-red-900 cursor-pointer';
            statusDot = 'bg-red-500';
            break;
          default:
            statusClass = 'bg-gray-50 hover:bg-gray-100 border-gray-200 cursor-pointer';
        }
      }

      if (isSelected) {
        statusClass += ' ring-2 ring-primary-500 ring-offset-2';
      }

      days.push(
        <div
          key={day}
          onClick={() => !isPast && handleDateClick(day)}
          className={`h-8 sm:h-10 flex flex-col items-center justify-center border rounded-lg transition-all ${
            isPast ? statusClass : `${statusClass} hover:scale-105 active:scale-95`
          }`}
        >
          <span className="text-xs sm:text-sm font-medium">{day}</span>
          {!isPast && (
            <span className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full mt-0.5 ${statusDot}`}></span>
          )}
        </div>
      );
    }

    return days;
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const minDateObj = getMinDateObj();
  const minMonth = new Date(minDateObj.getFullYear(), minDateObj.getMonth(), 1);
  const canGoPrev = currentMonth > minMonth;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <button
          onClick={() => navigateMonth('prev')}
          disabled={!canGoPrev}
          className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
            canGoPrev 
              ? 'hover:bg-gray-100 cursor-pointer' 
              : 'opacity-40 cursor-not-allowed'
          }`}
        >
          <FiChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
        </button>
        <h3 className="text-base sm:text-lg font-bold text-gray-900 text-center px-2">
          <span className="hidden sm:inline">{monthNames[currentMonth.getMonth()]} </span>
          <span className="sm:hidden">{monthNames[currentMonth.getMonth()].substring(0, 3)} </span>
          {currentMonth.getFullYear()}
        </h3>
        <button
          onClick={() => navigateMonth('next')}
          className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <FiChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-3 sm:mb-4">
        {weekDays.map(day => (
          <div key={day} className="text-center text-xs sm:text-sm font-semibold text-gray-600 py-1 sm:py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {renderCalendar()}
      </div>

      <div className="mt-4 sm:mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-500"></span>
          <span className="text-gray-600">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
          <span className="text-gray-600">Limited</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500"></span>
          <span className="text-gray-600">Unavailable</span>
        </div>
      </div>
    </div>
  );
};

export default AvailabilityCalendar;

