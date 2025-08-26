# Requirements Document

## Introduction

ReuniteU is a simple geo-tagged lost and found platform for a 4-hour MVP build. Users can post "I Lost" or "I Found" items with photos, descriptions, and locations. The system displays items on an interactive map and provides basic contact information for item recovery. No user authentication required - users simply enter their name and contact info when posting.

## Requirements

### Requirement 1: Simple Item Posting

**User Story:** As a user who has lost or found an item, I want to quickly post it with basic details, so that others can see it and contact me.

#### Acceptance Criteria

1. WHEN a user creates a post THEN the system SHALL require selection of post type ("I Lost" or "I Found")
2. WHEN a user creates a post THEN the system SHALL require their name (text input)
3. WHEN a user creates a post THEN the system SHALL require contact info (phone or email)
4. WHEN a user creates a post THEN the system SHALL require a photo upload (basic file input)
5. WHEN a user creates a post THEN the system SHALL require a description (text area, max 200 chars)
6. WHEN a user creates a post THEN the system SHALL require category selection (keys, wallet, phone, other)
7. WHEN a user creates a post THEN the system SHALL capture location via browser geolocation or manual pin drop
8. WHEN a user submits a post THEN the system SHALL save it and show success message

### Requirement 2: Basic Map Display

**User Story:** As a user, I want to see all lost and found items on a simple map, so that I can quickly spot items near me.

#### Acceptance Criteria

1. WHEN a user loads the app THEN the system SHALL display a map with all active posts as pins
2. WHEN a user clicks a pin THEN the system SHALL show a popup with item photo, description, and poster's contact info
3. WHEN displaying pins THEN the system SHALL use red pins for "Lost" items and green pins for "Found" items
4. WHEN the map loads THEN the system SHALL center on user's current location if available
5. IF geolocation fails THEN the system SHALL center on a default location (city center)

### Requirement 3: Simple Item List

**User Story:** As a user, I want to see a list of all items in addition to the map view, so that I can browse items systematically.

#### Acceptance Criteria

1. WHEN a user accesses the list view THEN the system SHALL display all posts in chronological order (newest first)
2. WHEN displaying each item THEN the system SHALL show photo, type (Lost/Found), category, description, and contact info
3. WHEN a user clicks on an item THEN the system SHALL highlight its location on the map
4. WHEN displaying the list THEN the system SHALL show timestamp of when each item was posted

### Requirement 4: Basic Data Storage

**User Story:** As the system, I need to store and retrieve item posts reliably, so that users can access current information.

#### Acceptance Criteria

1. WHEN a post is submitted THEN the system SHALL store it in the database with all required fields
2. WHEN the app loads THEN the system SHALL retrieve all active posts from the database
3. WHEN storing location data THEN the system SHALL save latitude and longitude coordinates
4. WHEN storing photos THEN the system SHALL handle file uploads and store file paths/URLs