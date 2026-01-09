import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiStar, FiSearch, FiFilter, FiUser, FiZap, FiCalendar, FiLogOut } from 'react-icons/fi';
import { carsData } from '../data/carsData';
import { Card, Button } from '../components/common';
import { logOut } from '../firebase/auth';

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFuelType, setSelectedFuelType] = useState('all');

  const fuelTypes = ['all', ...new Set(carsData.map(car => car.fuelType))];

  const filteredCars = carsData.filter(car => {
    const matchesSearch = car.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         car.brand.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFuel = selectedFuelType === 'all' || car.fuelType === selectedFuelType;
    
    return matchesSearch && matchesFuel && car.available;
  });

  const handleCarClick = (carId) => {
    navigate(`/car/${carId}`);
  };

  const handleLogout = async () => {
    await logOut();
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Modern Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-soft sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <Link to="/" className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-primary rounded-xl flex items-center justify-center shadow-soft">
                <svg className="w-4 h-4 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </div>
              <div>
                <h1 className="text-base sm:text-xl font-bold text-gray-900">CarBooking</h1>
                <p className="text-xs text-gray-500 hidden sm:block">Drive Your Dreams</p>
              </div>
            </Link>
            <div className="flex items-center gap-2 sm:gap-4">
              {user ? (
                <>
                  <span className="hidden sm:block text-sm text-gray-600">
                    Welcome, {user.displayName || 'User'}
                  </span>
                  <Link to="/bookings">
                    <Button variant="outline" className="flex items-center gap-2">
                      <FiCalendar className="w-5 h-5" />
                      <span className="hidden md:inline">Bookings</span>
                    </Button>
                  </Link>
                  <Link to="/profile">
                    <Button variant="outline" size="sm" className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4">
                      <FiUser className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span className="hidden sm:inline">Profile</span>
                    </Button>
                  </Link>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleLogout}
                    className="flex items-center gap-1 sm:gap-2 text-red-600 border-red-200 hover:bg-red-50 px-2 sm:px-4"
                  >
                    <FiLogOut className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="hidden lg:inline">Logout</span>
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" className="hidden sm:flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-primary-600 transition-colors">
                    <FiUser className="w-5 h-5" />
                    <span className="font-medium">Sign In</span>
                  </Link>
                  <Link to="/register">
                    <Button className="gradient-primary text-white shadow-soft">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 via-primary-500 to-primary-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
          <div className="text-center">
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4 px-2">Find Your Perfect Ride</h2>
            <p className="text-base sm:text-lg lg:text-xl text-primary-100 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
              Book premium cars at affordable prices. Experience comfort and style on every journey.
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-10">
        <Card className="p-4 sm:p-6 shadow-medium border-0">
          <div className="space-y-3 sm:space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <FiSearch className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
              <input
                type="text"
                placeholder="Search by car name or brand..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-400 text-sm sm:text-base"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 sm:gap-3 items-center">
              <div className="flex items-center gap-1.5 sm:gap-2 text-gray-600">
                <FiFilter className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="text-xs sm:text-sm font-medium">Filters:</span>
              </div>
              
              <select
                value={selectedFuelType}
                onChange={(e) => setSelectedFuelType(e.target.value)}
                className="px-3 sm:px-4 py-2 sm:py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white text-xs sm:text-sm font-medium text-gray-700 cursor-pointer hover:border-primary-300 transition-colors flex-1 sm:flex-initial"
              >
                {fuelTypes.map(fuel => (
                  <option key={fuel} value={fuel}>
                    {fuel === 'all' ? '⛽ All Fuel Types' : `⛽ ${fuel}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>
      </section>

      {/* Cars Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
        {filteredCars.length === 0 ? (
          <div className="text-center py-12 sm:py-16">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiSearch className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400" />
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No cars found</h3>
            <p className="text-sm sm:text-base text-gray-600">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">
                Available Cars
              </h2>
              <p className="text-sm sm:text-base text-gray-600">{filteredCars.length} car{filteredCars.length !== 1 ? 's' : ''} available</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredCars.map(car => (
                <Card
                  key={car.id}
                  hover
                  onClick={() => handleCarClick(car.id)}
                  className="overflow-hidden border-0 shadow-soft card-hover"
                >
                  <div className="relative">
                    <img
                      src={car.image}
                      alt={car.name}
                      className="w-full h-48 sm:h-56 object-cover"
                    />
                    <div className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-white/95 backdrop-blur-sm px-2 py-1 sm:px-3 sm:py-1.5 rounded-full flex items-center gap-1 sm:gap-1.5 shadow-soft">
                      <FiStar className="text-yellow-400 fill-yellow-400 w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="text-xs sm:text-sm font-semibold text-gray-900">{car.rating}</span>
                    </div>
                    {car.fuelType === 'Electric' && (
                      <div className="absolute top-2 left-2 sm:top-4 sm:left-4 bg-primary-500 text-white px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-xs font-semibold flex items-center gap-1">
                        <FiZap className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        Electric
                      </div>
                    )}
                  </div>
                  
                  <div className="p-4 sm:p-5">
                    <div className="mb-2 sm:mb-3">
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">{car.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">{car.brand} • {car.model}</p>
                    </div>
                    
                    <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                      <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-lg">
                        {car.seats} Seats
                      </span>
                      <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-lg">
                        {car.transmission}
                      </span>
                      <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-lg">
                        {car.mileage}
                      </span>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 pt-3 sm:pt-4 border-t border-gray-100">
                      <div>
                        <p className="text-xl sm:text-2xl font-bold text-primary-600">
                          ₹{car.pricePerSlot.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">per 12-hour slot</p>
                      </div>
                      <Button 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCarClick(car.id);
                        }}
                        className="gradient-primary text-white w-full sm:w-auto"
                      >
                        Book Now
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-12 sm:mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary-500 rounded-lg"></div>
                <span className="font-bold text-lg">CarBooking</span>
              </div>
              <p className="text-gray-400 text-sm">Your trusted partner for premium car rentals.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <Link to="/terms" className="hover:text-white transition-colors">
                    Terms & Conditions
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/refund-cancellation" className="hover:text-white transition-colors">
                    Refund & Cancellation
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Connect</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Facebook</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Twitter</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Instagram</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 CarBooking. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
