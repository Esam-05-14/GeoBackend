import { useState } from 'react';
import Map, { Marker, type ViewStateChangeEvent } from 'react-map-gl/mapbox';
import { Globe, Search, ChevronDown, Plus, Minus, Crosshair, Layers, X, Users, Landmark, Star, Scroll, Bookmark } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useQuery, useMutation } from '@tanstack/react-query';
import axios from '../axios'; // Your custom axios instance
import { Link } from 'react-router-dom';


// Define the shape of our map data
interface CityFact {
    id: number;
    name: string;
    country: string;
    latitude: number;
    longitude: number;
    population: string;
    photo: string;
    fact: string;
}

// Temporary dummy data until we connect to Laravel
const DUMMY_CITIES: CityFact[] = [
    {
        id: 1, name: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522, population: '2.1M residents',
        photo: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=700&auto=format&fit=crop&q=80',
        fact: "Originally founded by Celtic Parisii tribes around 250 BC, it became a Roman city under Julius Caesar. The Eiffel Tower stood as the world's tallest man-made structure for 41 years."
    },
    {
        id: 2, name: 'Rome', country: 'Italy', latitude: 41.9028, longitude: 12.4964, population: '2.8M residents',
        photo: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=700&auto=format&fit=crop&q=80',
        fact: "Modern Rome has 280 fountains and more than 900 churches. It is the only city in the world to contain in its interior a whole state; the Vatican."
    }
];

