import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiStar, FiSearch, FiFilter, FiZap, FiTruck } from 'react-icons/fi';
import { Card, Button, Loading } from '../components/common';
import Navbar from '../components/Navbar';
import { CompanySelectModal } from '../components/modals';
import { useTenant } from '../context/TenantContext';
import { getCarsByCompany } from '../firebase/cars';

const Home = () => {
  const navigate = useNavigate();
  const { company, companyId, companies, isMainSite, isLoading: tenantLoading, error: tenantError, setTenantManually } = useTenant();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFuelType, setSelectedFuelType] = useState('all');
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null); // Track locally selected company

  // Determine which company ID to use (from tenant context or local selection)
  const activeCompanyId = companyId || selectedCompany?.id;
  const activeCompany = company || selectedCompany;

  // Load cars when company is set (either from subdomain or local selection)
  useEffect(() => {
    if (tenantLoading) return;
    
    if (isMainSite && !activeCompanyId) {
      // On main site with no company selected, show company selector
      setShowCompanyModal(true);
      setLoading(false);
      setCars([]);
    } else if (activeCompanyId) {
      // Company is set (via subdomain or local selection) - load cars
      loadCompanyCars(activeCompanyId);
    } else {
      // No tenant context - show empty state
      setCars([]);
      setLoading(false);
    }
  }, [activeCompanyId, isMainSite, tenantLoading]);

  const loadCompanyCars = async (companyIdToLoad) => {
    setLoading(true);
    try {
      const result = await getCarsByCompany(companyIdToLoad);
      if (result.cars) {
        // Only show company's cars from Firebase - no static fallback
        setCars(result.cars);
      } else {
        // If error or no cars, show empty state
        setCars([]);
      }
    } catch (error) {
      console.error('Error loading cars:', error);
      // Show empty state on error - don't mix static demo data
      setCars([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle company selection from modal
  const handleCompanySelect = (selectedCompanyData) => {
    setSelectedCompany(selectedCompanyData);
    setShowCompanyModal(false);
    // Optionally also update tenant context for other components
    if (setTenantManually) {
      setTenantManually(selectedCompanyData.slug);
    }
  };

  // Get unique fuel types from loaded cars
  const fuelTypes = ['all', ...new Set(cars.map(car => car.fuelType).filter(Boolean))];

  const filteredCars = cars.filter(car => {
    const matchesSearch = car.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         car.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFuel = selectedFuelType === 'all' || car.fuelType === selectedFuelType;
    const isAvailable = car.available !== false && car.status !== 'inactive' && car.status !== 'maintenance';
    
    return matchesSearch && matchesFuel && isAvailable;
  });

  const handleCarClick = (carId) => {
    navigate(`/car/${carId}`);
  };

  if (tenantLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <Navbar />
        <div className="flex items-center justify-center h-[60vh]">
          <Loading />
        </div>
      </div>
    );
  }

  if (tenantError) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <Navbar />
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <div className="text-6xl mb-4">😕</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Company Not Found</h2>
            <p className="text-gray-600 mb-4">{tenantError}</p>
            <a 
              href={`http://localhost:${window.location.port || '3000'}`}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              Go to main site
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Navbar />

      {/* Company Selection Modal - Show on main site */}
      <CompanySelectModal
        companies={companies}
        isOpen={showCompanyModal && isMainSite}
        onClose={() => setShowCompanyModal(false)}
        onSelect={handleCompanySelect}
      />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 via-primary-500 to-primary-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
          <div className="text-center">
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4 px-2">
              {activeCompany ? `Welcome to ${activeCompany.name}` : 'Find Your Perfect Ride'}
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-primary-100 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
              {activeCompany?.description || 'Book premium cars at affordable prices. Experience comfort and style on every journey.'}
            </p>
            {isMainSite && !activeCompany && (
              <Button 
                onClick={() => setShowCompanyModal(true)}
                className="bg-white text-primary-600 hover:bg-primary-50"
              >
                Select a Rental Company
              </Button>
            )}
            {isMainSite && activeCompany && (
              <Button 
                onClick={() => {
                  setSelectedCompany(null);
                  setCars([]);
                  setShowCompanyModal(true);
                }}
                variant="outline"
                className="border-white text-white hover:bg-white/10"
              >
                Change Company
              </Button>
            )}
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
              <FiTruck className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400" />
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
                      src={car.images?.[0] || car.image}
                      alt={car.name}
                      className="w-full h-48 sm:h-56 object-cover"
                    />
                    {car.rating && (
                      <div className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-white/95 backdrop-blur-sm px-2 py-1 sm:px-3 sm:py-1.5 rounded-full flex items-center gap-1 sm:gap-1.5 shadow-soft">
                        <FiStar className="text-yellow-400 fill-yellow-400 w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span className="text-xs sm:text-sm font-semibold text-gray-900">{car.rating}</span>
                      </div>
                    )}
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
                      <p className="text-xs sm:text-sm text-gray-600">
                        {car.brand} {car.model && `• ${car.model}`}
                      </p>
                    </div>
                    
                    <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                      <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-lg">
                        {car.seats} Seats
                      </span>
                      <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-lg">
                        {car.transmission}
                      </span>
                      {car.mileage && (
                        <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-lg">
                          {car.mileage}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 pt-3 sm:pt-4 border-t border-gray-100">
                      <div>
                        <p className="text-xl sm:text-2xl font-bold text-primary-600">
                          ₹{(car.price12Hour || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">per 12-hour slot</p>
                        <p className="text-xs text-gray-400 mt-0.5">₹{(car.price24Hour || 0).toLocaleString()} / 24hrs</p>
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

      {/* Company Info Section - Show only when company is selected */}
      {activeCompany && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <Card className="p-6 sm:p-8 bg-gray-50">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">About Us</h3>
                <p className="text-gray-600 mb-4">
                  {activeCompany.description || `${activeCompany.name} is your trusted partner for car rentals.`}
                </p>
                {activeCompany.serviceAreas?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Service Areas:</p>
                    <div className="flex flex-wrap gap-2">
                      {activeCompany.serviceAreas.map((area, idx) => (
                        <span key={idx} className="px-3 py-1 bg-white rounded-full text-sm text-gray-600">
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Us</h3>
                <div className="space-y-3">
                  {activeCompany.phone && (
                    <div className="flex items-center gap-3">
                      <span className="text-gray-500">📞</span>
                      <a href={`tel:${activeCompany.phone}`} className="text-gray-700 hover:text-primary-600">
                        {activeCompany.phone}
                      </a>
                    </div>
                  )}
                  {activeCompany.email && (
                    <div className="flex items-center gap-3">
                      <span className="text-gray-500">✉️</span>
                      <a href={`mailto:${activeCompany.email}`} className="text-gray-700 hover:text-primary-600">
                        {activeCompany.email}
                      </a>
                    </div>
                  )}
                  {activeCompany.whatsapp && (
                    <div className="flex items-center gap-3">
                      <span className="text-gray-500">💬</span>
                      <a 
                        href={`https://wa.me/${activeCompany.whatsapp.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-700 hover:text-primary-600"
                      >
                        WhatsApp: {activeCompany.whatsapp}
                      </a>
                    </div>
                  )}
                  {activeCompany.operatingHours && (
                    <div className="flex items-center gap-3">
                      <span className="text-gray-500">🕐</span>
                      <span className="text-gray-700">
                        {activeCompany.operatingHours.open} - {activeCompany.operatingHours.close}
                        {activeCompany.operatingHours.closedDays?.length > 0 && (
                          <span className="text-sm text-gray-500 ml-2">
                            (Closed: {activeCompany.operatingHours.closedDays.join(', ')})
                          </span>
                        )}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-12 sm:mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="text-center text-sm text-gray-400">
            <p>&copy; 2026 {activeCompany?.name || 'CarBooking'}. All rights reserved.</p>
            <p className="mt-2">DEVELOPED BY ANDDHEN GROUP</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
