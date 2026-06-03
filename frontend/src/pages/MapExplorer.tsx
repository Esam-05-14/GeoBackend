import { useState, useRef, useEffect } from 'react';
import Map, { Marker, type MapRef } from 'react-map-gl/mapbox';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Globe, Search, ChevronDown, Plus, Minus, Crosshair, Layers, X, Users, Landmark, Star, Scroll, Bookmark, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import axios from '../axios';
import 'mapbox-gl/dist/mapbox-gl.css';

interface CityFact {
    id?: number;
    name: string;
    country: string;
    latitude: number;
    longitude: number;
    population?: string;
    photo: string;
    fact: string;
}

export default function MapExplorer() {
    const { user } = useAuth();
    const mapRef = useRef<MapRef>(null);
    
    // UI State
    const [selectedCity, setSelectedCity] = useState<CityFact | null>(null);
    const [selectedCollectionId, setSelectedCollectionId] = useState<string>('');
    
    // Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    const searchContainerRef = useRef<HTMLDivElement>(null);

    // 2. Add the Click Outside listener
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            // If the click happened, and it was outside our search container...
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
                setSearchResults([]); // Hide the dropdown!
            }
        };

        // Attach the listener when the component loads
        document.addEventListener('mousedown', handleClickOutside);
        
        // Clean it up when the component unmounts
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Fetch user's collections
    const { data: collections, isLoading: loadingCollections } = useQuery({
        queryKey: ['collections'],
        queryFn: async () => {
            const response = await axios.get('/api/collections');
            return response.data;
        }
    });

    // Save fact mutation
    const saveFactMutation = useMutation({
        mutationFn: async (factData: any) => {
            const response = await axios.post('/api/saved-facts', factData);
            return response.data;
        },
        onSuccess: () => {
            alert('Discovery saved successfully! 🌍');
            setSelectedCity(null);
            setSearchQuery('');
        },
        onError: (error: any) => {
            alert('Failed to save: ' + (error.response?.data?.message || error.message));
        }
    });

    // --- 1. HANDLE SEARCH TYPING ---
    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.length > 2) {
                setIsSearching(true);
                try {
                    // Call Mapbox Geocoding API
                    const res = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchQuery)}.json?access_token=${import.meta.env.VITE_MAPBOX_TOKEN}&types=place,region`);
                    const data = await res.json();
                    setSearchResults(data.features);
                } catch (error) {
                    console.error("Search failed:", error);
                } finally {
                    setIsSearching(false);
                }
            } else {
                setSearchResults([]);
            }
        }, 500); // Wait 500ms after typing stops before searching

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    // --- 2. HANDLE SEARCH RESULT CLICK ---
    const handleSelectLocation = async (feature: any) => {
        setSearchResults([]); // Hide dropdown
        setSearchQuery(feature.text); // Fill input
        
        const [lng, lat] = feature.center;
        const placeName = feature.place_name.split(', ');
        const cityName = placeName[0];
        const countryName = placeName[placeName.length - 1];

        // Fly the map to the location!
        mapRef.current?.flyTo({
            center: [lng, lat],
            zoom: 11,
            duration: 2500, // 2.5 seconds smooth flight
            essential: true
        });

        // Fetch real Wikipedia Data
        try {
            const wikiRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cityName)}`);
            const wikiData = await wikiRes.json();

            setSelectedCity({
                name: cityName,
                country: countryName,
                latitude: lat,
                longitude: lng,
                population: 'Real data fetchable via API',
                photo: wikiData.thumbnail?.source || 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=700&auto=format&fit=crop&q=80', // Fallback image
                fact: wikiData.extract || `${cityName} is a beautiful location located in ${countryName}.`,
            });
        } catch (err) {
            // Fallback if Wikipedia fails
            setSelectedCity({
                name: cityName,
                country: countryName,
                latitude: lat,
                longitude: lng,
                photo: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=700&auto=format&fit=crop&q=80',
                fact: `Discovered location: ${cityName}, ${countryName}.`,
            });
        }
    };

    const handleSaveFact = () => {
        if (!selectedCity || !selectedCollectionId) return;
        saveFactMutation.mutate({
            collection_id: selectedCollectionId,
            city_name: selectedCity.name,
            latitude: selectedCity.latitude,
            longitude: selectedCity.longitude,
            fact_title: `Discovered: ${selectedCity.name}`,
            fact_snippet: selectedCity.fact,
            display_order: 0
        });
    };

    return (
        <div className="h-screen w-full overflow-hidden bg-[#0D1B2A] flex flex-col font-sans">
            
            {/* TOP BAR */}
            <nav className="relative z-50 flex items-center justify-between px-6 py-3 bg-[#0D1B2A]/90 backdrop-blur-md border-b border-[#C9A84C]/15">
                <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full border border-[#C9A84C]/40 flex items-center justify-center">
                        <Globe size={14} color="#C9A84C" />
                    </div>
                    <span className="font-serif text-sm tracking-[0.2em] uppercase text-[#F5EDD6]">GeoDiscover</span>
                </div>

                {/* SEARCH BAR WITH DROPDOWN */}
                <div className="relative" ref={searchContainerRef}>
                    <div className="flex items-center gap-3 px-4 py-2 bg-[#0D1B2A]/90 backdrop-blur-md border border-[#C9A84C]/20 rounded-full focus-within:border-[#C9A84C]/60 transition-colors">
                        {isSearching ? <Loader2 size={14} className="animate-spin text-[#C9A84C]" /> : <Search size={14} color="rgba(201,168,76,0.6)" />}
                        <input 
                            type="text" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search anywhere in the world..." 
                            className="bg-transparent text-[#F5EDD6] text-sm outline-none w-[260px] placeholder:text-[#F5EDD6]/40"
                        />
                        {searchQuery && (
                            <button onClick={() => { setSearchQuery(''); setSearchResults([]); }} className="text-[#C9A84C]/50 hover:text-[#C9A84C]">
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    {/* Autocomplete Dropdown */}
                    {searchResults.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-[#1A2E45]/95 backdrop-blur-xl border border-[#C9A84C]/30 rounded-xl overflow-hidden shadow-2xl z-50">
                            {searchResults.map((result) => (
                                <button 
                                    key={result.id}
                                    onClick={() => handleSelectLocation(result)}
                                    className="w-full text-left px-4 py-3 hover:bg-[#C9A84C]/10 border-b border-[#C9A84C]/10 last:border-0 transition-colors flex flex-col"
                                >
                                    <span className="text-[#F5EDD6] text-sm font-medium">{result.text}</span>
                                    <span className="text-[#F5EDD6]/50 text-xs">{result.place_name}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    <button className="text-xs tracking-widest uppercase text-[#F5EDD6]/60 hover:text-[#F5EDD6] transition">My Collections</button>
                    <div className="flex items-center gap-2 cursor-pointer">
                        <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.name || 'U'}&backgroundColor=1A2E45&textColor=C9A84C`} className="w-8 h-8 rounded-full border border-[#C9A84C]/30" alt="Avatar"/>
                        <ChevronDown size={14} color="rgba(201,168,76,0.5)" />
                    </div>
                </div>
            </nav>

            {/* MAP CONTAINER */}
            <div className="flex-1 relative">
                <Map
                    ref={mapRef}
                    initialViewState={{ longitude: 12.4964, latitude: 45.0, zoom: 3.5 }}
                    mapStyle="mapbox://styles/mapbox/dark-v11"
                    mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
                    style={{ width: '100%', height: '100%' }}
                >
                    {/* Render a marker dynamically if a city is searched and selected */}
                    {selectedCity && (
                        <Marker longitude={selectedCity.longitude} latitude={selectedCity.latitude} anchor="bottom">
                            <div className="flex flex-col items-center">
                                <div className="relative">
                                    <div className="pin-ripple"></div>
                                    <div className="pin-head" style={{ backgroundColor: '#E8C97A', boxShadow: '0 0 0 4px rgba(201,168,76,0.35), 0 0 20px rgba(201,168,76,0.5)' }}></div>
                                </div>
                                <div className="mt-2 px-2 py-0.5 text-[0.6rem] tracking-widest whitespace-nowrap rounded-sm border bg-[#C9A84C] text-[#0D1B2A] border-[#C9A84C] font-bold">
                                    {selectedCity.name}
                                </div>
                            </div>
                        </Marker>
                    )}
                </Map>

                {/* DISCOVERY SIDEBAR */}
                {selectedCity && (
                    <div className="absolute right-6 top-6 bottom-6 w-[340px] z-30 bg-[#0D1B2A]/95 backdrop-blur-xl border border-[#C9A84C]/20 rounded-2xl overflow-y-auto no-scrollbar shadow-[0_32px_80px_rgba(0,0,0,0.5)] flex flex-col">
                        <div className="relative">
                            <img src={selectedCity.photo} className="w-full h-[180px] object-cover" alt={selectedCity.name} />
                            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0D1B2A]/95 to-transparent"></div>
                            
                            <div className="absolute bottom-3 left-4 right-4 z-10 flex items-end justify-between">
                                <div>
                                    <div className="text-[0.6rem] tracking-[0.15em] text-[#C9A84C]/50 uppercase mb-1">{selectedCity.latitude.toFixed(4)}° N, {selectedCity.longitude.toFixed(4)}° E</div>
                                    <h2 className="font-serif text-2xl leading-none text-[#F5EDD6]">{selectedCity.name}<span className="text-base font-sans font-normal">, {selectedCity.country}</span></h2>
                                </div>
                            </div>
                            
                            <button onClick={() => setSelectedCity(null)} className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[#0D1B2A]/70 flex items-center justify-center text-[#F5EDD6]/60 border border-[#C9A84C]/20 hover:text-white transition">
                                <X size={14} />
                            </button>
                        </div>

                        <div className="p-5 flex-1 flex flex-col">
                            <div className="flex gap-2 mb-4 flex-wrap">
                                <span className="text-xs px-2.5 py-1 rounded-full bg-[#C9A84C]/10 text-[#C9A84C] border border-[#C9A84C]/20 flex items-center gap-1"><Landmark size={12}/> Discovered Location</span>
                            </div>

                            <div className="h-[1px] bg-gradient-to-r from-transparent via-[#C9A84C]/30 to-transparent w-full mb-4"></div>

                            <div className="mb-4">
                                <div className="flex items-center gap-2 mb-2 text-[#C9A84C]">
                                    <Scroll size={14} />
                                    <span className="text-xs tracking-widest uppercase text-[#F5EDD6]/40">Wikipedia Fact</span>
                                </div>
                                <p className="text-[#F5EDD6]/75 text-[0.82rem] leading-[1.7]">{selectedCity.fact}</p>
                            </div>

                            <div className="h-[1px] bg-gradient-to-r from-transparent via-[#C9A84C]/30 to-transparent w-full mb-4"></div>

                            {/* Save to Collection */}
                            <div className="mb-4 mt-auto">
                                <label className="block text-xs tracking-widest uppercase mb-2 text-[#F5EDD6]/40">Save to Collection</label>
                                <div className="relative mb-3">
                                    <select 
                                        value={selectedCollectionId}
                                        onChange={(e) => setSelectedCollectionId(e.target.value)}
                                        className="w-full appearance-none cursor-pointer pr-8 bg-[#1A2E45]/80 border border-[#C9A84C]/25 text-[#F5EDD6] text-sm rounded-lg px-3 py-2 outline-none focus:border-[#C9A84C]"
                                    >
                                        <option value="">— Choose a collection —</option>
                                        {loadingCollections ? (
                                            <option disabled>Loading...</option>
                                        ) : (
                                            collections?.map((col: any) => (
                                                <option key={col.id} value={col.id}>
                                                    📁 {col.title}
                                                </option>
                                            ))
                                        )}
                                    </select>
                                    <ChevronDown size={14} color="rgba(201,168,76,0.5)" className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                                <button 
                                    onClick={handleSaveFact}
                                    disabled={!selectedCollectionId || saveFactMutation.isPending}
                                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-br from-[#C9A84C] to-[#E8C97A] text-[#0D1B2A] font-bold text-xs tracking-widest uppercase rounded-lg px-4 py-2.5 hover:-translate-y-[1px] hover:shadow-[0_6px_20px_rgba(201,168,76,0.35)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Bookmark size={14} />
                                    {saveFactMutation.isPending ? 'Saving...' : 'Save Discovery'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}