import React, { useState, useEffect, useCallback, memo } from 'react';
import { GoogleMap, useJsApiLoader, Marker, DirectionsRenderer } from '@react-google-maps/api';
import { FaCar, FaUtensils, FaBed, FaSearch } from 'react-icons/fa';
import './Maps.css';

const containerStyle = {
  width: '100%',
  height: '500px',
  borderRadius: '12px'
};

const defaultCenter = { lat: 27.5330, lng: 88.5122 };
const libraries = ['places'];

const RecommendationCard = memo(({ place, onGetDirections }) => (
  <div className="rec-card">
    <h4>{place.name}</h4>
    <p>Rating: {place.rating ? `${place.rating} ★` : 'N/A'}</p>
    <button onClick={() => onGetDirections(place.geometry.location)}>Get Directions</button>
  </div>
));

const Maps = () => {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: "AIzaSyDjbn2mfzxrLXfcPwn-lVUZ1wYTLds3OFM",
    libraries,
  });

  const [map, setMap] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [destination, setDestination] = useState(null);
  const [directions, setDirections] = useState(null);
  const [nearbyPlaces, setNearbyPlaces] = useState({ transport: [], restaurants: [], accommodation: [] });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const pos = { lat: position.coords.latitude, lng: position.coords.longitude };
          setUserLocation(pos);
        },
        () => alert("Geolocation failed. Please enable location services.")
      );
    }
  }, []);

  const onLoad = useCallback(mapInstance => setMap(mapInstance), []);
  const onUnmount = useCallback(mapInstance => setMap(null), []);

  const calculateRoute = useCallback((dest) => {
    if (!userLocation || !dest) return;
    
    const directionsService = new window.google.maps.DirectionsService();
    directionsService.route(
      {
        origin: userLocation,
        destination: dest,
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK) {
          setDirections(result);
          setDestination({ location: dest, name: result.routes[0].legs[0].end_address });
        } else {
          console.error(`Error fetching directions: ${status}`);
        }
      }
    );
  }, [userLocation]);

  const findNearby = useCallback((location) => {
    if (!map) return;
    const placesService = new window.google.maps.places.PlacesService(map);
    const request = { location, radius: '5000' };

    placesService.nearbySearch({ ...request, type: 'restaurant' }, (results, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK) {
        setNearbyPlaces(prev => ({ ...prev, restaurants: results.slice(0, 3) }));
      }
    });
    placesService.nearbySearch({ ...request, type: 'lodging' }, (results, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK) {
        setNearbyPlaces(prev => ({ ...prev, accommodation: results.slice(0, 3) }));
      }
    });
    placesService.nearbySearch({ ...request, type: 'taxi_stand' }, (results, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK) {
        setNearbyPlaces(prev => ({ ...prev, transport: results.slice(0, 3) }));
      }
    });
  }, [map]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm || !map) return;

    const placesService = new window.google.maps.places.PlacesService(map);
    const request = {
      query: `${searchTerm}, Sikkim`,
      fields: ['name', 'geometry'],
    };

    placesService.findPlaceFromQuery(request, (results, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
        const place = results[0];
        const destLocation = place.geometry.location;
        map.panTo(destLocation);
        map.setZoom(14);
        calculateRoute(destLocation);
        findNearby(destLocation);
      } else {
        alert("Monastery not found. Please try a different name.");
      }
    });
  };

  if (loadError) return <div>Error loading maps. Please check your API key and billing setup.</div>;
  if (!isLoaded) return <div>Loading Maps...</div>;

  return (
    <div className="maps-page">
      <div className="page-header">
        <h2>Interactive Map & Planner</h2>
      </div>
      <form onSubmit={handleSearch} className="map-search-bar">
        <FaSearch className="search-icon" />
        <input 
          type="text" 
          placeholder="Search for a monastery..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      <div className="map-wrapper">
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={destination?.location || userLocation || defaultCenter}
          zoom={destination ? 14 : 10}
          onLoad={onLoad}
          onUnmount={onUnmount}
          options={{ mapTypeControl: false, streetViewControl: false, fullscreenControl: false }}
        >
          {userLocation && <Marker position={userLocation} title="Your Location" />}
          {destination && <Marker position={destination.location} title={destination.name} />}
          {directions && <DirectionsRenderer directions={directions} />}
        </GoogleMap>
      </div>

      {nearbyPlaces.restaurants.length > 0 && (
        <div className="recommendations-container">
          <div className="rec-category">
            <h3><FaCar /> Transport</h3>
            {nearbyPlaces.transport.map(place => (
              <RecommendationCard key={place.place_id} place={place} onGetDirections={calculateRoute} />
            ))}
          </div>
          <div className="rec-category">
            <h3><FaUtensils /> Restaurants</h3>
            {nearbyPlaces.restaurants.map(place => (
              <RecommendationCard key={place.place_id} place={place} onGetDirections={calculateRoute} />
            ))}
          </div>
          <div className="rec-category">
            <h3><FaBed /> Accommodation</h3>
            {nearbyPlaces.accommodation.map(place => (
              <RecommendationCard key={place.place_id} place={place} onGetDirections={calculateRoute} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Maps;