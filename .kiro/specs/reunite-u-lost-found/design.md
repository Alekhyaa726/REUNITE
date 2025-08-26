# Design Document

## Overview

ReuniteU MVP is a simple lost and found web application built for rapid deployment. The system consists of a React frontend with Google Maps integration, a Flask REST API backend, and a SQLite database for data persistence. Users can post lost or found items with photos and location data, view all items on an interactive map, and contact posters directly.

## Architecture

### System Architecture
```
┌─────────────────┐    HTTP/REST    ┌─────────────────┐    SQL     ┌─────────────────┐
│   React Client  │ ◄──────────────► │  Flask API      │ ◄─────────► │  SQLite DB      │
│                 │                  │                 │             │                 │
│ - Map Component │                  │ - /api/items    │             │ - items table   │
│ - Post Form     │                  │ - /api/upload   │             │ - photos        │
│ - Item List     │                  │ - Static Files  │             │                 │
└─────────────────┘                  └─────────────────┘             └─────────────────┘
        │
        │ Google Maps API
        ▼
┌─────────────────┐
│  Google Maps    │
│  JavaScript API │
└─────────────────┘
```

### Technology Stack
- **Frontend**: React 18, Google Maps JavaScript API, Axios for HTTP requests
- **Backend**: Flask, Flask-CORS, SQLite3, Werkzeug for file uploads
- **Database**: SQLite with simple schema
- **Deployment**: Local development server (Flask dev server + React dev server)

## Components and Interfaces

### Frontend Components

#### 1. App Component
- Main application container
- Manages global state for items
- Handles routing between map and list views
- Fetches initial data on mount

#### 2. MapView Component
- Integrates Google Maps JavaScript API
- Displays markers for all items (red for lost, green for found)
- Shows info windows with item details on marker click
- Handles map initialization and user location detection

#### 3. PostForm Component
- Form for creating new lost/found posts
- Handles photo upload with preview
- Captures user location or allows manual pin placement
- Validates required fields before submission

#### 4. ItemList Component
- Displays all items in a scrollable list
- Shows item cards with photo, description, and contact info
- Allows filtering by type (Lost/Found) and category
- Syncs with map view for item selection

#### 5. ItemCard Component
- Reusable component for displaying individual items
- Shows photo thumbnail, description, contact info
- Handles click events to highlight on map

### Backend API Endpoints

#### POST /api/items
Creates a new lost or found item
```json
Request:
{
  "type": "lost|found",
  "name": "John Doe",
  "contact": "john@email.com",
  "description": "Black leather wallet",
  "category": "wallet",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "photo_filename": "upload_123.jpg"
}

Response:
{
  "id": 1,
  "message": "Item posted successfully",
  "timestamp": "2025-01-15T10:30:00Z"
}
```

#### GET /api/items
Retrieves all active items
```json
Response:
{
  "items": [
    {
      "id": 1,
      "type": "lost",
      "name": "John Doe",
      "contact": "john@email.com",
      "description": "Black leather wallet",
      "category": "wallet",
      "latitude": 40.7128,
      "longitude": -74.0060,
      "photo_url": "/uploads/upload_123.jpg",
      "timestamp": "2025-01-15T10:30:00Z"
    }
  ]
}
```

#### POST /api/upload
Handles photo file uploads
```json
Response:
{
  "filename": "upload_123.jpg",
  "url": "/uploads/upload_123.jpg"
}
```

#### GET /uploads/<filename>
Serves uploaded photo files

## Data Models

### SQLite Database Schema

#### items table
```sql
CREATE TABLE items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL CHECK (type IN ('lost', 'found')),
    name TEXT NOT NULL,
    contact TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    photo_filename TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Data Validation Rules
- **type**: Must be 'lost' or 'found'
- **name**: Required, 1-50 characters
- **contact**: Required, basic email or phone format validation
- **description**: Required, 1-200 characters
- **category**: Must be one of: 'keys', 'wallet', 'phone', 'other'
- **latitude/longitude**: Valid coordinate ranges
- **photo**: Optional, max 5MB, jpg/png/gif formats

## Error Handling

### Frontend Error Handling
- **Network Errors**: Show toast notifications for API failures
- **Validation Errors**: Display inline form validation messages
- **Geolocation Errors**: Fallback to manual location selection
- **Photo Upload Errors**: Show file size/format error messages

### Backend Error Handling
- **400 Bad Request**: Invalid input data, missing required fields
- **413 Payload Too Large**: Photo file exceeds size limit
- **415 Unsupported Media Type**: Invalid photo file format
- **500 Internal Server Error**: Database or file system errors

### Error Response Format
```json
{
  "error": "Validation failed",
  "details": {
    "description": "Description is required",
    "contact": "Invalid email format"
  }
}
```

## Testing Strategy

### Manual Testing Checklist
1. **Post Creation**: Test all form fields and validation
2. **Photo Upload**: Test various file sizes and formats
3. **Map Display**: Verify markers appear correctly
4. **Geolocation**: Test with and without location permissions
5. **Cross-browser**: Test in Chrome, Firefox, Safari
6. **Mobile**: Test responsive design on mobile devices

### API Testing
- Use Postman or curl to test all endpoints
- Verify proper error responses for invalid data
- Test file upload functionality
- Confirm database persistence

## Implementation Notes

### Google Maps Integration
- Use Google Maps JavaScript API with your Pro subscription
- Initialize map with user's current location as center
- Use custom marker icons for lost (red) vs found (green) items
- Implement info windows for item details on marker click

### File Upload Strategy
- Store uploaded photos in `/uploads` directory
- Generate unique filenames to prevent conflicts
- Serve photos as static files through Flask
- Implement basic file type and size validation

### Database Setup
- Use SQLite for simplicity and zero configuration
- Create database file in project root
- Initialize schema on first run
- No migrations needed for MVP

### Development Workflow
1. Set up Flask backend with CORS enabled
2. Create React app with Google Maps integration
3. Implement post creation form first
4. Add map display with markers
5. Implement item list view
6. Test end-to-end functionality

### Performance Considerations
- Limit initial map load to reasonable zoom level
- Consider pagination if item count grows large
- Optimize photo file sizes on upload
- Use efficient SQL queries with proper indexing

### Security Considerations
- Validate all user inputs on backend
- Sanitize file uploads (type, size, content)
- Use HTTPS in production
- Consider rate limiting for post creation
- Basic XSS protection for user-generated content