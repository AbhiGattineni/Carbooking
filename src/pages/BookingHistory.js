import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiArrowLeft, FiCalendar, FiClock, FiMapPin, FiDollarSign, FiCheckCircle, FiXCircle, FiClock as FiClockIcon, FiLogOut } from 'react-icons/fi';
import { bookingsData } from '../data/carsData';
import { carsData } from '../data/carsData';
import { formatTimeRange } from '../data/carsData';
import { Card, Loading, Button } from '../components/common';
import { logOut } from '../firebase/auth';

const BookingHistory = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // For now, we'll use a simple userId matching
      // In a real app, this would come from Firebase Auth
      const userId = parsedUser.uid || parsedUser.email || 'user1';
      
      // Filter bookings for this user
      // In production, this would come from Firestore
      const userBookings = bookingsData
        .filter(booking => {
          // Match by userId or email
          return booking.userId === userId || 
                 booking.userId === parsedUser.email ||
                 booking.userId === 'user1'; // Fallback for demo
        })
        .map(booking => {
          // Find the car details
          const car = carsData.find(c => c.id === booking.carId);
          return {
            ...booking,
            car: car || null
          };
        })
        .sort((a, b) => {
          // Sort by date (newest first)
          const dateA = new Date(a.date);
          const dateB = new Date(b.date);
          return dateB - dateA;
        });
      
      setBookings(userBookings);
    }
    setLoading(false);
  }, []);

  const getStatusBadge = (status, date) => {
    const bookingDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    bookingDate.setHours(0, 0, 0, 0);
    
    const isPast = bookingDate < today;
    const isToday = bookingDate.getTime() === today.getTime();
    
    if (status === 'cancelled') {
      return (
        <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold flex items-center gap-1">
          <FiXCircle className="w-3 h-3" />
          Cancelled
        </span>
      );
    }
    
    if (isPast) {
      return (
        <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold flex items-center gap-1">
          <FiCheckCircle className="w-3 h-3" />
          Completed
        </span>
      );
    }
    
    if (isToday) {
      return (
        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold flex items-center gap-1">
          <FiClockIcon className="w-3 h-3" />
          Today
        </span>
      );
    }
    
    return (
      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold flex items-center gap-1">
        <FiCheckCircle className="w-3 h-3" />
        Upcoming
      </span>
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleLogout = async () => {
    await logOut();
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return <Loading fullScreen text="Loading booking history..." />;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Please Sign In</h2>
          <p className="text-gray-600 mb-6">You need to be signed in to view your booking history.</p>
          <Link to="/login">
            <button className="gradient-primary text-white px-6 py-3 rounded-lg font-medium">
              Sign In
            </button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-soft sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors">
              <FiArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Home</span>
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 hidden sm:block">
                {user.displayName || user.email || 'User'}
              </span>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="text-red-600 border-red-200 hover:bg-red-50 flex items-center gap-2"
              >
                <FiLogOut className="w-4 h-4" />
                <span className="hidden md:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">My Bookings</h1>
          <p className="text-sm sm:text-base text-gray-600">View and manage all your car bookings</p>
        </div>

        {bookings.length === 0 ? (
          <Card className="p-12 text-center border-0 shadow-soft">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiCalendar className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Bookings Yet</h3>
            <p className="text-gray-600 mb-6">You haven't made any bookings yet. Start by booking your first car!</p>
            <Link to="/">
              <button className="gradient-primary text-white px-6 py-3 rounded-lg font-medium">
                Browse Cars
              </button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            {bookings.map((booking) => (
              <Card key={booking.id} className="p-4 sm:p-6 border-0 shadow-soft hover:shadow-medium transition-shadow">
                <div className="flex flex-col md:flex-row gap-4 sm:gap-6">
                  {/* Car Image */}
                  {booking.car && (
                    <div className="md:w-48 flex-shrink-0">
                      <img
                        src={booking.car.image}
                        alt={booking.car.name}
                        className="w-full h-40 sm:h-32 object-cover rounded-xl"
                      />
                    </div>
                  )}

                  {/* Booking Details */}
                  <div className="flex-1">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 sm:gap-4 mb-3 sm:mb-4">
                      <div className="flex-1">
                        {booking.car ? (
                          <>
                            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">
                              {booking.car.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-600 mb-2">
                              {booking.car.brand} • {booking.car.model}
                            </p>
                          </>
                        ) : (
                          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">
                            Car ID: {booking.carId}
                          </h3>
                        )}
                        <div className="mt-2">
                          {getStatusBadge(booking.status, booking.date)}
                        </div>
                      </div>
                      <div className="text-left md:text-right">
                        <p className="text-xs sm:text-sm text-gray-500 mb-1">Booking ID</p>
                        <p className="font-mono text-xs sm:text-sm font-semibold text-gray-900 break-all">{booking.id}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FiCalendar className="w-5 h-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Booking Date</p>
                          <p className="font-semibold text-gray-900">{formatDate(booking.date)}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FiClock className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Time Slot</p>
                          <p className="font-semibold text-gray-900">
                            {formatTimeRange(booking.startTime)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {booking.car && (
                      <div className="pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-gray-600">
                            <FiDollarSign className="w-4 h-4" />
                            <span className="text-sm">Total Amount</span>
                          </div>
                          <span className="text-xl font-bold text-primary-600">
                            ₹{booking.car.pricePerSlot.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingHistory;

