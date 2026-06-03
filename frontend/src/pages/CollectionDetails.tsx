import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowLeft, MapPin, Trash2, Info, X, Scroll, MapIcon } from 'lucide-react';
import axios from '../axios';

// --- THE SORTABLE CARD COMPONENT ---
function SortableFactCard({ fact, index, onDelete, onView }: { fact: any, index: number, onDelete: (id: number) => void, onView: (fact: any) => void }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: fact.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    // A fallback image in case your database doesn't have a photo saved yet
    const imageUrl = fact.photo_url || `https://images.unsplash.com/photo-1524661135-423995f22d0b?w=200&auto=format&fit=crop&q=80`;

    return (
        <div ref={setNodeRef} style={style} className={`fact-card flex border border-[#C9A84C]/10 rounded-xl mb-3 ${isDragging ? 'dragging' : ''} bg-gradient-to-br from-[#1A2E45]/70 to-[#142438]/85`}>
            
            {/* 1. The drag handle area (Isolated so dragging doesn't trigger the modal) */}
            <div className="grip-handle rounded-l-xl" {...attributes} {...listeners}>
                <div className="grip-dots">
                    <div className="grip-dot"></div><div className="grip-dot"></div>
                    <div className="grip-dot"></div><div className="grip-dot"></div>
                    <div className="grip-dot"></div><div className="grip-dot"></div>
                </div>
            </div>
            
            {/* 2. Content Area (Clickable to open the modal) */}
            <div 
                className="flex-1 p-4 flex items-center gap-4 cursor-pointer group"
                onClick={() => onView(fact)}
            >
                <div className="w-6 h-6 rounded bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center text-[0.6rem] font-bold text-[#C9A84C] flex-shrink-0">
                    {String(index + 1).padStart(2, '0')}
                </div>
                
                {/* Thumbnail Image */}
                <img 
                    src={imageUrl} 
                    alt={fact.city_name} 
                    className="w-14 h-14 rounded-lg object-cover border border-[#C9A84C]/20 group-hover:border-[#C9A84C]/50 transition-colors flex-shrink-0"
                />

                <div className="flex-1 min-w-0">
                    <div className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold tracking-wider uppercase text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20 px-2 py-0.5 rounded mb-1.5">
                        <MapPin size={10} /> {fact.city_name}
                    </div>
                    {/* line-clamp-2 keeps the card small, but the modal will show the whole text */}
                    <p className="text-[0.82rem] text-[#F5EDD6]/60 line-clamp-2 pr-4">{fact.fact_snippet}</p>
                </div>
            </div>

            {/* 3. Delete Button (Isolated with stopPropagation) */}
            <div className="pr-4 flex items-center">
                <button 
                    onClick={(e) => {
                        e.stopPropagation(); // Prevents the modal from opening when you click delete!
                        onDelete(fact.id);
                    }}
                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-red-500 transition"
                    title="Remove from collection"
                >
                    <Trash2 size={14} />
                </button>
            </div>
        </div>
    );
}

