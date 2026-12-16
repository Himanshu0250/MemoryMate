import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  BookMarked,
  Sparkles,
  Plus,
  Search,
  LayoutGrid,
  List,
  Star,
  Heart,
  Layers3,
  ArrowUpDown,
  SlidersHorizontal
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { MemoryCard } from '../components/memories/MemoryCard';
import { CategoryPillFilter } from '../components/memories/CategoryPillFilter';
import { MemoryFormModal } from '../components/memories/MemoryFormModal';
import { memoryService } from '../services/memoryService';
import { useNotify } from '../context/NotificationContext';

export const MemoriesPage = () => {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [sortBy, setSortBy] = useState('date_desc');
  const [viewMode, setViewMode] = useState('grid');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState(null);
  const { showToast } = useNotify();
  const outletCtx = useOutletContext();

  const fetchMemories = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        search: searchQuery.trim() || undefined,
        is_favorite: filterFavorites ? true : undefined,
        sort_by: sortBy
      };
      const res = await memoryService.list(params);
      setMemories(res.items || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load memories', 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchQuery, filterFavorites, sortBy, showToast]);

  useEffect(() => {
    fetchMemories();
  }, [fetchMemories]);

  useEffect(() => {
    const handleRefresh = () => fetchMemories();
    window.addEventListener('memorymate:refresh', handleRefresh);
    return () => window.removeEventListener('memorymate:refresh', handleRefresh);
  }, [fetchMemories]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this memory?')) return;
    try {
      await memoryService.delete(id);
      showToast('Memory removed from vault', 'info');
      setMemories((prev) => prev.filter((m) => m.id !== id));
    } catch {
      showToast('Failed to delete memory', 'error');
    }
  };

  const handleToggleFavorite = async (id) => {
    try {
      const updated = await memoryService.toggleFavorite(id);
      setMemories((prev) => prev.map((m) => (m.id === id ? updated : m)));
    } catch {
      showToast('Failed to update favorite', 'error');
    }
  };

  const categoryCounts = memories.reduce((acc, memory) => {
    acc[memory.category] = (acc[memory.category] || 0) + 1;
    return acc;
  }, {});

  const favoriteCount = memories.filter((memory) => memory.is_favorite).length;
  const categoryCount = Object.keys(categoryCounts).length;

  const openNewMemory = () => {
    setEditingMemory(null);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-7 sm:space-y-8 text-left">

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-brand-500/20 bg-gradient-to-br from-brand-500/10 via-white/80 to-indigo-500/10 dark:via-dark-900/80 p-6 sm:p-8">
        <div className="absolute -right-10 -top-12 opacity-[0.07] pointer-events-none">
          <BookMarked className="w-64 h-64 text-brand-500" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-300 mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Your personal memory vault
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Memories, <span className="text-brand-600 dark:text-brand-400">preserved.</span>
            </h1>

            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-400 max-w-xl">
              Every little moment matters. Revisit your favorite memories,
              organize meaningful moments, and keep the people you love close.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="glow"
              size="md"
              onClick={() => outletCtx?.openExtractModal?.()}
              icon={Sparkles}
            >
              AI Extract
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={openNewMemory}
              icon={Plus}
            >
              New Memory
            </Button>
          </div>
        </div>
      </section>

      {/* Overview cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-dark-900/70 p-4 sm:p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Memories in view
            </p>
            <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {memories.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
            <BookMarked className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-dark-900/70 p-4 sm:p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Favorites in view
            </p>
            <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {favoriteCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <Heart className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-dark-900/70 p-4 sm:p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Categories in view
            </p>
            <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {categoryCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <Layers3 className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* Category filters */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-brand-500" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Browse by category
          </h2>
        </div>

        <CategoryPillFilter
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          categoryCounts={categoryCounts}
        />
      </section>

      {/* Search and controls */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-dark-900/70 p-3 sm:p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search memories by title, person or keyword..."
              aria-label="Search memories"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-dark-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 py-3 pl-10 pr-4 outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterFavorites(!filterFavorites)}
              aria-pressed={filterFavorites}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all ${
                filterFavorites
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-dark-800'
              }`}
            >
              <Star className={`w-4 h-4 ${filterFavorites ? 'fill-current' : ''}`} />
              Favorites
            </button>

            <div className="relative flex items-center">
              <ArrowUpDown className="w-3.5 h-3.5 absolute left-3 text-slate-400 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort memories"
                className="appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-dark-800 text-xs font-semibold text-slate-700 dark:text-slate-200 pl-9 pr-8 py-3 outline-none focus:border-brand-500"
              >
                <option value="date_desc">Newest first</option>
                <option value="date_asc">Oldest first</option>
                <option value="importance">Highest importance</option>
              </select>
            </div>

            <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-dark-800 p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-dark-700 text-brand-600 dark:text-brand-400 shadow-sm'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-dark-700 text-brand-600 dark:text-brand-400 shadow-sm'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {loading ? 'Finding your memories...' : `${memories.length} ${memories.length === 1 ? 'memory' : 'memories'} found`}
          </p>

          {(searchQuery || selectedCategory !== 'All' || filterFavorites) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setFilterFavorites(false);
              }}
              className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Memory collection */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Your collection
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              The moments worth keeping close.
            </p>
          </div>
        </div>

        {loading ? (
          <div className={viewMode === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
            : 'space-y-3'
          }>
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-dark-900 p-5 animate-pulse space-y-4"
              >
                <div className="flex justify-between">
                  <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-slate-700" />
                  <div className="h-5 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
                </div>
                <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="space-y-2">
                  <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-3 w-5/6 rounded bg-slate-200 dark:bg-slate-700" />
                </div>
                <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-slate-700" />
              </div>
            ))}
          </div>
        ) : memories.length > 0 ? (
          <div className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
              : 'space-y-3'
          }>
            <AnimatePresence mode="popLayout">
              {memories.map((memory) => (
                <MemoryCard
                  key={memory.id}
                  memory={memory}
                  onToggleFavorite={handleToggleFavorite}
                  onEdit={(item) => {
                    setEditingMemory(item);
                    setIsFormOpen(true);
                  }}
                  onDelete={handleDelete}
                />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-dark-900/50 px-6 py-14 text-center">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-500">
              <BookMarked className="w-8 h-8" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
              No memories found
            </h3>

            <p className="mt-2 max-w-sm mx-auto text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {searchQuery || selectedCategory !== 'All' || filterFavorites
                ? 'Try adjusting your search or filters to find what you are looking for.'
                : 'Your memory vault is waiting. Save your first special moment and keep it close forever.'}
            </p>

            <div className="flex flex-wrap justify-center gap-2 mt-6">
              {(searchQuery || selectedCategory !== 'All' || filterFavorites) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setFilterFavorites(false);
                  }}
                >
                  Clear filters
                </Button>
              )}
              <Button
                variant="glow"
                size="sm"
                onClick={openNewMemory}
                icon={Plus}
              >
                Create a memory
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => outletCtx?.openExtractModal?.()}
                icon={Sparkles}
              >
                AI Quick Extract
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Create / Edit modal */}
      <MemoryFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingMemory(null);
        }}
        initialMemory={editingMemory}
        onSaved={() => fetchMemories()}
      />
    </div>
  );
};
