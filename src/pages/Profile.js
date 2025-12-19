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
    const fetchUserProfile = async () => {
      try {
        // Get user from localStorage
        const userData = localStorage.getItem('user');
        if (userData) {
          const parsedUser = JSON.parse(userData);
          
          try {
            // Try to fetch complete user data from Firestore
            const { user: firestoreUser, error } = await getUserProfile(parsedUser.uid);
            
            if (firestoreUser) {
              const completeUser = {
                ...parsedUser,
                ...firestoreUser
              };
              setUser(completeUser);
              setFormData({
                displayName: completeUser.displayName || '',
                phone: completeUser.phone || '',
                email: completeUser.email || ''
              });
            } else {
              // If no Firestore data, use localStorage data
              setUser(parsedUser);
              setFormData({
                displayName: parsedUser.displayName || '',
                phone: parsedUser.phone || '',
                email: parsedUser.email || ''
              });
            }
          } catch (firestoreError) {
            // If Firestore fails, use localStorage data
            console.error('Firestore error:', firestoreError);
            setUser(parsedUser);
            setFormData({
              displayName: parsedUser.displayName || '',
              phone: parsedUser.phone || '',
              email: parsedUser.email || ''
            });
          }
        } else {
          navigate('/login');
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        navigate('/login');
      } finally {
        setPageLoading(false);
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
    if (!formData.displayName.trim()) {
      newErrors.displayName = 'Name is required';
    }
    if (formData.phone && !/^[0-9]{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be 10 digits';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setLoading(true);
    
    try {
      // Try to update Firestore
      const { error } = await updateUserProfile(user.uid, {
        displayName: formData.displayName,
        phone: formData.phone
      });

      if (error) {
        console.error('Firestore update error:', error);
        // Still update localStorage even if Firestore fails
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      // Continue with localStorage update
    }

    // Always update localStorage
    const updatedUser = {
      ...user,
      displayName: formData.displayName,
      phone: formData.phone
    };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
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
    return null;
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

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Profile Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-primary rounded-full mb-4 shadow-soft">
            <FiUser className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Profile</h1>
          <p className="text-gray-600">Manage your account information</p>
        </div>

        {/* Profile Card */}
        <Card className="p-8 border-0 shadow-medium">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
            {!isEditing && (
              <Button
                variant="outline"
                onClick={() => setIsEditing(true)}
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
                value={formData.displayName}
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
                value={formData.email}
                disabled={true}
                icon={<FiMail className="w-5 h-5 text-gray-400" />}
              />
              <p className="mt-1 text-xs text-gray-500">Email cannot be changed</p>
            </div>

            <div>
              <Input
                label="Phone Number"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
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
              <span className="font-medium text-gray-900">{user.uid}</span>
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
                  new Date(user.createdAt.seconds * 1000).toLocaleDateString('en-IN', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  }) : 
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

