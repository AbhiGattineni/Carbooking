// Static data structure for cars
// This represents how the database should be structured in the future

export const carsData = [
  {
    id: '1',
    name: 'Toyota Camry',
    brand: 'Toyota',
    model: 'Camry 2024',
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
    pricePerSlot: 1500, // Price per 12-hour slot
    fuelType: 'Petrol',
    transmission: 'Automatic',
    seats: 5,
    mileage: '15 kmpl',
    features: ['AC', 'Music System', 'Bluetooth', 'GPS Navigation', 'Reverse Camera'],
    description: 'Comfortable and reliable sedan perfect for city drives and long journeys.',
    available: true,
    rating: 4.5,
    totalReviews: 120
  },
  {
    id: '2',
    name: 'Honda City',
    brand: 'Honda',
    model: 'City VX',
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
    pricePerSlot: 1300,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    seats: 5,
    mileage: '17 kmpl',
    features: ['AC', 'Music System', 'Bluetooth', 'Sunroof', 'Push Start'],
    description: 'Premium sedan with advanced features and excellent fuel efficiency.',
    available: true,
    rating: 4.3,
    totalReviews: 95
  },
  {
    id: '3',
    name: 'Hyundai Creta',
    brand: 'Hyundai',
    model: 'Creta SX',
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
    pricePerSlot: 1700,
    fuelType: 'Diesel',
    transmission: 'Automatic',
    seats: 5,
    mileage: '18 kmpl',
    features: ['AC', 'Music System', 'Bluetooth', 'GPS', 'Sunroof', 'Reverse Camera'],
    description: 'Spacious SUV ideal for family trips and off-road adventures.',
    available: true,
    rating: 4.6,
    totalReviews: 150
  },
  {
    id: '4',
    name: 'Maruti Swift',
    brand: 'Maruti',
    model: 'Swift ZXI',
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
    pricePerSlot: 1100,
    fuelType: 'Petrol',
    transmission: 'Manual',
    seats: 5,
    mileage: '23 kmpl',
    features: ['AC', 'Music System', 'Bluetooth', 'Power Steering'],
    description: 'Compact and fuel-efficient hatchback perfect for city commuting.',
    available: true,
    rating: 4.2,
    totalReviews: 200
  },
  {
    id: '5',
    name: 'Mahindra XUV700',
    brand: 'Mahindra',
    model: 'XUV700 AX7',
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
    pricePerSlot: 2200,
    fuelType: 'Diesel',
    transmission: 'Automatic',
    seats: 7,
    mileage: '14 kmpl',
    features: ['AC', 'Music System', 'Bluetooth', 'GPS', 'Sunroof', 'Reverse Camera', '360 Camera'],
    description: 'Premium 7-seater SUV with luxury features and powerful performance.',
    available: true,
    rating: 4.7,
    totalReviews: 85
  },
  {
    id: '6',
    name: 'Tata Nexon',
    brand: 'Tata',
    model: 'Nexon XZ+',
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
    pricePerSlot: 1400,
    fuelType: 'Electric',
    transmission: 'Automatic',
    seats: 5,
    mileage: '312 km range',
    features: ['AC', 'Music System', 'Bluetooth', 'GPS', 'Fast Charging', 'Regenerative Braking'],
    description: 'Eco-friendly electric SUV with modern technology and zero emissions.',
    available: true,
    rating: 4.4,
    totalReviews: 110
  }
];

// Sample bookings data structure (for time range blocking)
// Each booking is 12 hours starting from startTime
export const bookingsData = [
  {
    id: 'b1',
    carId: '1',
    userId: 'user1',
    date: '2024-12-20',
    startTime: '10:00', // Start time
    endTime: '22:00',   // Automatically calculated as startTime + 12 hours
    status: 'confirmed'
  },
  {
    id: 'b2',
    carId: '1',
    userId: 'user2',
    date: '2024-12-21',
    startTime: '14:00',
    endTime: '02:00', // Next day
    status: 'confirmed'
  },
  {
    id: 'b3',
    carId: '2',
    userId: 'user3',
    date: '2024-12-21',
    startTime: '08:00',
    endTime: '20:00',
    status: 'confirmed'
  }
];

