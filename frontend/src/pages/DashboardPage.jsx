import React, { useState, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  BookMarked,
  Users,
  Calendar,
  Gift,
  Sparkles,
  ArrowRight,
  Heart,
  Plus,
  Star,
  Clock,
  Cake,
  TrendingUp,
  MessageSquare
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { MemoryCard } from '../components/memories/MemoryCard';
import { memoryService } from '../services/memoryService';
import { personService } from '../services/personService';
import { eventService } from '../services/eventService';
import { aiService } from '../services/aiService';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { showToast } = useNotify();
  const navigate = useNavigate();
  const outletCtx = useOutletContext();

  const [memoryOfDay, setMemoryOfDay] = useState(null);
  const [recentMemories, setRecentMemories] = useState([]);
  const [totalMemories, setTotalMemories] = useState(0);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [people, setPeople] = useState([]);
  const [insights, setInsights] = useState(null);
  const [quickText, setQuickText] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [motd, memRes, evRes, pplRes, insRes] = await Promise.allSettled([
        memoryService.getMemoryOfTheDay(),
        memoryService.list({ limit: 6 }),
        eventService.list({ upcoming_only: true }),
        personService.list(),
        aiService.getInsights()
      ]);

      if (motd.status === 'fulfilled') setMemoryOfDay(motd.value);
      if (memRes.status === 'fulfilled') {
        setRecentMemories(memRes.value.items || []);
        setTotalMemories(memRes.value.total ?? memRes.value.items?.length ?? 0);
      }
      if (evRes.status === 'fulfilled') setUpcomingEvents((evRes.value || []).slice(0, 4));
      if (pplRes.status === 'fulfilled') setPeople(pplRes.value || []);
      if (insRes.status === 'fulfilled') setInsights(insRes.value);

      const failedSections = [motd, memRes, evRes, pplRes, insRes]
        .filter((result) => result.status === 'rejected');
      if (failedSections.length) {
        console.error(`${failedSections.length} dashboard section(s) failed to load.`);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    const handleRefresh = () => fetchDashboardData();
    window.addEventListener('memorymate:refresh', handleRefresh);
    return () => window.removeEventListener('memorymate:refresh', handleRefresh);
  }, []);

  const handleCelebrate = () => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 }
    });
    showToast('Cherished memory celebrated! 🎉', 'success');
  };

  const handleQuickExtract = () => {
    if (!quickText.trim()) return;
    outletCtx?.openExtractModal?.();
  };

  return (
    <div className="space-y-7 sm:space-y-9 text-left">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-brand-500/20 bg-gradient-to-br from-brand-500/10 via-white/70 to-indigo-500/10 dark:via-dark-900/80 p-5 sm:p-7 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Good day, {user?.name || 'Friend'} ✨
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            "Never forget the little things that matter."
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="glow"
            size="sm"
            onClick={() => outletCtx?.openExtractModal?.()}
            icon={Sparkles}
          >
            AI Extract Memory
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/memories')}
            icon={BookMarked}
          >
            All Memories
          </Button>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
        <Card
          hover
          onClick={() => navigate('/memories')}
          className="p-4 sm:p-5 flex items-center justify-between min-h-28 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
        >
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Total Memories
            </span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {totalMemories}
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
            <BookMarked className="w-5 h-5" />
          </div>
        </Card>

        <Card
          hover
          onClick={() => navigate('/people')}
          className="p-4 sm:p-5 flex items-center justify-between min-h-28 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
        >
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Friends & Family
            </span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {people.length || 0}
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </Card>

        <Card
          hover
          onClick={() => navigate('/events')}
          className="p-4 sm:p-5 flex items-center justify-between min-h-28 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
        >
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Upcoming Dates
            </span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {upcomingEvents.length || 0}
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </Card>

        <Card
          hover
          onClick={() => navigate('/giftmate')}
          className="p-4 sm:p-5 flex items-center justify-between min-h-28 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
        >
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Gift Ideas
            </span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {insights?.potential_gift_ideas?.length ?? 0}
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <Gift className="w-5 h-5" />
          </div>
        </Card>
      </div>

      {/* Main Row: Memory of the Day Spotlight + Quick AI Capture */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Memory of the Day Spotlight (2 Cols) */}
        <div className="lg:col-span-2">
          {memoryOfDay ? (
            <div className="relative min-h-[280px] rounded-3xl p-6 sm:p-8 lg:p-9 bg-gradient-to-br from-slate-950 via-indigo-950 to-brand-950 border border-brand-400/30 shadow-2xl shadow-brand-950/20 overflow-hidden group transition-all duration-300 hover:border-brand-400/50">
              <div className="absolute -top-8 -right-8 p-6 pointer-events-none opacity-10 group-hover:opacity-20 transition-opacity duration-500">
                <Sparkles className="w-44 h-44 text-brand-300" />
              </div>

              <div className="relative z-10 flex flex-col justify-between min-h-[230px] space-y-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-400/15 border border-brand-300/25 text-brand-200 text-[11px] font-bold uppercase tracking-widest">
                    <Sparkles className="w-3.5 h-3.5" /> Memory of the Day
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {new Date(memoryOfDay.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-3 tracking-tight">
                    {memoryOfDay.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-300/90 leading-7 max-w-2xl line-clamp-3">
                    {memoryOfDay.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-5 border-t border-white/15">
                  <span className="text-xs text-brand-300 font-medium flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 fill-current text-rose-400" />
                    Remembering {memoryOfDay.person_name || 'a special moment'}
                  </span>

                  <button
                    onClick={handleCelebrate}
                    className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/15 text-white text-xs sm:text-sm font-bold shadow-lg transition-all duration-200 active:scale-95 flex items-center gap-2"
                  >
                    🎉 Celebrate Memory
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Card className="p-7 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-brand-500 mx-auto" />
              <h3 className="text-base font-bold">Start Building Your Memory Vault</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Record your first memory about a friend to unlock daily reflections, gift recommendations, and AI insights.
              </p>
              <Button size="sm" variant="glow" onClick={() => outletCtx?.openExtractModal?.()}>
                Create First Memory
              </Button>
            </Card>
          )}
        </div>

        {/* Quick Natural Language Capture (1 Col) */}
        <div className="lg:col-span-1">
          <Card className="h-full flex flex-col justify-between p-6 sm:p-7 space-y-5 border border-brand-500/15 shadow-lg shadow-slate-900/5 dark:shadow-black/10">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-9 h-9 rounded-xl bg-brand-500/10 flex items-center justify-center"><Sparkles className="w-4 h-4 text-brand-500" /></span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Quick Natural Capture</h3>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
                Type what your friend said or loves. Gemma will structure it into an approved memory.
              </p>
              <textarea
                rows={4}
                value={quickText}
                onChange={(e) => setQuickText(e.target.value)}
                placeholder="Rahul loves dark chocolate and wants to visit Kyoto..."
                className="w-full glass-input rounded-2xl p-4 text-sm leading-relaxed resize-none border border-slate-200/80 dark:border-slate-700/80 focus:ring-2 focus:ring-brand-500/30 transition-all placeholder:text-slate-400"
              />
            </div>

            <Button
              variant="glow"
              size="sm"
              onClick={handleQuickExtract}
              disabled={!quickText.trim()}
              icon={Sparkles}
              className="w-full font-semibold py-3"
            >
              Extract & Review
            </Button>
          </Card>
        </div>
      </div>

      {/* Upcoming Milestones & Birthdays + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Events (1 Col) */}
        <div className="lg:col-span-1 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-500" /> Upcoming Milestones
            </h2>
            <button
              onClick={() => navigate('/events')}
              className="text-xs text-brand-500 font-semibold hover:underline"
            >
              View all
            </button>
          </div>

          <div className="space-y-2.5">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => navigate('/events')}
                  className="glass-card-hover p-4 rounded-2xl flex items-center justify-between gap-3 cursor-pointer border border-slate-200/70 dark:border-slate-800/70 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                      <Cake className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{ev.title}</p>
                      <span className="text-[10px] text-slate-500">
                        {new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>

                  <span className="px-2 py-1 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-bold">
                    {ev.days_until === 0 ? 'Today!' : `in ${ev.days_until}d`}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400 italic py-6 px-3 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">No upcoming events scheduled.</p>
            )}
          </div>
        </div>

        {/* AI Relationship Insights (2 Cols) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" /> AI Relationship Highlights
            </h2>
            <button
              onClick={() => navigate('/insights')}
              className="text-xs text-brand-500 font-semibold hover:underline"
            >
              Explore Insights
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass-card p-5 sm:p-6 rounded-2xl border border-slate-200/70 dark:border-slate-800/70 shadow-sm hover:shadow-md transition-all duration-300">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                Frequently Remembered
              </span>
              <div className="flex flex-wrap gap-1.5">
                {insights?.frequently_remembered_people?.length ? insights.frequently_remembered_people.map((p) => (
                  <span
                    key={p.person_name}
                    className="px-2.5 py-1 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-semibold"
                  >
                    {p.person_name} ({p.count})
                  </span>
                )) : <span className="text-xs text-slate-400">Add memories to compute metrics</span>}
              </div>
            </div>

            <div className="glass-card p-5 sm:p-6 rounded-2xl border border-slate-200/70 dark:border-slate-800/70 shadow-sm hover:shadow-md transition-all duration-300">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                Top Shared Passions
              </span>
              <div className="flex flex-wrap gap-1.5">
                {insights?.common_topics?.length ? insights.common_topics.map((t) => (
                  <span
                    key={t.topic}
                    className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold"
                  >
                    #{t.topic}
                  </span>
                )) : <span className="text-xs text-slate-400">Add tags to discover topics</span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Memories Feed */}
      <div className="space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Recent Memories</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Latest moments preserved in your private vault</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/memories')}
            icon={ArrowRight}
          >
            All Memories
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5" aria-label="Loading recent memories">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="glass-card rounded-2xl p-5 sm:p-6 space-y-5 animate-pulse"
              >
                <div className="flex justify-between">
                  <div className="h-5 w-24 rounded-lg bg-slate-200 dark:bg-slate-700" />
                  <div className="h-5 w-12 rounded-lg bg-slate-200 dark:bg-slate-700" />
                </div>
                <div className="h-5 w-3/4 rounded-lg bg-slate-200 dark:bg-slate-700" />
                <div className="h-16 rounded-lg bg-slate-200 dark:bg-slate-700" />
                <div className="h-4 w-1/2 rounded-lg bg-slate-200 dark:bg-slate-700" />
              </div>
            ))}
          </div>
        ) : recentMemories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {recentMemories.map((mem) => (
              <MemoryCard
                key={mem.id}
                memory={mem}
                onToggleFavorite={async (id) => {
                  await memoryService.toggleFavorite(id);
                  fetchDashboardData();
                }}
              />
            ))}
          </div>
        ) : (
          <Card className="p-9 sm:p-12 text-center space-y-4 border border-dashed border-brand-500/25 bg-brand-500/[0.02]">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <BookMarked className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Your memory vault is waiting
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Capture your first special moment and it will appear here.
            </p>
            <div className="pt-2">
              <Button
                size="sm"
                variant="glow"
                onClick={() => outletCtx?.openExtractModal?.()}
                icon={Plus}
              >
                Create a Memory
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
