import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiSearch, FiCalendar, FiClock, FiDollarSign, FiUser,
  FiEdit2, FiX, FiCheck, FiAlertCircle, FiPlus
} from 'react-icons/fi';
import { ManagerLayout } from '../../components/layout';
import { Card, Button, Loading } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { getBookingsByCompany, updateBooking, cancelBooking, createBooking } from '../../firebase/bookings';
import { getCarsByCompany } from '../../firebase/cars';
import { formatDateTime } from '../../data/carsData';

const BookingList = () => {
  const { managerCompanyId } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showOfflineBookingForm, setShowOfflineBookingForm] = useState(false);
  const [offlineBookingData, setOfflineBookingData] = useState({
    carId: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    fromDateTime: '',
    toDateTime: '',
    totalAmount: '',
    notes: ''
  });
  const [offlineBookingErrors, setOfflineBookingErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (managerCompanyId) {
      loadData();
    }
  }, [managerCompanyId]);

  const loadData = async () => {
    if (!managerCompanyId) return;
    
    setLoading(true);
    try {
      const [bookingsResult, carsResult] = await Promise.all([
        getBookingsByCompany(managerCompanyId),
        getCarsByCompany(managerCompanyId, { includeInactive: true })
      ]);
      
      setBookings(bookingsResult.bookings || []);
      setCars(carsResult.cars || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter bookings
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = 
      booking.bookingNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.customerDetails?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.customerDetails?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.carDetails?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Handle status update
  const handleStatusUpdate = async (bookingId, newStatus) => {
    if (!window.confirm(`Are you sure you want to change the booking status to ${newStatus}?`)) {
      return;
    }
    
    try {
      const result = await updateBooking(bookingId, { status: newStatus });
      if (result.error) {
        alert(`Failed to update status: ${result.error}`);
      } else {
        loadData();
      }
    } catch (error) {
      console.error('Error updating booking:', error);
      alert('Failed to update booking status');
    }
  };

  // Handle cancel booking
  const handleCancelBooking = async (booking) => {
    const reason = window.prompt('Please provide a reason for cancellation:');
    if (!reason) return;
    
    try {
      const result = await cancelBooking(booking.id, reason, 'manager');
      if (result.error) {
        alert(`Failed to cancel booking: ${result.error}`);
      } else {
        loadData();
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      alert('Failed to cancel booking');
    }
  };

  // Handle offline booking form
  const handleOfflineBookingChange = (e) => {
    const { name, value } = e.target;
    setOfflineBookingData(prev => ({
      ...prev,
      [name]: value
    }));
    if (offlineBookingErrors[name]) {
      setOfflineBookingErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validateOfflineBooking = () => {
    const errors = {};
    
    if (!offlineBookingData.carId) errors.carId = 'Please select a car';
    if (!offlineBookingData.customerName?.trim()) errors.customerName = 'Customer name is required';
    if (!offlineBookingData.customerPhone?.trim()) errors.customerPhone = 'Customer phone is required';
    if (!offlineBookingData.fromDateTime) errors.fromDateTime = 'Start date/time is required';
    if (!offlineBookingData.toDateTime) errors.toDateTime = 'End date/time is required';
    if (!offlineBookingData.totalAmount || Number(offlineBookingData.totalAmount) <= 0) {
      errors.totalAmount = 'Valid amount is required';
    }
    
    // Check date logic
    if (offlineBookingData.fromDateTime && offlineBookingData.toDateTime) {
      const from = new Date(offlineBookingData.fromDateTime);
      const to = new Date(offlineBookingData.toDateTime);
      if (to <= from) {
        errors.toDateTime = 'End date/time must be after start date/time';
      }
    }
    
    setOfflineBookingErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateOfflineBooking = async (e) => {
    e.preventDefault();
    
    if (!validateOfflineBooking()) return;
    
    setSubmitting(true);
    
    try {
      const selectedCar = cars.find(c => c.id === offlineBookingData.carId);
      
      const bookingData = {
        companyId: managerCompanyId,
        carId: offlineBookingData.carId,
        userId: null, // Offline booking - no user account
        fromDateTime: offlineBookingData.fromDateTime,
        toDateTime: offlineBookingData.toDateTime,
        totalAmount: Number(offlineBookingData.totalAmount),
        status: 'confirmed',
        paymentStatus: 'paid', // Offline bookings are typically paid
        bookingType: 'offline',
        customerDetails: {
          name: offlineBookingData.customerName.trim(),
          email: offlineBookingData.customerEmail?.trim() || '',
          phone: offlineBookingData.customerPhone.trim()
        },
        carDetails: {
          name: selectedCar?.name || 'Unknown Car',
          image: selectedCar?.images?.[0] || ''
        },
        notes: offlineBookingData.notes?.trim() || '',
        createdBy: 'manager'
      };
      
      const result = await createBooking(bookingData);
      
      if (result.error) {
        alert(`Failed to create booking: ${result.error}`);
      } else {
        alert('Offline booking created successfully!');
        setShowOfflineBookingForm(false);
        setOfflineBookingData({
          carId: '',
          customerName: '',
          customerEmail: '',
          customerPhone: '',
          fromDateTime: '',
          toDateTime: '',
          totalAmount: '',
          notes: ''
        });
        loadData();
      }
    } catch (error) {
      console.error('Error creating offline booking:', error);
      alert('Failed to create offline booking');
    } finally {
      setSubmitting(false);
    }
  };

  // formatDateTime is imported from carsData.js

  // Get status badge color
  const getStatusBadge = (status) => {
    const colors = {
      confirmed: 'bg-green-100 text-green-700',
      pending: 'bg-yellow-100 text-yellow-700',
      cancelled: 'bg-red-100 text-red-700',
      completed: 'bg-blue-100 text-blue-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <ManagerLayout title="Bookings">
        <div className="flex items-center justify-center h-64">
          <Loading />
        </div>
      </ManagerLayout>
    );
  }

  return (
    <ManagerLayout title="Bookings">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Bookings</h2>
          <p className="text-gray-600">{bookings.length} total bookings</p>
        </div>
        <Button
          onClick={() => setShowOfflineBookingForm(true)}
          className="flex items-center gap-2"
        >
          <FiPlus size={18} />
          Create Offline Booking
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by booking number, customer, or car..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </Card>

      {/* Offline Booking Form Modal */}
      {showOfflineBookingForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">Create Offline Booking</h3>
                <button
                  onClick={() => {
                    setShowOfflineBookingForm(false);
                    setOfflineBookingErrors({});
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiX size={24} />
                </button>
              </div>
              
              <form onSubmit={handleCreateOfflineBooking} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Car *
                    </label>
                    <select
                      name="carId"
                      value={offlineBookingData.carId}
                      onChange={handleOfflineBookingChange}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                        offlineBookingErrors.carId ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Select a car</option>
                      {cars.filter(c => c.status === 'active').map(car => (
                        <option key={car.id} value={car.id}>{car.name}</option>
                      ))}
                    </select>
                    {offlineBookingErrors.carId && (
                      <p className="text-red-500 text-sm mt-1">{offlineBookingErrors.carId}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Total Amount (₹) *
                    </label>
                    <input
                      type="number"
                      name="totalAmount"
                      value={offlineBookingData.totalAmount}
                      onChange={handleOfflineBookingChange}
                      min="0"
                      step="0.01"
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                        offlineBookingErrors.totalAmount ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {offlineBookingErrors.totalAmount && (
                      <p className="text-red-500 text-sm mt-1">{offlineBookingErrors.totalAmount}</p>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      name="customerName"
                      value={offlineBookingData.customerName}
                      onChange={handleOfflineBookingChange}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                        offlineBookingErrors.customerName ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {offlineBookingErrors.customerName && (
                      <p className="text-red-500 text-sm mt-1">{offlineBookingErrors.customerName}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer Phone *
                    </label>
                    <input
                      type="tel"
                      name="customerPhone"
                      value={offlineBookingData.customerPhone}
                      onChange={handleOfflineBookingChange}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                        offlineBookingErrors.customerPhone ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {offlineBookingErrors.customerPhone && (
                      <p className="text-red-500 text-sm mt-1">{offlineBookingErrors.customerPhone}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer Email
                    </label>
                    <input
                      type="email"
                      name="customerEmail"
                      value={offlineBookingData.customerEmail}
                      onChange={handleOfflineBookingChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date & Time *
                    </label>
                    <input
                      type="datetime-local"
                      name="fromDateTime"
                      value={offlineBookingData.fromDateTime}
                      onChange={handleOfflineBookingChange}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                        offlineBookingErrors.fromDateTime ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {offlineBookingErrors.fromDateTime && (
                      <p className="text-red-500 text-sm mt-1">{offlineBookingErrors.fromDateTime}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date & Time *
                    </label>
                    <input
                      type="datetime-local"
                      name="toDateTime"
                      value={offlineBookingData.toDateTime}
                      onChange={handleOfflineBookingChange}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                        offlineBookingErrors.toDateTime ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {offlineBookingErrors.toDateTime && (
                      <p className="text-red-500 text-sm mt-1">{offlineBookingErrors.toDateTime}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                  </label>
                  <textarea
                    name="notes"
                    value={offlineBookingData.notes}
                    onChange={handleOfflineBookingChange}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Additional notes about this booking..."
                  />
                </div>
                
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowOfflineBookingForm(false);
                      setOfflineBookingErrors({});
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center gap-2"
                  >
                    {submitting ? <Loading size="sm" /> : <FiCheck size={18} />}
                    Create Booking
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </div>
      )}

      {/* Bookings List */}
      {filteredBookings.length > 0 ? (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <Card key={booking.id} className="p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {booking.carDetails?.name || 'Unknown Car'}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Booking #{booking.bookingNumber || booking.id}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiUser size={16} />
                      <span>{booking.customerDetails?.name || booking.customerDetails?.email || 'Unknown Customer'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiCalendar size={16} />
                      <span>{formatDateTime(booking.fromDateTime)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiClock size={16} />
                      <span>{formatDateTime(booking.toDateTime)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiDollarSign size={16} />
                      <span className="font-semibold text-gray-900">₹{booking.totalAmount?.toLocaleString() || 0}</span>
                    </div>
                  </div>
                  
                  {booking.bookingType === 'offline' && (
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                      <FiAlertCircle size={14} />
                      <span>Offline Booking</span>
                    </div>
                  )}
                  
                  {booking.notes && (
                    <p className="text-sm text-gray-600 italic">Note: {booking.notes}</p>
                  )}
                </div>
                
                <div className="flex flex-col gap-2">
                  {booking.status === 'confirmed' && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStatusUpdate(booking.id, 'completed')}
                        className="flex items-center gap-2"
                      >
                        <FiCheck size={14} />
                        Mark Completed
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCancelBooking(booking)}
                        className="flex items-center gap-2 text-red-600 hover:text-red-700"
                      >
                        <FiX size={14} />
                        Cancel
                      </Button>
                    </>
                  )}
                  {booking.status === 'pending' && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStatusUpdate(booking.id, 'confirmed')}
                        className="flex items-center gap-2"
                      >
                        <FiCheck size={14} />
                        Confirm
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCancelBooking(booking)}
                        className="flex items-center gap-2 text-red-600 hover:text-red-700"
                      >
                        <FiX size={14} />
                        Cancel
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <div className="text-gray-400 mb-4">
            <FiCalendar size={48} className="mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {searchQuery || statusFilter !== 'all' ? 'No bookings found' : 'No bookings yet'}
          </h3>
          <p className="text-gray-600 mb-4">
            {searchQuery || statusFilter !== 'all' 
              ? 'Try adjusting your search or filters'
              : 'Bookings will appear here once customers make reservations'
            }
          </p>
        </Card>
      )}
    </ManagerLayout>
  );
};

export default BookingList;