// Helper function to calculate end time (12 hours after start time)
export const calculateEndTime = (startTime) => {
  const [hours, minutes] = startTime.split(':').map(Number);
  let endHours = hours + 12;
  const isNextDay = endHours >= 24;
  
  if (endHours >= 24) {
    endHours = endHours - 24;
  }
  
  const endTime = `${String(endHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  return { endTime, isNextDay };
};

// Helper function to check if time ranges overlap
const doTimeRangesOverlap = (start1, end1, start2, end2, date1, date2) => {
  // Convert times to minutes for easier comparison
  const timeToMinutes = (time, isNextDay = false) => {
    const [hours, minutes] = time.split(':').map(Number);
    return (hours * 60 + minutes) + (isNextDay ? 24 * 60 : 0);
  };
  
  // If dates are different, no overlap
  if (date1 !== date2) {
    return false;
  }
  
  // Check if end time goes to next day
  const start1Minutes = timeToMinutes(start1);
  const end1Info = calculateEndTime(start1);
  const end1Minutes = timeToMinutes(end1Info.endTime, end1Info.isNextDay);
  
  const start2Minutes = timeToMinutes(start2);
  const end2Info = calculateEndTime(start2);
  const end2Minutes = timeToMinutes(end2Info.endTime, end2Info.isNextDay);
  
  // Check for overlap
  return (start1Minutes < end2Minutes && end1Minutes > start2Minutes);
};

// Helper function to check if a time slot is available
export const isTimeSlotAvailable = (carId, date, startTime) => {
  const bookings = bookingsData.filter(
    booking => booking.carId === carId && booking.status === 'confirmed'
  );
  
  // Check if the requested time overlaps with any existing booking
  for (const booking of bookings) {
    if (doTimeRangesOverlap(startTime, '', booking.startTime, '', date, booking.date)) {
      return false;
    }
  }
  
  return true;
};

// Helper function to get all booked time ranges for a specific date
export const getBookedTimeRanges = (carId, date) => {
  const bookings = bookingsData.filter(
    booking => booking.carId === carId && 
               booking.date === date && 
               booking.status === 'confirmed'
  );
  
  return bookings.map(booking => ({
    startTime: booking.startTime,
    endTime: booking.endTime,
    isNextDay: calculateEndTime(booking.startTime).isNextDay
  }));
};

// Helper function to format time display
export const formatTimeRange = (startTime) => {
  const { endTime, isNextDay } = calculateEndTime(startTime);
  
  // Convert 24-hour to 12-hour format
  const format12Hour = (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
  };
  
  const startFormatted = format12Hour(startTime);
  const endFormatted = format12Hour(endTime);
  
  return isNextDay 
    ? `${startFormatted} - ${endFormatted} (next day)` 
    : `${startFormatted} - ${endFormatted}`;
};

// Helper function to check if a date has any available time slots
export const hasAvailableSlots = (carId, date) => {
  // Generate all possible 12-hour slots for a day (every hour from 00:00 to 12:00)
  // Since each booking is 12 hours, we can start at 00:00, 01:00, ..., 12:00
  const possibleStartTimes = [];
  for (let hour = 0; hour <= 12; hour++) {
    possibleStartTimes.push(`${String(hour).padStart(2, '0')}:00`);
  }
  
  // Check if at least one time slot is available
  return possibleStartTimes.some(startTime => isTimeSlotAvailable(carId, date, startTime));
};

// Helper function to get all available time slots for a specific date
export const getAvailableTimeSlots = (carId, date) => {
  const possibleStartTimes = [];
  for (let hour = 0; hour <= 12; hour++) {
    possibleStartTimes.push(`${String(hour).padStart(2, '0')}:00`);
  }
  
  return possibleStartTimes.filter(startTime => isTimeSlotAvailable(carId, date, startTime));
};

// Helper function to get availability status for a date
// Returns: 'available' (has slots), 'limited' (few slots), 'unavailable' (no slots)
export const getDateAvailabilityStatus = (carId, date) => {
  const availableSlots = getAvailableTimeSlots(carId, date);
  if (availableSlots.length === 0) {
    return 'unavailable';
  } else if (availableSlots.length <= 3) {
    return 'limited';
  }
  return 'available';
};