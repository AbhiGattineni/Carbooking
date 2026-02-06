import React, { useRef, useState } from 'react';
import { FiCamera, FiUpload, FiX, FiCheck } from 'react-icons/fi';
import { Button, Card } from './common';

const LicenseUpload = ({ onUploadComplete, required = true }) => {
  const [frontImage, setFrontImage] = useState(null);
  const [backImage, setBackImage] = useState(null);
  const [frontPreview, setFrontPreview] = useState(null);
  const [backPreview, setBackPreview] = useState(null);
  const frontInputRef = useRef(null);
  const backInputRef = useRef(null);

  const handleImageCapture = (side, e) => {
    const file = e.target.files[0];
    if (file) {
      if (side === 'front') {
        setFrontImage(file);
        const reader = new FileReader();
        reader.onloadend = () => {
          setFrontPreview(reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        setBackImage(file);
        const reader = new FileReader();
        reader.onloadend = () => {
          setBackPreview(reader.result);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleCameraCapture = async (side) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();
      
      // Create a modal for camera preview
      const modal = document.createElement('div');
      modal.className = 'fixed inset-0 z-50 bg-black bg-opacity-75 flex items-center justify-center';
      
      const container = document.createElement('div');
      container.className = 'bg-white rounded-lg p-4 max-w-md w-full mx-4';
      
      const videoContainer = document.createElement('div');
      videoContainer.className = 'mb-4';
      videoContainer.appendChild(video);
      video.style.width = '100%';
      video.style.height = 'auto';
      
      const buttonContainer = document.createElement('div');
      buttonContainer.className = 'flex gap-2 justify-end';
      
      const captureBtn = document.createElement('button');
      captureBtn.className = 'px-4 py-2 bg-primary-600 text-white rounded-lg';
      captureBtn.textContent = 'Capture';
      captureBtn.onclick = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);
        
        canvas.toBlob((blob) => {
          const file = new File([blob], `license-${side}.jpg`, { type: 'image/jpeg' });
          if (side === 'front') {
            setFrontImage(file);
            setFrontPreview(canvas.toDataURL());
          } else {
            setBackImage(file);
            setBackPreview(canvas.toDataURL());
          }
          
          stream.getTracks().forEach(track => track.stop());
          document.body.removeChild(modal);
        }, 'image/jpeg');
      };
      
      const cancelBtn = document.createElement('button');
      cancelBtn.className = 'px-4 py-2 bg-gray-300 text-gray-700 rounded-lg';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.onclick = () => {
        stream.getTracks().forEach(track => track.stop());
        document.body.removeChild(modal);
      };
      
      buttonContainer.appendChild(cancelBtn);
      buttonContainer.appendChild(captureBtn);
      
      container.appendChild(videoContainer);
      container.appendChild(buttonContainer);
      modal.appendChild(container);
      document.body.appendChild(modal);
    } catch (error) {
      // Camera access denied - user can upload image instead
      // Camera access denied - user can upload image instead
    }
  };

  const removeImage = (side) => {
    if (side === 'front') {
      setFrontImage(null);
      setFrontPreview(null);
      if (frontInputRef.current) frontInputRef.current.value = '';
    } else {
      setBackImage(null);
      setBackPreview(null);
      if (backInputRef.current) backInputRef.current.value = '';
    }
  };

  React.useEffect(() => {
    if (onUploadComplete && frontImage && backImage) {
      onUploadComplete({
        front: frontImage,
        back: backImage
      });
    }
  }, [frontImage, backImage, onUploadComplete]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">Driving License</h3>
        <p className="text-sm text-gray-600">Upload or capture photos of your driving license (both sides)</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Front Side */}
        <Card className="p-4">
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Front Side {required && <span className="text-red-500">*</span>}
            </label>
          </div>
          
          {frontPreview ? (
            <div className="relative">
              <img
                src={frontPreview}
                alt="License Front"
                className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
              />
              <button
                onClick={() => removeImage('front')}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors"
              >
                <FiX className="w-4 h-4" />
              </button>
              <div className="absolute bottom-2 left-2 bg-green-500 text-white rounded-full p-1">
                <FiCheck className="w-4 h-4" />
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                    <FiUpload className="w-8 h-8 text-gray-400" />
                  </div>
                </div>
                <div className="space-y-2">
                  <input
                    ref={frontInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageCapture('front', e)}
                    className="hidden"
                    id="front-upload"
                  />
                  <div className="flex gap-2 justify-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => frontInputRef.current?.click()}
                    >
                      <FiUpload className="mr-2" />
                      Upload
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCameraCapture('front')}
                    >
                      <FiCamera className="mr-2" />
                      Camera
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Back Side */}
        <Card className="p-4">
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Back Side {required && <span className="text-red-500">*</span>}
            </label>
          </div>
          
          {backPreview ? (
            <div className="relative">
              <img
                src={backPreview}
                alt="License Back"
                className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
              />
              <button
                onClick={() => removeImage('back')}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors"
              >
                <FiX className="w-4 h-4" />
              </button>
              <div className="absolute bottom-2 left-2 bg-green-500 text-white rounded-full p-1">
                <FiCheck className="w-4 h-4" />
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                    <FiUpload className="w-8 h-8 text-gray-400" />
                  </div>
                </div>
                <div className="space-y-2">
                  <input
                    ref={backInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageCapture('back', e)}
                    className="hidden"
                    id="back-upload"
                  />
                  <div className="flex gap-2 justify-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => backInputRef.current?.click()}
                    >
                      <FiUpload className="mr-2" />
                      Upload
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCameraCapture('back')}
                    >
                      <FiCamera className="mr-2" />
                      Camera
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default LicenseUpload;

