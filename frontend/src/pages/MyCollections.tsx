import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Globe, Plus, MoreHorizontal, Map as MapIcon, FolderOpen, X, Loader2, ChevronDown } from 'lucide-react';
import axios from '../axios';
import { useAuth } from '../contexts/AuthContext';

export default function MyCollections() {
    const {user , logout} = useAuth();
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };
    const queryClient = useQueryClient();
    
    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    // Fetch Collections
    const { data: collections, isLoading } = useQuery({
        queryKey: ['collections'],
        queryFn: async () => {
            const res = await axios.get('/api/collections');
            return res.data;
        }
    });

    // Create Collection Mutation
    const createMutation = useMutation({
        mutationFn: async (newCollection: { title: string; description: string }) => {
            const res = await axios.post('/api/collections', newCollection);
            return res.data;
        },
        onSuccess: () => {
            // 1. Tell React Query to refresh the grid immediately
            queryClient.invalidateQueries({ queryKey: ['collections'] });
            // 2. Clear the form and close the modal
            setTitle('');
            setDescription('');
            setIsModalOpen(false);
        }
    });

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;
        createMutation.mutate({ title, description });
    };

    return (
        <div className="min-h-screen bg-[#0D1B2A] font-sans text-[#F5EDD6] relative">
            {/* Top Navigation */}
            <nav className="sticky top-0 z-40 flex items-center justify-between px-8 py-3.5 bg-[#0D1B2A]/95 border-b border-[#C9A84C]/15 backdrop-blur-md">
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
                <div className="flex items-center gap-4 relative">
                    
                    {/* User Profile Clickable Area */}
                    <div 
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                    >
                        <img 
                            src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name || 'U'}&backgroundColor=1A2E45&textColor=C9A84C`} 
                            className="w-8 h-8 rounded-full border border-[#C9A84C]/30 object-cover" 
                            alt={user?.name || 'Explorer'}
                        />
                        <ChevronDown size={14} className={`text-[#C9A84C]/50 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                    </div>

                    {/* Dropdown Menu */}
                    {isProfileOpen && (
                        <div className="absolute top-full right-0 mt-3 w-48 bg-[#1A2E45]/95 backdrop-blur-xl border border-[#C9A84C]/30 rounded-xl overflow-hidden shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-200">
                            <div className="px-4 py-3 border-b border-[#C9A84C]/10 bg-[#0D1B2A]/50">
                                <p className="text-sm font-medium text-[#F5EDD6] truncate">{user?.name}</p>
                                <p className="text-xs text-[#F5EDD6]/50 truncate">{user?.email}</p>
                            </div>
                            <div className="p-1">
                                <button 
                                    onClick={handleLogout}
                                    className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition-colors flex items-center gap-2"
                                >
                                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                                        <polyline points="16 17 21 12 16 7"></polyline>
                                        <line x1="21" y1="12" x2="9" y2="12"></line>
                                    </svg>
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </nav>

            {/* Main Content Area */}
            <div className="max-w-6xl mx-auto px-8 py-10">
                <div className="flex items-start justify-between mb-10">
                    <div>
                        <div className="text-xs tracking-widest uppercase text-[#C9A84C]/60 mb-2 flex items-center gap-2"><FolderOpen size={14}/>Personal Library</div>
                        <h1 className="font-serif text-4xl mb-2">My Collections</h1>
                        <p className="text-sm text-[#F5EDD6]/45">Organize your world discoveries into curated scrapbooks.</p>
                    </div>
                    {/* Trigger Modal Button */}
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="bg-gradient-to-br from-[#C9A84C] to-[#E8C97A] text-[#0D1B2A] font-bold text-[0.78rem] tracking-wider uppercase rounded-lg px-5 py-2.5 flex items-center gap-2 hover:-translate-y-[1px] hover:shadow-[0_8px_24px_rgba(201,168,76,0.3)] transition-all"
                    >
                        <Plus size={14}/> New Collection
                    </button>
                </div>

                {/* Collections Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5">
                    {isLoading ? (
                        <div className="text-[#C9A84C] col-span-full flex items-center gap-2"><Loader2 className="animate-spin" size={16}/> Loading library...</div>
                    ) : (
                        collections?.map((col: any) => (
                            <Link to={`/collections/${col.id}`} key={col.id} className="block group">
                                <div className="bg-gradient-to-br from-[#1A2E45]/70 to-[#142438]/90 border border-[#C9A84C]/15 rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A84C]/30 hover:shadow-[0_20px_50px_rgba(0,0,0,0.35)] relative h-full flex flex-col">
                                    <div className="h-[130px] bg-[#1A2E45] relative flex items-center justify-center flex-shrink-0">
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#142438]/95 to-transparent z-10"></div>
                                        <Globe size={40} className="text-[#C9A84C]/20" />
                                    </div>
                                    <div className="p-4 relative z-20 flex-1 flex flex-col">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-serif text-base text-[#F5EDD6]">{col.title}</h3>
                                            <MoreHorizontal size={14} className="text-[#F5EDD6]/50" />
                                        </div>
                                        <p className="text-xs text-[#F5EDD6]/45 line-clamp-2">{col.description || 'No description provided.'}</p>
                                    </div>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </div>

            {/* CREATE COLLECTION MODAL OVERLAY */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D1B2A]/80 backdrop-blur-sm">
                    {/* Modal Box */}
                    <div className="bg-gradient-to-br from-[#1A2E45]/95 to-[#142438]/95 border border-[#C9A84C]/30 rounded-2xl w-full max-w-md shadow-[0_32px_80px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in zoom-in duration-200">
                        
                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-[#C9A84C]/10 bg-[#1A2E45]/50">
                            <h2 className="font-serif text-xl text-[#F5EDD6]">Create Scrapbook</h2>
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                className="w-8 h-8 flex items-center justify-center rounded-full bg-[#0D1B2A]/50 border border-[#C9A84C]/20 text-[#F5EDD6]/60 hover:text-white transition"
                            >
                                <X size={14} />
                            </button>
                        </div>

                        {/* Modal Form */}
                        <form onSubmit={handleCreate} className="p-6 space-y-5">
                            <div>
                                <label className="block text-[0.7rem] tracking-widest uppercase text-[#C9A84C]/80 mb-2">Collection Title</label>
                                <input 
                                    type="text" 
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. European Castles"
                                    className="w-full bg-[#0D1B2A]/60 border border-[#C9A84C]/20 rounded-lg px-4 py-2.5 text-[#F5EDD6] text-sm placeholder:text-[#F5EDD6]/20 outline-none focus:border-[#C9A84C]/60 transition"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-[0.7rem] tracking-widest uppercase text-[#C9A84C]/80 mb-2">Description (Optional)</label>
                                <textarea 
                                    rows={3}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="What discoveries will you save here?"
                                    className="w-full bg-[#0D1B2A]/60 border border-[#C9A84C]/20 rounded-lg px-4 py-2.5 text-[#F5EDD6] text-sm placeholder:text-[#F5EDD6]/20 outline-none focus:border-[#C9A84C]/60 transition resize-none"
                                />
                            </div>

                            <div className="pt-2">
                                <button 
                                    type="submit"
                                    disabled={createMutation.isPending}
                                    className="w-full flex justify-center items-center gap-2 bg-gradient-to-br from-[#C9A84C] to-[#E8C97A] text-[#0D1B2A] font-bold text-[0.78rem] tracking-wider uppercase rounded-lg px-4 py-3 hover:shadow-[0_8px_24px_rgba(201,168,76,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {createMutation.isPending ? <Loader2 className="animate-spin" size={16} /> : <FolderOpen size={16} />}
                                    {createMutation.isPending ? 'Creating...' : 'Create Collection'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}