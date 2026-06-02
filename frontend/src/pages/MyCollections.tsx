import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Globe, Plus, MoreHorizontal, Map as MapIcon, FolderOpen } from 'lucide-react';
import axios from '../axios';

export default function MyCollections() {
    const { data: collections, isLoading } = useQuery({
        queryKey: ['collections'],
        queryFn: async () => {
            const res = await axios.get('/api/collections');
            return res.data;
        }
    });

    return (
        <div className="min-h-screen bg-[#0D1B2A] font-sans text-[#F5EDD6]">
            {/* Top Navigation */}
            <nav className="sticky top-0 z-50 flex items-center justify-between px-8 py-3.5 bg-[#0D1B2A]/95 border-b border-[#C9A84C]/15 backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full border border-[#C9A84C]/40 flex items-center justify-center">
                        <Globe size={14} color="#C9A84C" />
                    </div>
                    <span className="font-serif text-sm tracking-[0.2em] uppercase text-[#F5EDD6]">GeoDiscover</span>
                </div>
                <div className="flex items-center gap-1">
                    <Link to="/map" className="text-[0.78rem] tracking-wider text-[#F5EDD6]/55 px-3 py-1.5 hover:text-[#F5EDD6] transition flex items-center gap-2"><MapIcon size={14}/>Map</Link>
                    <Link to="/collections" className="text-[0.78rem] tracking-wider text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20 rounded-md px-3 py-1.5 flex items-center gap-2"><FolderOpen size={14}/>My Collections</Link>
                </div>
                <div className="w-8 h-8 rounded-full border border-[#C9A84C]/30 overflow-hidden">
                    <img src="https://api.dicebear.com/7.x/initials/svg?seed=U&backgroundColor=1A2E45&textColor=C9A84C" alt="User" />
                </div>
            </nav>

            <div className="max-w-6xl mx-auto px-8 py-10">
                <div className="flex items-start justify-between mb-10">
                    <div>
                        <div className="text-xs tracking-widest uppercase text-[#C9A84C]/60 mb-2 flex items-center gap-2"><FolderOpen size={14}/>Personal Library</div>
                        <h1 className="font-serif text-4xl mb-2">My Collections</h1>
                        <p className="text-sm text-[#F5EDD6]/45">Organize your world discoveries into curated scrapbooks.</p>
                    </div>
                    <button className="bg-gradient-to-br from-[#C9A84C] to-[#E8C97A] text-[#0D1B2A] font-bold text-[0.78rem] tracking-wider uppercase rounded-lg px-5 py-2.5 flex items-center gap-2 hover:-translate-y-[1px] transition">
                        <Plus size={14}/> New Collection
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5">
                    {isLoading ? (
                        <div className="text-[#C9A84C]">Loading collections...</div>
                    ) : (
                        collections?.map((col: any) => (
                            <Link to={`/collections/${col.id}`} key={col.id} className="block group">
                                <div className="bg-gradient-to-br from-[#1A2E45]/70 to-[#142438]/90 border border-[#C9A84C]/15 rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A84C]/30 hover:shadow-[0_20px_50px_rgba(0,0,0,0.35)] relative">
                                    <div className="h-[130px] bg-[#1A2E45] relative flex items-center justify-center">
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#142438]/95 to-transparent z-10"></div>
                                        <Globe size={40} className="text-[#C9A84C]/20" />
                                    </div>
                                    <div className="p-4 relative z-20">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-serif text-base text-[#F5EDD6]">{col.title}</h3>
                                            <MoreHorizontal size={14} className="text-[#F5EDD6]/50" />
                                        </div>
                                        <p className="text-xs text-[#F5EDD6]/45 mb-4 line-clamp-2">{col.description || 'No description provided.'}</p>
                                    </div>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}