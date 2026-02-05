import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiStar, FiCalendar, FiClock, FiCheck, FiUsers, FiZap, FiSettings, FiAlertCircle } from 'react-icons/fi';
import { carsData, isTimeSlotAvailable, getBookedTimeRanges, formatTimeRange, calculateEndTime } from '../data/carsData';
import { Card, Button, Input, Loading } from '../components/common';
import AvailabilityCalendar from '../components/AvailabilityCalendar';
import HourlyView from '../components/HourlyView';
import Navbar from '../components/Navbar';

const CarDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    date: '',
    startTime: ''
  });
  const [errors, setErrors] = useState({});
  const [bookedRanges, setBookedRanges] = useState([]);

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    // Restore form data from sessionStorage if available
    const savedFormData = sessionStorage.getItem('bookingFormData');
    if (savedFormData) {
      try {
        const parsed = JSON.parse(savedFormData);
        // Only restore if it's for the same car
        if (parsed.carId === id) {
          setFormData({
            date: parsed.date || '',
            startTime: parsed.startTime || ''
          });
        }
        // Clear the stored data after restoring
        sessionStorage.removeItem('bookingFormData');
      } catch (error) {
        console.error('Error restoring form data:', error);
      }
    }

    setTimeout(() => {
      const foundCar = carsData.find(c => c.id === id);
      if (foundCar) {
        setCar(foundCar);
      }
      setLoading(false);
    }, 300);
  }, [id]);

  useEffect(() => {
    if (formData.date && car) {
      const ranges = getBookedTimeRanges(car.id, formData.date);
      setBookedRanges(ranges);
    } else {
      setBookedRanges([]);
    }
  }, [formData.date, car]);

  const handleDateChange = (value) => {
    setFormData(prev => ({ ...prev, date: value, startTime: '' }));
    setErrors(prev => ({ ...prev, date: '', startTime: '' }));
  };

  const handleTimeChange = (value) => {
    setFormData(prev => ({ ...prev, startTime: value }));
    setErrors(prev => ({ ...prev, startTime: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.date) {
      newErrors.date = 'Date is required';
    }
    if (!formData.startTime) {
      newErrors.startTime = 'Start time is required';
    } else if (formData.date && !isTimeSlotAvailable(car.id, formData.date, formData.startTime)) {
      newErrors.startTime = 'This time slot conflicts with an existing booking. Please choose a different time.';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateTotal = () => {
    if (!car || !formData.startTime) return 0;
    return car.pricePerSlot;
  };

  const handleProceedToPayment = () => {
    // Check if user is logged in
    if (!user) {
      // Store form data in sessionStorage before redirecting
      sessionStorage.setItem('bookingFormData', JSON.stringify({
        carId: id,
        date: formData.date,
        startTime: formData.startTime
      }));
      // Redirect to login page with return path
      navigate('/login', { state: { from: `/car/${id}` } });
      return;
    }

    if (validateForm()) {
      const { endTime, isNextDay } = calculateEndTime(formData.startTime);
      const bookingData = {
        car,
        date: formData.date,
        startTime: formData.startTime,
        endTime: endTime,
        isNextDay: isNextDay,
        timeRangeDisplay: formatTimeRange(formData.startTime),
        totalAmount: calculateTotal()
      };
      navigate('/payment', { state: bookingData });
    }
  };

  const getMinDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    return today.toISOString().split('T')[0];
  };

  if (loading) {
    return <Loading fullScreen text="Loading car details..." />;
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Car Not Found</h2>
          <Button onClick={() => navigate('/')} className="gradient-primary text-white">
            Go Back Home
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Car Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Car Image */}
            <Card className="overflow-hidden border-0 shadow-soft p-0">
              <img
                src={car.image}
                alt={car.name}
                className="w-full h-48 sm:h-64 md:h-96 object-cover"
              />
            </Card>

            {/* Car Details */}
            <Card className="p-4 sm:p-6 lg:p-8 border-0 shadow-soft">
              <div className="mb-4 sm:mb-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-3 sm:mb-4 gap-3">
                  <div className="flex-1">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">{car.name}</h1>
                    <p className="text-base sm:text-lg text-gray-600">{car.brand} • {car.model}</p>
                  </div>
                  <div className="flex items-center gap-1 bg-yellow-50 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg">
                    <FiStar className="text-yellow-400 fill-yellow-400 w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="font-semibold text-gray-900 text-sm sm:text-base">{car.rating}</span>
                    <span className="text-gray-500 text-xs sm:text-sm">({car.totalReviews})</span>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-4 sm:mb-6">{car.description}</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6 pb-4 sm:pb-6 border-b border-gray-200">
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                    <FiUsers className="w-6 h-6 text-primary-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-500 mb-1">Seats</p>
                    <p className="font-bold text-gray-900">{car.seats}</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                    <FiSettings className="w-6 h-6 text-primary-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-500 mb-1">Transmission</p>
                    <p className="font-bold text-gray-900">{car.transmission}</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                    <FiZap className="w-6 h-6 text-primary-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-500 mb-1">Fuel Type</p>
                    <p className="font-bold text-gray-900">{car.fuelType}</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                    <svg className="w-6 h-6 text-primary-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <p className="text-sm text-gray-500 mb-1">Mileage</p>
                    <p className="font-bold text-gray-900">{car.mileage}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Features</h3>
                  <div className="flex flex-wrap gap-2">
                    {car.features.map((feature, index) => (
                      <span
                        key={index}
                        className="px-4 py-2 bg-primary-50 text-primary-700 rounded-lg text-sm font-medium flex items-center gap-2"
                      >
                        <FiCheck className="w-4 h-4" />
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            {/* Availability Calendar */}
            <Card className="p-4 sm:p-6 lg:p-8 border-0 shadow-soft">
              <div className="flex items-center gap-2 mb-4 sm:mb-6">
                <FiCalendar className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600" />
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Check Availability</h2>
              </div>
              <AvailabilityCalendar
                carId={car.id}
                selectedDate={formData.date}
                onDateSelect={handleDateChange}
                minDate={getMinDate()}
              />
            </Card>

            {/* Hourly View */}
            <HourlyView
              carId={car.id}
              date={formData.date}
              selectedTime={formData.startTime}
              onTimeSelect={handleTimeChange}
            />
          </div>

          {/* Right Column - Booking Form */}
          <div className="lg:col-span-1">
            <Card className="p-4 sm:p-6 sticky top-20 sm:top-24 border-0 shadow-medium">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Book This Car</h2>

              <div className="space-y-4">
                <div>
                  <Input
                    label="Select Date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleDateChange(e.target.value)}
                    error={errors.date}
                    required
                    min={getMinDate()}
                  />
                </div>

                <div>
                  <Input
                    label="Select Start Time"
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => handleTimeChange(e.target.value)}
                    error={errors.startTime}
                    required
                    disabled={!formData.date}
                  />
                  <p className="mt-1.5 text-xs text-gray-500">
                    ⏱️ Booking duration: 12 hours from start time
                  </p>
                </div>

                {formData.startTime && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <FiClock className="w-4 h-4 text-blue-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-900">Booking Period</p>
                        <p className="text-sm text-blue-700 mt-1">
                          {formatTimeRange(formData.startTime)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {bookedRanges.length > 0 && formData.date && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <FiAlertCircle className="w-4 h-4 text-amber-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-amber-900">Already Booked Times</p>
                        <div className="mt-2 space-y-1">
                          {bookedRanges.map((range, index) => (
                            <p key={index} className="text-xs text-amber-700">
                              • {formatTimeRange(range.startTime)}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {formData.startTime && (
                  <div className="bg-gradient-to-br from-primary-50 to-primary-100 p-5 rounded-xl border border-primary-200">
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Duration:</span>
                        <span className="font-semibold text-gray-900">12 hours</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Price:</span>
                        <span className="font-semibold text-gray-900">₹{car.pricePerSlot.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="border-t border-primary-200 pt-3">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-gray-900">Total:</span>
                        <span className="text-2xl font-bold text-primary-600">
                          ₹{calculateTotal().toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {!user && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <FiAlertCircle className="w-4 h-4 text-blue-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-900">Sign In Required</p>
                        <p className="text-xs text-blue-700 mt-1">
                          Please sign in to make a reservation
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <Button
                  fullWidth
                  size="lg"
                  onClick={handleProceedToPayment}
                  disabled={!formData.date || !formData.startTime}
                  className="gradient-primary text-white shadow-soft mt-6"
                >
                  {!user ? 'Sign In to Book' : 'Proceed to Payment'}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetails;
