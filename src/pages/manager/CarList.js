import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiPlus, FiEdit2, FiTrash2, FiSearch,
  FiToggleLeft, FiToggleRight, FiMoreVertical, FiTruck
} from 'react-icons/fi';
import { ManagerLayout } from '../../components/layout';
import { Card, Button, Loading } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { getCarsByCompany, toggleCarStatus, deleteCar } from '../../firebase/cars';

const CarList = () => {
  const { managerCompanyId, isAdmin } = useAuth();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeDropdown, setActiveDropdown] = useState(null);

  useEffect(() => {
    if (managerCompanyId || isAdmin) {
      loadCars();
    }
  }, [managerCompanyId, isAdmin]);

  const loadCars = async () => {
    if (!managerCompanyId && !isAdmin) return;
    
    setLoading(true);
    try {
      const result = await getCarsByCompany(managerCompanyId, { includeInactive: true });
      setCars(result.cars || []);
    } catch (error) {
      console.error('Error loading cars:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (car) => {
    const newStatus = car.status === 'active' ? 'inactive' : 'active';
    const result = await toggleCarStatus(car.id, newStatus);
    
    if (!result.error) {
      setCars(cars.map(c => 
        c.id === car.id ? { ...c, status: newStatus } : c
      ));
    }
    setActiveDropdown(null);
  };

  const handleDelete = async (car) => {
    if (!window.confirm(`Are you sure you want to delete "${car.name}"? This action cannot be undone.`)) {
      return;
    }
    
    const result = await deleteCar(car.id);
    
    if (!result.error) {
      setCars(cars.filter(c => c.id !== car.id));
    }
    setActiveDropdown(null);
  };

  // Filter cars
  const filteredCars = cars.filter(car => {
    const matchesSearch = car.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.model?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || car.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <ManagerLayout title="Cars">
        <div className="flex items-center justify-center h-64">
          <Loading />
        </div>
      </ManagerLayout>
    );
  }

  return (
    <ManagerLayout title="Cars">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Your Cars</h2>
          <p className="text-gray-600">{cars.length} total cars</p>
        </div>
        <Link to="/manager/cars/new">
          <Button className="flex items-center gap-2">
            <FiPlus size={18} />
            Add Car
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by name, brand, or model..."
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
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </Card>

      {/* Cars Grid */}
      {filteredCars.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCars.map((car) => (
            <Card key={car.id} className="overflow-hidden">
              {/* Car Image */}
              <div className="aspect-video bg-gray-100 relative">
                {car.images?.[0] ? (
                  <img 
                    src={car.images[0]} 
                    alt={car.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FiTruck size={48} className="text-gray-300" />
                  </div>
                )}
                <span className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium ${
                  car.status === 'active' 
                    ? 'bg-green-100 text-green-700' 
                    : car.status === 'maintenance'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {car.status}
                </span>
              </div>
              
              {/* Car Info */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">{car.name}</h3>
                    <p className="text-sm text-gray-500">
                      {car.brand} {car.model && `• ${car.model}`} {car.year && `• ${car.year}`}
                    </p>
                  </div>
                  
                  {/* Actions Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setActiveDropdown(activeDropdown === car.id ? null : car.id)}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <FiMoreVertical size={18} />
                    </button>
                    
                    {activeDropdown === car.id && (
                      <>
                        <div 
                          className="fixed inset-0 z-10" 
                          onClick={() => setActiveDropdown(null)}
                        />
                        <div className="absolute right-0 mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                          <Link
                            to={`/manager/cars/${car.id}`}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          >
                            <FiEdit2 size={14} />
                            Edit
                          </Link>
                          <button
                            onClick={() => handleToggleStatus(car)}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 w-full"
                          >
                            {car.status === 'active' ? (
                              <>
                                <FiToggleLeft size={14} />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <FiToggleRight size={14} />
                                Activate
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(car)}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full"
                          >
                            <FiTrash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                
                {/* Specs */}
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600">
                    {car.seats} Seats
                  </span>
                  <span className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600">
                    {car.transmission}
                  </span>
                  <span className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600">
                    {car.fuelType}
                  </span>
                </div>
                
                {/* Pricing */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div>
                    <p className="text-xs text-gray-500">12hr</p>
                    <p className="font-semibold text-gray-900">₹{car.price12Hour?.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">24hr</p>
                    <p className="font-semibold text-gray-900">₹{car.price24Hour?.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <div className="text-gray-400 mb-4">
            <FiTruck size={48} className="mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {searchQuery || statusFilter !== 'all' ? 'No cars found' : 'No cars yet'}
          </h3>
          <p className="text-gray-600 mb-4">
            {searchQuery || statusFilter !== 'all' 
              ? 'Try adjusting your search or filters'
              : 'Start by adding your first car'
            }
          </p>
          {!searchQuery && statusFilter === 'all' && (
            <Link to="/manager/cars/new">
              <Button>Add First Car</Button>
            </Link>
          )}
        </Card>
      )}
    </ManagerLayout>
  );
};

export default CarList;
