import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSave, FiX, FiUpload, FiAlertCircle, FiPlus } from 'react-icons/fi';
import { ManagerLayout } from '../../components/layout';
import { Card, Button, Loading } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { createCar } from '../../firebase/cars';
import { uploadCarImages } from '../../firebase/storage';

const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'];
const TRANSMISSION_TYPES = ['Automatic', 'Manual'];
const CAR_SUBTYPES = ['Sedan', 'SUV', 'Hatchback', 'MUV', 'Luxury', 'Convertible', 'Pickup', 'Van'];
const COMMON_FEATURES = [
  'AC', 'GPS Navigation', 'Bluetooth', 'USB Charging', 'Sunroof', 
  'Leather Seats', 'Cruise Control', 'Backup Camera', 'Airbags',
  'ABS', 'Parking Sensors', 'Keyless Entry', 'Push Start',
  'Power Windows', 'Power Steering', 'Music System', 'Touchscreen'
];

const CarAdd = () => {
  const navigate = useNavigate();
  const { user, managerCompanyId } = useAuth();
  const [loading, setLoading] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  
  const [formData, setFormData] = useState({
    // Basic Info
    name: '',
    brand: '',
    model: '',
    subType: '',
    year: new Date().getFullYear(),
    color: '',
    
    // Specifications
    seats: 5,
    transmission: 'Manual',
    fuelType: 'Petrol',
    mileage: '',
    odometer: '',
    registrationNumber: '',
    
    // Features & Description
    features: [],
    description: '',
    
    // Pricing
    price12Hour: '',
    price24Hour: '',
    
    // Booking Limits
    minBookingHours: 6,
    maxBookingHours: 720,
    
    // Visibility Controls
    hiddenFields: [],
    
    // Status
    status: 'active'
  });

  const [errors, setErrors] = useState({});

  // Handle input change
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : Number(value)) : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // Handle image upload
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const maxFiles = 5 - imageFiles.length;
    const newFiles = files.slice(0, maxFiles);
    
    if (newFiles.length > 0) {
      setImageFiles(prev => [...prev, ...newFiles]);
      
      // Create previews
      newFiles.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreviews(prev => [...prev, reader.result]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Handle features toggle
  const handleFeatureToggle = (feature) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  // Handle hidden fields toggle
  const handleHiddenFieldToggle = (field) => {
    setFormData(prev => ({
      ...prev,
      hiddenFields: prev.hiddenFields.includes(field)
        ? prev.hiddenFields.filter(f => f !== field)
        : [...prev.hiddenFields, field]
    }));
  };

  // Validate form - accepts data to validate
  const validateForm = (data) => {
    const newErrors = {};
    
    if (!data.name || !data.name.trim()) newErrors.name = 'Car name is required';
    if (!data.brand || !data.brand.trim()) newErrors.brand = 'Brand is required';
    if (!data.seats || data.seats < 1) newErrors.seats = 'Valid seat count required';
    if (!data.price12Hour || data.price12Hour <= 0) newErrors.price12Hour = '12-hour price is required';
    if (!data.price24Hour || data.price24Hour <= 0) newErrors.price24Hour = '24-hour price is required';
    
    // Image is optional for now (can be added later)
    // if (imageFiles.length === 0) newErrors.images = 'At least one image is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Get values directly from DOM to handle browser automation
    const form = e.target;
    const nameInput = form.querySelector('input[name="name"]');
    const brandInput = form.querySelector('input[name="brand"]');
    const modelInput = form.querySelector('input[name="model"]');
    const colorInput = form.querySelector('input[name="color"]');
    const seatsInput = form.querySelector('input[name="seats"]');
    const price12Input = form.querySelector('input[name="price12Hour"]');
    const price24Input = form.querySelector('input[name="price24Hour"]');
    const mileageInput = form.querySelector('input[name="mileage"]');
    const odometerInput = form.querySelector('input[name="odometer"]');
    const regInput = form.querySelector('input[name="registrationNumber"]');
    const yearInput = form.querySelector('input[name="year"]');
    const minBookingInput = form.querySelector('input[name="minBookingHours"]');
    const maxBookingInput = form.querySelector('input[name="maxBookingHours"]');
    const subTypeSelect = form.querySelector('select[name="subType"]');
    const transmissionSelect = form.querySelector('select[name="transmission"]');
    const fuelTypeSelect = form.querySelector('select[name="fuelType"]');
    const descriptionTextarea = form.querySelector('textarea[name="description"]');
    
    // Use DOM values if available, otherwise fall back to state
    const actualData = {
      name: nameInput?.value || formData.name,
      brand: brandInput?.value || formData.brand,
      model: modelInput?.value || formData.model,
      color: colorInput?.value || formData.color,
      seats: seatsInput?.value ? Number(seatsInput.value) : formData.seats,
      price12Hour: price12Input?.value ? Number(price12Input.value) : formData.price12Hour,
      price24Hour: price24Input?.value ? Number(price24Input.value) : formData.price24Hour,
      mileage: mileageInput?.value || formData.mileage,
      odometer: odometerInput?.value ? Number(odometerInput.value) : formData.odometer,
      registrationNumber: regInput?.value || formData.registrationNumber,
      year: yearInput?.value ? Number(yearInput.value) : formData.year,
      minBookingHours: minBookingInput?.value ? Number(minBookingInput.value) : formData.minBookingHours,
      maxBookingHours: maxBookingInput?.value ? Number(maxBookingInput.value) : formData.maxBookingHours,
      subType: subTypeSelect?.value || formData.subType,
      transmission: transmissionSelect?.value || formData.transmission,
      fuelType: fuelTypeSelect?.value || formData.fuelType,
      description: descriptionTextarea?.value || formData.description,
      features: formData.features,
      hiddenFields: formData.hiddenFields,
      status: formData.status
    };
    
    if (!validateForm(actualData)) return;
    
    setLoading(true);
    
    try {
      // Create a temporary car ID for image upload
      const tempCarId = Date.now().toString();
      
      // Upload images
      let imageUrls = [];
      if (imageFiles.length > 0) {
        const uploadResult = await uploadCarImages(imageFiles, managerCompanyId, tempCarId);
        if (uploadResult.urls) {
          imageUrls = uploadResult.urls;
        }
      }
      
      // Create car with actual data
      const carData = {
        ...actualData,
        images: imageUrls,
        price12Hour: Number(actualData.price12Hour),
        price24Hour: Number(actualData.price24Hour),
        seats: Number(actualData.seats),
        year: actualData.year ? Number(actualData.year) : null,
        odometer: actualData.odometer ? Number(actualData.odometer) : null,
        minBookingHours: Number(actualData.minBookingHours),
        maxBookingHours: Number(actualData.maxBookingHours),
      };
      
      const result = await createCar(managerCompanyId, carData, user?.uid);
      
      if (result.error) {
        setErrors({ submit: result.error });
        setLoading(false);
        return;
      }
      
      navigate('/manager/cars', { 
        state: { message: `Car "${actualData.name}" added successfully!` }
      });
      
    } catch (error) {
      console.error('Error creating car:', error);
      setErrors({ submit: 'Failed to add car. Please try again.' });
      setLoading(false);
    }
  };

  return (
    <ManagerLayout title="Add New Car">
      <form onSubmit={handleSubmit}>
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Submit Error */}
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
              <FiAlertCircle className="text-red-500 flex-shrink-0" size={20} />
              <p className="text-red-700">{errors.submit}</p>
            </div>
          )}

          {/* Images */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Car Images</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <FiX size={14} />
                  </button>
                </div>
              ))}
              
              {imageFiles.length < 5 && (
                <label className="aspect-video bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-colors">
                  <FiUpload size={24} className="text-gray-400 mb-2" />
                  <span className="text-sm text-gray-500">Add Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    multiple
                  />
                </label>
              )}
            </div>
            
            <p className="text-sm text-gray-500 mt-2">
              Upload up to 5 images. First image will be the primary image.
            </p>
            {errors.images && <p className="text-red-500 text-sm mt-1">{errors.images}</p>}
          </Card>

          {/* Basic Information */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Car Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g., Toyota Fortuner"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Brand *
                </label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="e.g., Toyota"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                    errors.brand ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.brand && <p className="text-red-500 text-sm mt-1">{errors.brand}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Model
                </label>
                <input
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleChange}
                  placeholder="e.g., Fortuner"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type
                </label>
                <select
                  name="subType"
                  value={formData.subType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Select type</option>
                  {CAR_SUBTYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year
                </label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  min="1990"
                  max={new Date().getFullYear() + 1}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Color
                </label>
                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  placeholder="e.g., Pearl White"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </Card>

          {/* Specifications */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Specifications</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Seats *
                </label>
                <input
                  type="number"
                  name="seats"
                  value={formData.seats}
                  onChange={handleChange}
                  min="1"
                  max="50"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                    errors.seats ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.seats && <p className="text-red-500 text-sm mt-1">{errors.seats}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Transmission
                </label>
                <select
                  name="transmission"
                  value={formData.transmission}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {TRANSMISSION_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fuel Type
                </label>
                <select
                  name="fuelType"
                  value={formData.fuelType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {FUEL_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mileage
                </label>
                <input
                  type="text"
                  name="mileage"
                  value={formData.mileage}
                  onChange={handleChange}
                  placeholder="e.g., 15 kmpl"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Odometer (km)
                </label>
                <input
                  type="number"
                  name="odometer"
                  value={formData.odometer}
                  onChange={handleChange}
                  placeholder="e.g., 25000"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Registration Number
                </label>
                <input
                  type="text"
                  name="registrationNumber"
                  value={formData.registrationNumber}
                  onChange={handleChange}
                  placeholder="e.g., MH01AB1234"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </Card>

          {/* Features */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Features</h3>
            
            <div className="flex flex-wrap gap-2">
              {COMMON_FEATURES.map(feature => (
                <button
                  key={feature}
                  type="button"
                  onClick={() => handleFeatureToggle(feature)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    formData.features.includes(feature)
                      ? 'bg-primary-100 text-primary-700 border border-primary-200'
                      : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                  }`}
                >
                  {feature}
                </button>
              ))}
            </div>
            
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                placeholder="Additional details about the car..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </Card>

          {/* Pricing */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pricing</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  12-Hour Rental Price (₹) *
                </label>
                <input
                  type="number"
                  name="price12Hour"
                  value={formData.price12Hour}
                  onChange={handleChange}
                  min="0"
                  placeholder="e.g., 1500"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                    errors.price12Hour ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.price12Hour && <p className="text-red-500 text-sm mt-1">{errors.price12Hour}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  24-Hour Rental Price (₹) *
                </label>
                <input
                  type="number"
                  name="price24Hour"
                  value={formData.price24Hour}
                  onChange={handleChange}
                  min="0"
                  placeholder="e.g., 2500"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                    errors.price24Hour ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.price24Hour && <p className="text-red-500 text-sm mt-1">{errors.price24Hour}</p>}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Booking Duration (hours)
                </label>
                <input
                  type="number"
                  name="minBookingHours"
                  value={formData.minBookingHours}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Maximum Booking Duration (hours)
                </label>
                <input
                  type="number"
                  name="maxBookingHours"
                  value={formData.maxBookingHours}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </Card>

          {/* Visibility Controls */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Visibility Settings</h3>
            <p className="text-sm text-gray-500 mb-4">Select fields to hide from customers</p>
            
            <div className="flex flex-wrap gap-2">
              {['odometer', 'registrationNumber', 'mileage', 'year'].map(field => (
                <button
                  key={field}
                  type="button"
                  onClick={() => handleHiddenFieldToggle(field)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    formData.hiddenFields.includes(field)
                      ? 'bg-red-100 text-red-700 border border-red-200'
                      : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                  }`}
                >
                  {field === 'registrationNumber' ? 'Registration' : field.charAt(0).toUpperCase() + field.slice(1)}
                  {formData.hiddenFields.includes(field) && ' (Hidden)'}
                </button>
              ))}
            </div>
          </Card>

          {/* Status */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Status</h3>
            
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="active"
                  checked={formData.status === 'active'}
                  onChange={handleChange}
                  className="w-4 h-4 text-primary-600"
                />
                <span className="text-gray-700">Active (Available for booking)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="maintenance"
                  checked={formData.status === 'maintenance'}
                  onChange={handleChange}
                  className="w-4 h-4 text-primary-600"
                />
                <span className="text-gray-700">Under Maintenance</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="inactive"
                  checked={formData.status === 'inactive'}
                  onChange={handleChange}
                  className="w-4 h-4 text-primary-600"
                />
                <span className="text-gray-700">Inactive</span>
              </label>
            </div>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/manager/cars')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2"
            >
              {loading ? <Loading size="sm" /> : <FiSave size={18} />}
              Add Car
            </Button>
          </div>
        </div>
      </form>
    </ManagerLayout>
  );
};

export default CarAdd;
