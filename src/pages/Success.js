import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiCheckCircle, FiCalendar, FiClock, FiDownload } from 'react-icons/fi';
import { Card, Button } from '../components/common';
import LicenseUpload from '../components/LicenseUpload';
import Navbar from '../components/Navbar';
import { formatDateTime } from '../data/carsData';

const Success = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [bookingData, setBookingData] = useState(null);
  const [bookingId, setBookingId] = useState('');
  const [showLicenseUpload, setShowLicenseUpload] = useState(true);
  const [licenseUploaded, setLicenseUploaded] = useState(false);

  useEffect(() => {
    if (!location.state) {
      navigate('/');
      return;
    }
    setBookingData(location.state);
    setBookingId(location.state.bookingId || `BK${Date.now()}`);
  }, [location, navigate]);

  const handleLicenseUpload = (data) => {
    if (data && data.front && data.back) {
      setLicenseUploaded(true);
      setShowLicenseUpload(false);
    }
  };

  const handleDownloadReceipt = () => {
    // Receipt download feature will be implemented soon
    // For now, this is a placeholder
  };

  if (!bookingData) {
    return null;
  }

  const { car, fromDateTime, toDateTime, duration, durationHours, costBreakdown, totalAmount, finalTotal: savedFinalTotal } = bookingData;

  const subtotal = totalAmount || 0;
  const gst = subtotal * 0.18;
  const serviceCharge = 200;
  const finalTotal = savedFinalTotal || (subtotal + gst + serviceCharge);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <Navbar />

      <div className="py-6 sm:py-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Success Header */}
          <Card className="p-6 sm:p-8 text-center mb-4 sm:mb-6 border-0 shadow-medium">
            <div className="flex justify-center mb-4 sm:mb-6">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-soft">
                <FiCheckCircle className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Booking Sent to Manager</h1>
            <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
              Your reservation request has been sent to the manager for approval. You will be notified once it's confirmed.
            </p>
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-primary-50 rounded-lg text-xs sm:text-sm">
              <span className="text-gray-600">Booking ID:</span>
              <span className="font-bold text-primary-600 font-mono">{bookingId}</span>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Left Column - Booking Details */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Car Info */}
            <Card className="p-4 sm:p-6 border-0 shadow-soft">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">Booking Details</h2>
              
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4 sm:mb-6">
                <img
                  src={car.image}
                  alt={car.name}
                  className="w-full sm:w-32 h-32 sm:h-24 object-cover rounded-xl"
                />
                <div className="flex-1">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1">{car.name}</h3>
                  <p className="text-xs sm:text-sm text-gray-600 mb-2">{car.brand} • {car.model}</p>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-gray-200">
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <FiCalendar className="w-4 h-4" />
                    <span>From</span>
                  </div>
                  <p className="font-semibold text-gray-900">{formatDateTime(fromDateTime)}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <FiCalendar className="w-4 h-4" />
                    <span>To</span>
                  </div>
                  <p className="font-semibold text-gray-900">{formatDateTime(toDateTime)}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <FiClock className="w-4 h-4" />
                    <span>Duration</span>
                  </div>
                  <p className="font-semibold text-gray-900">{duration}</p>
                  {costBreakdown && (
                    <p className="text-sm text-gray-600 mt-1">
                      {costBreakdown.slots24Hour > 0 && `${costBreakdown.slots24Hour} × 24hr`}
                      {costBreakdown.slots24Hour > 0 && costBreakdown.slots12Hour > 0 && ' + '}
                      {costBreakdown.slots12Hour > 0 && `${costBreakdown.slots12Hour} × 12hr`}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 mt-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Amount</span>
                  <span className="text-2xl font-bold text-primary-600">
                    ₹{finalTotal.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">{duration}</p>
              </div>
            </Card>

            {/* License Upload Section */}
            {showLicenseUpload && (
              <Card className="p-6 border-0 shadow-soft">
                <div className="mb-4">
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Upload Driving License</h2>
                  <p className="text-sm text-gray-600">
                    Please upload both sides of your driving license to complete the booking process.
                  </p>
                </div>
                <LicenseUpload onUploadComplete={handleLicenseUpload} />
                {licenseUploaded && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
                    <div className="flex items-center gap-2 text-green-800">
                      <FiCheckCircle className="w-5 h-5" />
                      <span className="font-medium">License uploaded successfully!</span>
                    </div>
                  </div>
                )}
              </Card>
            )}

            {licenseUploaded && (
              <Card className="p-6 border-0 shadow-soft bg-gradient-to-br from-green-50 to-primary-50">
                <div className="text-center">
                  <FiCheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">All Set!</h3>
                  <p className="text-gray-600 mb-6">
                    Your booking is complete. We'll send you a confirmation email shortly.
                  </p>
                </div>
              </Card>
            )}
          </div>

            {/* Right Column - Actions */}
            <div className="lg:col-span-1">
            <Card className="p-4 sm:p-6 border-0 shadow-medium sticky top-4">
              <h3 className="font-semibold text-sm sm:text-base text-gray-900 mb-3 sm:mb-4">Next Steps</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-primary-600 font-bold text-sm">1</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Upload License</p>
                    <p className="text-xs text-gray-500 mt-1">Upload both sides of your driving license</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    licenseUploaded ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    <span className={`font-bold text-sm ${
                      licenseUploaded ? 'text-green-600' : 'text-gray-400'
                    }`}>2</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Confirmation</p>
                    <p className="text-xs text-gray-500 mt-1">Receive booking confirmation</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-gray-400 font-bold text-sm">3</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Pickup</p>
                    <p className="text-xs text-gray-500 mt-1">Arrive on time with your documents</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-gray-200">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={handleDownloadReceipt}
                >
                  <FiDownload className="mr-2" />
                  Download Receipt
                </Button>
                <Button
                  fullWidth
                  onClick={() => navigate('/')}
                  className="gradient-primary text-white"
                >
                  Book Another Car
                </Button>
              </div>

              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <p className="text-sm text-blue-800">
                  <strong>Important:</strong> Please arrive on time for pickup. Bring your driving license and booking confirmation.
                </p>
              </div>
            </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Success;
