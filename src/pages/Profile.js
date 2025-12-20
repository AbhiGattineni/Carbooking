import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiPhone, FiEdit2, FiSave, FiX, FiArrowLeft, FiLogOut } from 'react-icons/fi';
import { Card, Button, Input, Loading } from '../components/common';
import { logOut } from '../firebase/auth';
import { getUserProfile, updateUserProfile } from '../firebase/firestore';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    phone: '',
    email: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    const fetchUserProfile = () => {
      try {
        // Get user from localStorage
        const userData = localStorage.getItem('user');
        if (!userData) {
          setPageLoading(false);
          navigate('/login');
          return;
        }

        const parsedUser = JSON.parse(userData);
        
        // Ensure we have at least basic user data
        if (!parsedUser) {
          setPageLoading(false);
          navigate('/login');
          return;
        }

        // Set user immediately with localStorage data (don't wait for Firestore)
        setUser(parsedUser);
        setFormData({
          displayName: parsedUser.displayName || parsedUser.name || 'User',
          phone: parsedUser.phone || '',
          email: parsedUser.email || parsedUser.user?.email || ''
        });

        // Stop loading immediately - we have the data we need
        setPageLoading(false);

        // Try to fetch complete user data from Firestore (truly non-blocking, in background)
        if (parsedUser.uid) {
          // Use a timeout to prevent hanging
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Timeout')), 3000)
          );

          Promise.race([
            getUserProfile(parsedUser.uid),
            timeoutPromise
          ])
          .then((result) => {
            if (result && result.user && !result.error) {
              const completeUser = {
                ...parsedUser,
                ...result.user
              };
              setUser(completeUser);
              setFormData({
                displayName: completeUser.displayName || completeUser.name || parsedUser.displayName || 'User',
                phone: completeUser.phone || parsedUser.phone || '',
                email: completeUser.email || parsedUser.email || ''
              });
            }
          })
          .catch((error) => {
            // Silently fail - we already have localStorage data
            console.log('Firestore not available or timeout, using localStorage data');
          });
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        setPageLoading(false);
        navigate('/login');
      }
    };

    fetchUserProfile();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    const trimmedName = formData.displayName?.trim() || '';
    if (!trimmedName || trimmedName.length < 2) {
      newErrors.displayName = 'Name must be at least 2 characters';
    }
    if (formData.phone && formData.phone.trim() && !/^[0-9]{10}$/.test(formData.phone.trim())) {
      newErrors.phone = 'Phone number must be 10 digits';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setLoading(true);
    
    // Always update localStorage first
    const updatedUser = {
      ...user,
      displayName: formData.displayName,
      phone: formData.phone
    };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
    
    // Try to update Firestore (non-blocking)
    if (user.uid) {
      try {
        const { error } = await updateUserProfile(user.uid, {
          displayName: formData.displayName,
          phone: formData.phone
        });

        if (error) {
          console.log('Firestore update error (non-critical):', error);
        }
      } catch (error) {
        console.log('Firestore not available, data saved to localStorage');
      }
    }

    setIsEditing(false);
    setLoading(false);
  };

  const handleCancel = () => {
    setFormData({
      displayName: user.displayName || '',
      phone: user.phone || '',
      email: user.email || ''
    });
    setErrors({});
    setIsEditing(false);
  };

  const handleLogout = async () => {
    await logOut();
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">No User Data</h2>
          <p className="text-gray-600 mb-6">Unable to load user profile. Please sign in again.</p>
          <Button onClick={() => navigate('/login')} className="gradient-primary text-white">
            Go to Login
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-soft sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors">
              <FiArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Home</span>
            </Link>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              <FiLogOut className="mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
        {/* Profile Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 bg-gradient-primary rounded-full mb-3 sm:mb-4 shadow-soft">
            <FiUser className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">My Profile</h1>
          <p className="text-sm sm:text-base text-gray-600">Manage your account information</p>
        </div>

        {/* Profile Card */}
        <Card className="p-4 sm:p-6 lg:p-8 border-0 shadow-medium">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-3">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Personal Information</h2>
            {!isEditing && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="w-full sm:w-auto"
              >
                <FiEdit2 className="mr-2" />
                Edit Profile
              </Button>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <Input
                label="Full Name"
                type="text"
                name="displayName"
                value={formData.displayName || ''}
                onChange={handleChange}
                placeholder="Enter your full name"
                error={errors.displayName}
                disabled={!isEditing}
                icon={<FiUser className="w-5 h-5 text-gray-400" />}
              />
            </div>

            <div>
              <Input
                label="Email Address"
                type="email"
                name="email"
                value={formData.email || ''}
                disabled={true}
                placeholder="No email available"
                icon={<FiMail className="w-5 h-5 text-gray-400" />}
              />
              <p className="mt-1 text-xs text-gray-500">Email cannot be changed</p>
            </div>

            <div>
              <Input
                label="Phone Number"
                type="tel"
                name="phone"
                value={formData.phone || ''}
                onChange={handleChange}
                placeholder="Enter your phone number (optional)"
                error={errors.phone}
                disabled={!isEditing}
                icon={<FiPhone className="w-5 h-5 text-gray-400" />}
              />
            </div>
          </div>

          {isEditing && (
            <div className="flex gap-3 mt-8 pt-6 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={handleCancel}
                fullWidth
              >
                <FiX className="mr-2" />
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                isLoading={loading}
                fullWidth
                className="gradient-primary text-white"
              >
                <FiSave className="mr-2" />
                Save Changes
              </Button>
            </div>
          )}
        </Card>

        {/* Additional Info */}
        <Card className="p-6 border-0 shadow-soft mt-6">
          <h3 className="font-semibold text-gray-900 mb-4">Account Details</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">User ID</span>
              <span className="font-medium text-gray-900 font-mono text-xs">
                {user.uid || user.email || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Account Status</span>
              <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                Active
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Member Since</span>
              <span className="font-medium text-gray-900">
                {user.createdAt ? 
                  (user.createdAt.seconds ? 
                    new Date(user.createdAt.seconds * 1000).toLocaleDateString('en-IN', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    }) :
                    new Date(user.createdAt).toLocaleDateString('en-IN', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })
                  ) : 
                  new Date().toLocaleDateString('en-IN', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })
                }
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Profile;