export default function MapExplorer() {
    const { user } = useAuth();
    const [selectedCity, setSelectedCity] = useState<CityFact | null>(null);

    const [selectedCollectionId, setSelectedCollectionId] = useState<string>('');

    // Fetch the user's collections from Laravel
    const { data: collections, isLoading: loadingCollections } = useQuery({
        queryKey: ['collections'],
        queryFn: async () => {
            const response = await axios.get('/api/collections');
            return response.data;
        }
    });

    // The mutation to save a new fact to Laravel
    const saveFactMutation = useMutation({
        mutationFn: async (factData: any) => {
            const response = await axios.post('/api/saved-facts', factData);
            return response.data;
        },
        onSuccess: () => {
            alert('Discovery saved successfully! 🌍');
            setSelectedCity(null); // Close the sidebar
        },
        onError: (error: any) => {
            alert('Failed to save: ' + (error.response?.data?.message || error.message));
        }
    });

    const handleSaveFact = () => {
        if (!selectedCity || !selectedCollectionId) return;

        saveFactMutation.mutate({
            collection_id: selectedCollectionId,
            city_name: selectedCity.name,
            latitude: selectedCity.latitude,
            longitude: selectedCity.longitude,
            fact_title: `Discovered: ${selectedCity.name}`,
            fact_snippet: selectedCity.fact,
            display_order: 0 // Default order, we can update this later
        });
    };
    
    // Mapbox starting viewport
    const [viewState, setViewState] = useState({
        longitude: 12.4964,
        latitude: 45.0,
        zoom: 3.5
    });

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

                {/* Search */}
                <div className="flex items-center gap-3 px-4 py-2 bg-[#0D1B2A]/90 backdrop-blur-md border border-[#C9A84C]/20 rounded-full">
                    <Search size={14} color="rgba(201,168,76,0.6)" />
                    <input 
                        type="text" 
                        placeholder="Search cities, landmarks…" 
                        className="bg-transparent text-[#F5EDD6] text-sm outline-none w-[220px] placeholder:text-[#F5EDD6]/40"
                    />
                    <kbd className="text-xs px-1.5 py-0.5 rounded bg-[#C9A84C]/10 text-[#C9A84C]/60 border border-[#C9A84C]/20">⌘K</kbd>
                </div>

                <div className="flex items-center gap-4">
                    <Link to='/collections' className="text-xs tracking-widest uppercase text-[#F5EDD6]/60 hover:text-[#F5EDD6] transition">My Collections</Link>
                    <div className="flex items-center gap-2 cursor-pointer">
                        <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.name || 'U'}&backgroundColor=1A2E45&textColor=C9A84C`} className="w-8 h-8 rounded-full border border-[#C9A84C]/30" alt="Avatar"/>
                        <ChevronDown size={14} color="rgba(201,168,76,0.5)" />
                    </div>
                </div>
            </nav>

            {/* MAP CONTAINER */}
            <div className="flex-1 relative">
                <Map
                    {...viewState}
                    onMove={(evt: ViewStateChangeEvent) => setViewState(evt.viewState)}
                    mapStyle="mapbox://styles/mapbox/dark-v11" // Standard dark theme map
                    mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
                    style={{ width: '100%', height: '100%' }}
                >
                    {/* Render Markers */}
                    {DUMMY_CITIES.map((city) => (
                        <Marker 
                            key={city.id} 
                            longitude={city.longitude} 
                            latitude={city.latitude} 
                            anchor="bottom"
                            onClick={(e) => {
                                e.originalEvent.stopPropagation();
                                setSelectedCity(city);
                            }}
                        >
                            <div className="cursor-pointer flex flex-col items-center hover:scale-110 transition-transform">
                                <div className="relative">
                                    {selectedCity?.id === city.id && <div className="pin-ripple"></div>}
                                    <div className="pin-head" style={{ 
                                        backgroundColor: selectedCity?.id === city.id ? '#E8C97A' : '#C9A84C',
                                        boxShadow: selectedCity?.id === city.id ? '0 0 0 4px rgba(201,168,76,0.35), 0 0 20px rgba(201,168,76,0.5)' : ''
                                    }}></div>
                                </div>
                                <div className={`mt-2 px-2 py-0.5 text-[0.6rem] tracking-widest whitespace-nowrap rounded-sm border ${selectedCity?.id === city.id ? 'bg-[#C9A84C] text-[#0D1B2A] border-[#C9A84C] font-bold' : 'bg-[#0D1B2A]/90 text-[#F5EDD6] border-[#C9A84C]/35'}`}>
                                    {city.name}
                                </div>
                            </div>
                        </Marker>
                    ))}
                </Map>

                {/* CONTROLS OVERLAY (Bottom Left) */}
                <div className="absolute left-5 bottom-10 z-20 flex flex-col gap-2">
                    <button className="w-9 h-9 rounded-lg bg-[#0D1B2A]/90 backdrop-blur-md border border-[#C9A84C]/15 flex justify-center items-center text-[#F5EDD6] hover:bg-[#1A2E45]/90 hover:border-[#C9A84C]/40 transition"><Plus size={16} /></button>
                    <button className="w-9 h-9 rounded-lg bg-[#0D1B2A]/90 backdrop-blur-md border border-[#C9A84C]/15 flex justify-center items-center text-[#F5EDD6] hover:bg-[#1A2E45]/90 hover:border-[#C9A84C]/40 transition"><Minus size={16} /></button>
                    <div className="h-[1px] w-9 bg-gradient-to-r from-transparent via-[#C9A84C]/30 to-transparent my-1"></div>
                    <button className="w-9 h-9 rounded-lg bg-[#0D1B2A]/90 backdrop-blur-md border border-[#C9A84C]/15 flex justify-center items-center text-[#F5EDD6] hover:bg-[#1A2E45]/90 hover:border-[#C9A84C]/40 transition"><Crosshair size={16} /></button>
                    <button className="w-9 h-9 rounded-lg bg-[#0D1B2A]/90 backdrop-blur-md border border-[#C9A84C]/15 flex justify-center items-center text-[#F5EDD6] hover:bg-[#1A2E45]/90 hover:border-[#C9A84C]/40 transition"><Layers size={16} /></button>
                </div>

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
                                <span className="bg-gradient-to-br from-[#C9A84C] to-[#E8C97A] text-[#0D1B2A] text-[0.6rem] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full">Europe</span>
                            </div>
                            
                            <button onClick={() => setSelectedCity(null)} className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[#0D1B2A]/70 flex items-center justify-center text-[#F5EDD6]/60 border border-[#C9A84C]/20 hover:text-white transition">
                                <X size={14} />
                            </button>
                        </div>

                        <div className="p-5 flex-1 flex flex-col">
                            {/* Meta pills */}
                            <div className="flex gap-2 mb-4 flex-wrap">
                                <span className="text-xs px-2.5 py-1 rounded-full bg-[#C9A84C]/10 text-[#C9A84C] border border-[#C9A84C]/20 flex items-center gap-1"><Users size={12}/> {selectedCity.population}</span>
                                <span className="text-xs px-2.5 py-1 rounded-full bg-[#C9A84C]/10 text-[#C9A84C] border border-[#C9A84C]/20 flex items-center gap-1"><Landmark size={12}/> Capital City</span>
                                <span className="text-xs px-2.5 py-1 rounded-full bg-[#C9A84C]/10 text-[#C9A84C] border border-[#C9A84C]/20 flex items-center gap-1"><Star size={12}/> Heritage</span>
                            </div>

                            <div className="h-[1px] bg-gradient-to-r from-transparent via-[#C9A84C]/30 to-transparent w-full mb-4"></div>

                            {/* Fact text */}
                            <div className="mb-4">
                                <div className="flex items-center gap-2 mb-2 text-[#C9A84C]">
                                    <Scroll size={14} />
                                    <span className="text-xs tracking-widest uppercase text-[#F5EDD6]/40">Historical Fact</span>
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