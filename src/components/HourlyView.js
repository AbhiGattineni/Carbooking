import React from 'react';
import { FiClock } from 'react-icons/fi';
import { getAvailableTimeSlots, formatTimeRange } from '../data/carsData';

const HourlyView = ({ carId, date, selectedTime, onTimeSelect }) => {
  if (!date) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
        <FiClock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">Please select a date to view available time slots</p>
      </div>
    );
  }

  const availableSlots = getAvailableTimeSlots(carId, date);

  if (availableSlots.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-6 text-center bg-red-50">
        <FiClock className="w-12 h-12 text-red-300 mx-auto mb-3" />
        <p className="text-red-600 font-medium">No available time slots for this date</p>
        <p className="text-red-500 text-sm mt-2">Please select another date</p>
      </div>
    );
  }

  const formatTimeForDisplay = (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
      <div className="flex items-center gap-2 mb-3 sm:mb-4">
        <FiClock className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600" />
        <h3 className="text-base sm:text-lg font-bold text-gray-900">Available Time Slots</h3>
      </div>
      <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
        Select a start time (12-hour booking duration)
      </p>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
        {availableSlots.map((time) => {
          const isSelected = selectedTime === time;
          const timeRange = formatTimeRange(time);
          
          return (
            <button
              key={time}
              onClick={() => onTimeSelect(time)}
              className={`p-2.5 sm:p-3 rounded-lg border-2 transition-all text-left active:scale-95 ${
                isSelected
                  ? 'border-primary-500 bg-primary-50 text-primary-900 shadow-md'
                  : 'border-gray-200 bg-white hover:border-primary-300 hover:bg-primary-50 text-gray-700'
              }`}
            >
              <div className="font-semibold text-xs sm:text-sm">{formatTimeForDisplay(time)}</div>
              <div className="text-xs text-gray-500 mt-0.5 sm:mt-1">12 hours</div>
            </button>
          );
        })}
      </div>

      {selectedTime && (
        <div className="mt-3 sm:mt-4 p-2.5 sm:p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs sm:text-sm font-medium text-blue-900">Selected Time Slot:</p>
          <p className="text-xs sm:text-sm text-blue-700 mt-1">{formatTimeRange(selectedTime)}</p>
        </div>
      )}
    </div>
  );
};

export default HourlyView;

