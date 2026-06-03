import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowLeft, MapPin, Trash2, GripVertical, Info } from 'lucide-react';
import axios from '../axios';

// --- THE SORTABLE CARD COMPONENT ---
function SortableFactCard({ fact, index, onDelete }: { fact: any, index: number, onDelete: (id: number) => void }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: fact.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} className={`fact-card flex border border-[#C9A84C]/10 rounded-xl mb-3 ${isDragging ? 'dragging' : ''}`}>
            {/* The drag handle area */}
            <div className="grip-handle rounded-l-xl" {...attributes} {...listeners}>
                <div className="grip-dots">
                    <div className="grip-dot"></div><div className="grip-dot"></div>
                    <div className="grip-dot"></div><div className="grip-dot"></div>
                    <div className="grip-dot"></div><div className="grip-dot"></div>
                </div>
            </div>
            
            {/* Content */}
            <div className="flex-1 p-4 flex items-center gap-4">
                <div className="w-6 h-6 rounded bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center text-[0.6rem] font-bold text-[#C9A84C] flex-shrink-0">
                    {String(index + 1).padStart(2, '0')}
                </div>
                <div className="flex-1">
                    <div className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold tracking-wider uppercase text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20 px-2 py-0.5 rounded mb-1.5">
                        <MapPin size={10} /> {fact.city_name}
                    </div>
                    <p className="text-[0.82rem] text-[#F5EDD6]/60 line-clamp-2">{fact.fact_snippet}</p>
                </div>
                <button 
                    onClick={() => onDelete(fact.id)}
                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-red-500 transition"
                >
                    <Trash2 size={14} />
                </button>
            </div>
        </div>
    );
}

// --- THE MAIN PAGE COMPONENT ---
export default function CollectionDetail() {
    const { id } = useParams();
    const queryClient = useQueryClient();
    const [facts, setFacts] = useState<any[]>([]);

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
            // OPTIMISTIC UPDATE: Instantly remove the card from the screen
            // so the user doesn't have to wait for the server response
            setFacts((currentFacts) => currentFacts.filter(f => f.id !== deletedId));
        },
        onSuccess: () => {
            // Once the server confirms, refresh the official data in the background
            queryClient.invalidateQueries({ queryKey: ['collection', id] });
        },
        onError: () => {
            alert('Failed to delete discovery. Please try again.');
            // If it failed, refresh to bring the card back
            queryClient.invalidateQueries({ queryKey: ['collection', id] });
        }
    });

    // Sync fetched facts to local state for drag-and-drop
    useEffect(() => {
        if (collection?.saved_facts) {
            setFacts(collection.saved_facts);
        }
    }, [collection]);

    // Mutation to save the new order to Laravel
    const reorderMutation = useMutation({
        mutationFn: async (orderedIds: number[]) => {
            await axios.patch(`/api/collections/${id}/reorder`, { fact_ids: orderedIds });
        }
    });

    // Setup DnD Sensors
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    // Handle the drop event
    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            setFacts((items) => {
                const oldIndex = items.findIndex(i => i.id === active.id);
                const newIndex = items.findIndex(i => i.id === over.id);
                const newOrder = arrayMove(items, oldIndex, newIndex);
                
                // Immediately trigger the API call to save the new order
                reorderMutation.mutate(newOrder.map(f => f.id));
                return newOrder;
            });
        }
    };

    if (isLoading) return <div className="min-h-screen bg-[#0D1B2A] text-[#C9A84C] p-8">Loading...</div>;

    return (
        <div className="min-h-screen bg-[#0D1B2A] font-sans text-[#F5EDD6] p-8">
            <div className="max-w-3xl mx-auto">
                <Link to="/collections" className="inline-flex items-center gap-2 text-[0.78rem] text-[#F5EDD6]/55 hover:text-[#C9A84C] mb-6">
                    <ArrowLeft size={14} /> Back to Collections
                </Link>

                <div className="bg-gradient-to-br from-[#1A2E45]/80 to-[#142438]/95 border border-[#C9A84C]/15 rounded-xl p-8 mb-6">
                    <h1 className="font-serif text-3xl mb-2">{collection?.title}</h1>
                    <p className="text-sm text-[#F5EDD6]/45">{collection?.description || 'No description provided.'}</p>
                </div>

                <div className="bg-[#C9A84C]/10 border border-[#C9A84C]/15 rounded-lg flex items-center gap-3 px-4 py-3 mb-6">
                    <Info size={14} className="text-[#C9A84C]" />
                    <p className="text-xs text-[#F5EDD6]/50">
                        <strong className="text-[#F5EDD6]/70">Reorder your facts</strong> — drag the grip handle on the left to rearrange.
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
                                onDelete={(factId) => {
                                    // Ask for confirmation before deleting
                                    if (window.confirm('Are you sure you want to remove this discovery from your collection?')) {
                                        deleteMutation.mutate(factId);
                                    }
                                }}
                            />
                        ))}
                    </SortableContext>
                </DndContext>
            </div>
        </div>
    );
}