// --- THE MAIN PAGE COMPONENT ---
export default function CollectionDetail() {

    const navigate = useNavigate();

    const { id } = useParams();
    const queryClient = useQueryClient();
    
    const [facts, setFacts] = useState<any[]>([]);
    const [selectedFact, setSelectedFact] = useState<any | null>(null); // State for the modal

    // Fetch the collection and its facts
    const { data: collection, isLoading } = useQuery({
        queryKey: ['collection', id],
        queryFn: async () => {
            const res = await axios.get(`/api/collections/${id}`);
            return res.data;
        }
    });
    
    // Mutation to delete a fact
    const deleteMutation = useMutation({
        mutationFn: async (factId: number) => {
            await axios.delete(`/api/saved-facts/${factId}`);
        },
        onMutate: async (deletedId) => {
            setFacts((currentFacts) => currentFacts.filter(f => f.id !== deletedId));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['collection', id] });
        },
        onError: () => {
            alert('Failed to delete discovery. Please try again.');
            queryClient.invalidateQueries({ queryKey: ['collection', id] });
        }
    });

    useEffect(() => {
        if (collection?.saved_facts) {
            setFacts(collection.saved_facts);
        }
    }, [collection]);

    const reorderMutation = useMutation({
        mutationFn: async (orderedIds: number[]) => {
            await axios.patch(`/api/collections/${id}/reorder`, { fact_ids: orderedIds });
        }
    });

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            setFacts((items) => {
                const oldIndex = items.findIndex(i => i.id === active.id);
                const newIndex = items.findIndex(i => i.id === over.id);
                const newOrder = arrayMove(items, oldIndex, newIndex);
                
                reorderMutation.mutate(newOrder.map(f => f.id));
                return newOrder;
            });
        }
    };

    if (isLoading) return <div className="min-h-screen bg-[#0D1B2A] text-[#C9A84C] p-8">Loading...</div>;

    return (
        <div className="min-h-screen bg-[#0D1B2A] font-sans text-[#F5EDD6] p-8 relative">
            <div className="max-w-3xl mx-auto">
                <Link to="/collections" className="inline-flex items-center gap-2 text-[0.78rem] text-[#F5EDD6]/55 hover:text-[#C9A84C] mb-6">
                    <ArrowLeft size={14} /> Back to Collections
                </Link>

                <div className="bg-gradient-to-br from-[#1A2E45]/80 to-[#142438]/95 border border-[#C9A84C]/15 rounded-xl p-8 mb-6 relative overflow-hidden">
                    <div className="absolute right-8 top-1/2 -translate-y-1/2 text-7xl opacity-5 pointer-events-none">🏰</div>
                    <h1 className="font-serif text-3xl mb-2">{collection?.title}</h1>
                    <p className="text-sm text-[#F5EDD6]/45">{collection?.description || 'No description provided.'}</p>
                </div>

                <div className="bg-[#C9A84C]/10 border border-[#C9A84C]/15 rounded-lg flex items-center gap-3 px-4 py-3 mb-6">
                    <Info size={14} className="text-[#C9A84C]" />
                    <p className="text-xs text-[#F5EDD6]/50">
                        <strong className="text-[#F5EDD6]/70">Reorder your facts</strong> — drag the grip handle on the left. Click any card to view details.
                    </p>
                </div>

                {/* DRAG AND DROP CONTEXT */}
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={facts.map(f => f.id)} strategy={verticalListSortingStrategy}>
                        {facts.map((fact, index) => (
                            <SortableFactCard 
                                key={fact.id} 
                                fact={fact} 
                                index={index} 
                                onView={(selectedFact) => setSelectedFact(selectedFact)}
                                onDelete={(factId) => {
                                    if (window.confirm('Are you sure you want to remove this discovery from your collection?')) {
                                        deleteMutation.mutate(factId);
                                    }
                                }}
                            />
                        ))}
                    </SortableContext>
                </DndContext>
            </div>

            {/* FULL DETAIL MODAL OVERLAY */}
            {selectedFact && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D1B2A]/80 backdrop-blur-sm"
                    onClick={() => setSelectedFact(null)} // Clicking outside closes the modal
                >
                    <div 
                        className="bg-gradient-to-br from-[#1A2E45]/95 to-[#142438]/95 border border-[#C9A84C]/30 rounded-2xl w-full max-w-lg shadow-[0_32px_80px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in zoom-in duration-200"
                        onClick={(e) => e.stopPropagation()} // Prevents clicks *inside* the modal from closing it
                    >
                        {/* Image Header Area */}
                        <div className="relative h-48 sm:h-60 w-full">
                            <img 
                                src={selectedFact.photo_url || `https://images.unsplash.com/photo-1524661135-423995f22d0b?w=700&auto=format&fit=crop&q=80`} 
                                className="w-full h-full object-cover" 
                                alt={selectedFact.city_name} 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#142438]/95 via-[#142438]/40 to-transparent"></div>
                            
                            <button 
                                onClick={() => setSelectedFact(null)}
                                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-[#0D1B2A]/60 border border-[#C9A84C]/20 text-[#F5EDD6]/80 hover:text-white hover:bg-[#0D1B2A] transition backdrop-blur-md"
                            >
                                <X size={14} />
                            </button>

                            <div className="absolute bottom-4 left-6 right-6">
                                <div className="text-[0.65rem] tracking-[0.15em] text-[#C9A84C]/90 font-bold uppercase mb-1">
                                    {Number(selectedFact.latitude).toFixed(4)}° N, {Number(selectedFact.longitude).toFixed(4)}° E
                                </div>
                                <h2 className="font-serif text-3xl text-[#F5EDD6] leading-tight">{selectedFact.city_name}</h2>
                            </div>
                        </div>

                        {/* Text Body Area */}
                        <div className="p-6">
                            <div className="flex items-center gap-2 mb-3 text-[#C9A84C]">
                                <Scroll size={14} />
                                <span className="text-xs tracking-widest uppercase text-[#F5EDD6]/40 font-bold">Historical Fact</span>
                            </div>
                            <p className="text-[#F5EDD6]/80 text-[0.95rem] leading-relaxed max-h-[30vh] overflow-y-auto pr-2 no-scrollbar">
                                {selectedFact.fact_snippet}
                            </p>
                            
                            <button 
                                onClick={() => navigate('/map', { state: { flyToFact: selectedFact } })}
                                className="w-full flex items-center justify-center gap-2 bg-[#1A2E45]/80 hover:bg-[#C9A84C]/10 border border-[#C9A84C]/30 hover:border-[#C9A84C]/60 text-[#C9A84C] font-bold text-xs tracking-widest uppercase rounded-lg px-4 py-3 transition-all"
                            >
                                <MapIcon size={14} />
                                View on Map
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}