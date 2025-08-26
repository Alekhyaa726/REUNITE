import React, { useState, useEffect, useRef } from 'react';

// Mock Google Maps for demonstration - replace with actual Google Maps API
const MockMap = ({ items, onMapClick, center }) => {
  const mapRef = useRef(null);
  
  useEffect(() => {
    if (mapRef.current && window.google && window.google.maps) {
      const map = new window.google.maps.Map(mapRef.current, {
        center: center,
        zoom: 13
      });
      
      // Add markers for existing items
      items.forEach(item => {
        const marker = new window.google.maps.Marker({
          position: { lat: item.latitude, lng: item.longitude },
          map: map,
          title: item.name,
          icon: {
            url: item.type === 'lost' ? 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiIGZpbGw9IiNmZjU0NTQiLz4KPHN2Zz4K' : 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiIGZpbGw9IiMxMGI5ODEiLz4KPHN2Zz4K',
            scaledSize: new window.google.maps.Size(30, 30)
          }
        });
        
        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div style="padding: 10px; min-width: 200px; max-width: 300px;">
              <h3 style="margin: 0 0 10px 0; color: #333;">${item.name}</h3>
              ${item.photo_url ? `<img src="${item.photo_url}" alt="${item.name}" style="width: 100%; max-width: 200px; height: auto; border-radius: 4px; margin: 10px 0;">` : ''}
              <p style="margin: 5px 0; font-weight: bold; color: ${item.type === 'lost' ? '#ef4444' : '#10b981'};">
                ${item.type.toUpperCase()}
              </p>
              <p style="margin: 5px 0;"><strong>Category:</strong> ${item.category}</p>
              <p style="margin: 5px 0;"><strong>Contact:</strong> ${item.contact}</p>
              <p style="margin: 5px 0;"><strong>Description:</strong> ${item.description}</p>
              <p style="margin: 5px 0; font-size: 12px; color: #666;">
                ${new Date(item.timestamp).toLocaleString()}
              </p>
            </div>
          `
        });
        
        marker.addListener('click', () => {
          infoWindow.open(map, marker);
        });
      });
      
      // Add click listener for adding new items
      map.addListener('click', (event) => {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();
        onMapClick({ lat, lng });
      });
    }
  }, [items, onMapClick, center]);
  
  const handleMockMapClick = (e) => {
    // For demo purposes when Google Maps isn't loaded
    if (!window.google) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      // Convert click position to mock coordinates
      const lat = center.lat + (y - rect.height / 2) / 1000;
      const lng = center.lng + (x - rect.width / 2) / 1000;
      
      onMapClick({ lat, lng });
    }
  };
  
  return (
    <div 
      ref={mapRef}
      onClick={handleMockMapClick}
      style={{ 
        width: '100%', 
        height: '400px', 
        backgroundColor: '#e5e7eb',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        cursor: 'crosshair',
        border: '2px dashed #9ca3af'
      }}
    >
      {!window.google && (
        <div style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
          <p style={{ fontSize: '16px', fontWeight: 'bold' }}>Interactive Map</p>
          <p style={{ fontSize: '12px', margin: '10px 0' }}>
            Click anywhere to add a new lost/found item
          </p>
          <div style={{ marginTop: '20px' }}>
            {items.map(item => (
              <div 
                key={item.id}
                style={{
                  display: 'inline-block',
                  margin: '5px',
                  padding: '5px 10px',
                  borderRadius: '15px',
                  backgroundColor: item.type === 'lost' ? '#fee2e2' : '#dcfce7',
                  color: item.type === 'lost' ? '#dc2626' : '#16a34a',
                  fontSize: '12px',
                  border: '1px solid ' + (item.type === 'lost' ? '#fecaca' : '#bbf7d0')
                }}
              >
                📍 {item.type.toUpperCase()}: {item.name}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

function App() {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [userLocation, setUserLocation] = useState({ lat: 40.7128, lng: -74.0060 }); // Default to NYC
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [formData, setFormData] = useState({
    type: 'lost',
    name: '',
    contact: '',
    description: '',
    category: 'other'
  });

  // Fetch user's location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.log('Location access denied, using default location');
        }
      );
    }
  }, []);

  // Fetch items from API
  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/items');
      if (!response.ok) {
        throw new Error('Failed to fetch items');
      }
      const data = await response.json();
      setItems(data.items || []);
    } catch (err) {
      setError('Failed to load items. Make sure your Flask server is running.');
      console.error('Error fetching items:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMapClick = (location) => {
    setSelectedLocation(location);
    setShowForm(true);
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        alert('Please select a valid image file (PNG, JPG, JPEG, GIF, or WebP)');
        return;
      }
      
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image file must be smaller than 5MB');
        return;
      }
      
      setSelectedPhoto(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadPhoto = async () => {
    if (!selectedPhoto) return null;
    
    const formData = new FormData();
    formData.append('photo', selectedPhoto);
    
    try {
      setUploading(true);
      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to upload photo');
      }
      
      const data = await response.json();
      return data.filename;
      
    } catch (err) {
      console.error('Photo upload error:', err);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  const handleFormSubmit = async () => {
    if (!selectedLocation) {
      alert('Please select a location on the map');
      return;
    }

    // Basic validation
    if (!formData.name.trim()) {
      alert('Please enter an item name');
      return;
    }
    if (!formData.contact.trim()) {
      alert('Please enter contact information');
      return;
    }
    if (!formData.description.trim()) {
      alert('Please enter a description');
      return;
    }

    try {
      let photoFilename = null;
      
      // Upload photo if selected
      if (selectedPhoto) {
        photoFilename = await uploadPhoto();
      }

      const payload = {
        ...formData,
        latitude: selectedLocation.lat,
        longitude: selectedLocation.lng,
        photo_filename: photoFilename
      };

      const response = await fetch('http://localhost:5000/api/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create item');
      }

      // Success - refresh the items list
      await fetchItems();
      
      // Reset form
      setFormData({
        type: 'lost',
        name: '',
        contact: '',
        description: '',
        category: 'other'
      });
      setSelectedPhoto(null);
      setPhotoPreview(null);
      setShowForm(false);
      setSelectedLocation(null);
      
      alert('Item posted successfully!');
      
    } catch (err) {
      alert(`Error: ${err.message}`);
      console.error('Error creating item:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const closeForm = () => {
    setShowForm(false);
    setSelectedLocation(null);
    setSelectedPhoto(null);
    setPhotoPreview(null);
    setFormData({
      type: 'lost',
      name: '',
      contact: '',
      description: '',
      category: 'other'
    });
  };

  const removePhoto = () => {
    setSelectedPhoto(null);
    setPhotoPreview(null);
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <header style={{ 
        backgroundColor: '#1e293b', 
        color: 'white', 
        padding: '20px', 
        textAlign: 'center',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ margin: '0', fontSize: '2rem' }}>🔍 ReuniteU</h1>
        <p style={{ margin: '10px 0 0 0', fontSize: '1.2rem', opacity: '0.9' }}>Lost and Found Platform</p>
      </header>

      <main style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
        {error && (
          <div style={{ 
            backgroundColor: '#fee2e2', 
            color: '#dc2626', 
            padding: '15px', 
            borderRadius: '8px',
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <p style={{ margin: 0 }}>{error}</p>
            <button 
              onClick={fetchItems}
              style={{
                backgroundColor: '#dc2626',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Retry
            </button>
          </div>
        )}

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '20px',
          marginBottom: '30px'
        }}>
          <div style={{ 
            backgroundColor: 'white', 
            padding: '20px', 
            borderRadius: '8px', 
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ef4444' }}>
              {items.filter(item => item.type === 'lost').length}
            </div>
            <div style={{ color: '#666', marginTop: '5px' }}>Lost Items</div>
          </div>
          <div style={{ 
            backgroundColor: 'white', 
            padding: '20px', 
            borderRadius: '8px', 
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>
              {items.filter(item => item.type === 'found').length}
            </div>
            <div style={{ color: '#666', marginTop: '5px' }}>Found Items</div>
          </div>
          <div style={{ 
            backgroundColor: 'white', 
            padding: '20px', 
            borderRadius: '8px', 
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>
              {items.length}
            </div>
            <div style={{ color: '#666', marginTop: '5px' }}>Total Items</div>
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '30px' }}>
          <div style={{ marginBottom: '20px' }}>
            <h2 style={{ margin: '0 0 10px 0', color: '#1e293b' }}>Map View</h2>
            <p style={{ margin: 0, color: '#666' }}>Click on the map to add a new lost or found item</p>
          </div>
          
          {loading ? (
            <div style={{ 
              height: '400px', 
              backgroundColor: '#f1f5f9', 
              borderRadius: '8px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: '#666'
            }}>
              Loading items...
            </div>
          ) : (
            <MockMap 
              items={items}
              onMapClick={handleMapClick}
              center={userLocation}
            />
          )}
        </div>

        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2 style={{ margin: '0 0 20px 0', color: '#1e293b' }}>Recent Items</h2>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#666', padding: '40px' }}>
              <p>No items posted yet. Click on the map to add the first one!</p>
            </div>
          ) : (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
              gap: '20px' 
            }}>
              {items.map(item => (
                <div key={item.id} style={{ 
                  border: '1px solid #e5e7eb', 
                  borderRadius: '8px', 
                  overflow: 'hidden',
                  borderLeftWidth: '4px',
                  borderLeftColor: item.type === 'lost' ? '#ef4444' : '#10b981'
                }}>
                  {item.photo_url && (
                    <div style={{ position: 'relative' }}>
                      <img 
                        src={item.photo_url} 
                        alt={item.name}
                        style={{ 
                          width: '100%', 
                          height: '200px', 
                          objectFit: 'cover' 
                        }}
                      />
                      <div style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        backgroundColor: item.type === 'lost' ? '#ef4444' : '#10b981',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}>
                        {item.type.toUpperCase()}
                      </div>
                    </div>
                  )}
                  <div style={{ padding: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
                      <h3 style={{ margin: 0, color: '#1e293b' }}>{item.name}</h3>
                      {!item.photo_url && (
                        <span style={{ 
                          backgroundColor: item.type === 'lost' ? '#fee2e2' : '#dcfce7',
                          color: item.type === 'lost' ? '#dc2626' : '#16a34a',
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: 'bold'
                        }}>
                          {item.type.toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div style={{ color: '#666', fontSize: '14px', lineHeight: '1.5' }}>
                      <p style={{ margin: '5px 0' }}><strong>Category:</strong> {item.category}</p>
                      <p style={{ margin: '5px 0' }}><strong>Description:</strong> {item.description}</p>
                      <p style={{ margin: '5px 0' }}><strong>Contact:</strong> {item.contact}</p>
                      <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#9ca3af' }}>
                        {new Date(item.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {showForm && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={closeForm}>
          <div style={{ 
            backgroundColor: 'white', 
            padding: '30px', 
            borderRadius: '8px', 
            width: '90%', 
            maxWidth: '500px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: '#1e293b' }}>Add New Item</h2>
              <button 
                onClick={closeForm}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#666'
                }}
              >
                ×
              </button>
            </div>
            
            {selectedLocation && (
              <div style={{ 
                backgroundColor: '#f1f5f9', 
                padding: '10px', 
                borderRadius: '4px', 
                marginBottom: '20px',
                fontSize: '14px',
                color: '#666'
              }}>
                📍 Location: {selectedLocation.lat.toFixed(4)}, {selectedLocation.lng.toFixed(4)}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {/* Photo Upload Section */}
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Photo (Optional):
                </label>
                
                {photoPreview ? (
                  <div style={{ position: 'relative', marginBottom: '10px' }}>
                    <img 
                      src={photoPreview} 
                      alt="Preview" 
                      style={{ 
                        width: '100%', 
                        maxHeight: '200px', 
                        objectFit: 'cover', 
                        borderRadius: '4px',
                        border: '2px solid #e5e7eb'
                      }} 
                    />
                    <button
                      onClick={removePhoto}
                      style={{
                        position: 'absolute',
                        top: '5px',
                        right: '5px',
                        backgroundColor: 'rgba(239, 68, 68, 0.8)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '30px',
                        height: '30px',
                        cursor: 'pointer',
                        fontSize: '18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <div style={{
                    border: '2px dashed #d1d5db',
                    borderRadius: '4px',
                    padding: '20px',
                    textAlign: 'center',
                    backgroundColor: '#f9fafb',
                    cursor: 'pointer'
                  }}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      style={{ display: 'none' }}
                      id="photo-upload"
                    />
                    <label 
                      htmlFor="photo-upload" 
                      style={{ 
                        cursor: 'pointer', 
                        display: 'block',
                        color: '#374151'
                      }}
                    >
                      <div style={{ fontSize: '48px', marginBottom: '10px' }}>📸</div>
                      <div>Click to upload photo</div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '5px' }}>
                        PNG, JPG, GIF up to 5MB
                      </div>
                    </label>
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Type:
                </label>
                <select 
                  name="type" 
                  value={formData.type} 
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    fontSize: '14px'
                  }}
                >
                  <option value="lost">Lost</option>
                  <option value="found">Found</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Item Name:
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  maxLength={50}
                  placeholder="e.g., Blue iPhone, Black Wallet"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Category:
                </label>
                <select 
                  name="category" 
                  value={formData.category} 
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    fontSize: '14px'
                  }}
                >
                  <option value="keys">Keys</option>
                  <option value="wallet">Wallet</option>
                  <option value="phone">Phone</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Contact Info:
                </label>
                <input
                  type="text"
                  name="contact"
                  value={formData.contact}
                  onChange={handleInputChange}
                  placeholder="Email or phone number"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Description:
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  maxLength={200}
                  placeholder="Describe the item in detail..."
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    fontSize: '14px',
                    resize: 'vertical',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button 
                  onClick={closeForm}
                  style={{
                    flex: 1,
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    backgroundColor: 'white',
                    color: '#374151',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Cancel
                </button>
                <button 
                  onClick={handleFormSubmit}
                  disabled={uploading}
                  style={{
                    flex: 1,
                    padding: '12px',
                    border: 'none',
                    backgroundColor: uploading ? '#9ca3af' : '#3b82f6',
                    color: 'white',
                    borderRadius: '4px',
                    cursor: uploading ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }}
                >
                  {uploading ? 'Uploading...' : 'Post Item'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;