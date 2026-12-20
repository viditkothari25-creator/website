import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus } from 'lucide-react';
import { ConsumerReview, Recipe } from '../../types/domain';
import { scoreReviewSentimentDemo } from '../../services/repository';
import {
  DemonstrationNotice,
  EmptyState,
  FieldLabel,
  KpiCard,
  Modal,
  PageHeader,
  SearchInput,
  SectionCard,
  inputClassName,
  primaryButtonClass,
  secondaryButtonClass,
} from '../ui/Primitives';

export function ConsumerSentimentView({
  reviews,
  recipes,
  showWarnings,
  onAddReview,
}: {
  reviews: ConsumerReview[];
  recipes: Recipe[];
  showWarnings: boolean;
  onAddReview: (review: ConsumerReview) => void;
}) {
  const [recipeFilter, setRecipeFilter] = useState<string>('all');
  const [polarityFilter, setPolarityFilter] = useState<'all' | 'Positive' | 'Neutral' | 'Negative'>('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [newRecipeId, setNewRecipeId] = useState(recipes[0]?.id ?? 'MLT-MUF-001');
  const [reviewerName, setReviewerName] = useState('');
  const [panelType, setPanelType] = useState<ConsumerReview['panelType']>('Campus Panel');
  const [rating, setRating] = useState(4);
  const [comment, setComment] = useState('');

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews
      .filter((r) => (recipeFilter === 'all' ? true : r.recipeId === recipeFilter))
      .filter((r) => (polarityFilter === 'all' ? true : r.polarity === polarityFilter))
      .filter(
        (r) =>
          !q ||
          r.comment.toLowerCase().includes(q) ||
          r.reviewerName.toLowerCase().includes(q) ||
          r.recipeName.toLowerCase().includes(q)
      );
  }, [reviews, recipeFilter, polarityFilter, search]);

  const stats = useMemo(() => {
    const base = recipeFilter === 'all' ? reviews : reviews.filter((r) => r.recipeId === recipeFilter);
    const total = base.length;
    const pos = base.filter((r) => r.polarity === 'Positive').length;
    const neu = base.filter((r) => r.polarity === 'Neutral').length;
    const neg = base.filter((r) => r.polarity === 'Negative').length;
    const avgRating = total ? (base.reduce((s, r) => s + r.rating, 0) / total).toFixed(1) : '—';
    const avgScore = total ? (base.reduce((s, r) => s + r.sentimentScore, 0) / total).toFixed(2) : '0.00';

    const attrCounts: Record<string, number> = {};
    base.forEach((r) => {
      r.attributesMentioned.forEach((a) => {
        attrCounts[a] = (attrCounts[a] ?? 0) + 1;
      });
    });

    const attributes = Object.entries(attrCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);

    return {
      total,
      pos,
      neu,
      neg,
      posPct: total ? Math.round((pos / total) * 100) : 0,
      avgRating,
      avgScore,
      pieData: [
        { name: 'Positive', value: pos, color: '#2B4A34' },
        { name: 'Neutral', value: neu, color: '#9A7742' },
        { name: 'Negative', value: neg, color: '#B85D3E' },
      ].filter((d) => d.value > 0),
      attributes,
    };
  }, [reviews, recipeFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    const recipe = recipes.find((r) => r.id === newRecipeId) ?? recipes[0];
    const scored = scoreReviewSentimentDemo(comment, rating);
    onAddReview({
      id: `REV-${Date.now().toString().slice(-4)}`,
      recipeId: recipe.id,
      recipeName: recipe.name,
      reviewerName: reviewerName.trim() || 'Anonymous Panelist',
      panelType,
      rating,
      polarity: scored.polarity,
      sentimentScore: scored.score,
      attributesMentioned: scored.attributes,
      comment: comment.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setReviewerName('');
    setComment('');
    setRating(4);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Consumer Sentiment"
        subtitle="Track tasting panel reviews, sentiment polarity distribution, and recurring sensory attribute mentions across bakery prototypes."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className={primaryButtonClass}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Log Review
          </button>
        }
      />

      {showWarnings && (
        <DemonstrationNotice
          compact
          message="Sentiment polarity and attribute tagging use a transparent keyword-lexicon demonstration helper rather than a trained NLP or transformer model. Sample reviews are illustrative."
        />
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard label="Total Reviews" value={stats.total} context="Filtered feedback count" />
        <KpiCard label="Positive Share" value={`${stats.posPct}%`} context={`${stats.pos} positive entries`} />
        <KpiCard label="Mean Star Rating" value={`${stats.avgRating} / 5`} context="Panelist rating scale" />
        <KpiCard label="Mean Polarity Score" value={stats.avgScore} context="Lexicon demo (-1.0 to +1.0)" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <SectionCard
          title="Sentiment Distribution"
          description="Polarity breakdown for current recipe filter"
          className="lg:col-span-5"
        >
          <div className="h-[220px] w-full flex flex-col items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {stats.pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF8',
                    borderColor: '#D8C6A5',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-5 pt-2 text-xs text-[#57483B]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#2B4A34]" />
              Positive ({stats.pos})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#9A7742]" />
              Neutral ({stats.neu})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#B85D3E]" />
              Negative ({stats.neg})
            </span>
          </div>
        </SectionCard>

        <SectionCard
          title="Frequent Sensory Attributes"
          description="Keyword mentions extracted from tasting comments"
          className="lg:col-span-7"
        >
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.attributes}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D9BF" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: '#73604E', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={92} tick={{ fill: '#57483B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF8',
                    borderColor: '#D8C6A5',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#4B704F" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      {/* Filters & Review Feed */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={recipeFilter}
            onChange={(e) => setRecipeFilter(e.target.value)}
            aria-label="Filter reviews by recipe"
            className="px-3 py-2 text-xs bg-[#FFFDF8] border border-[#D8C6A5] rounded-lg text-[#3E332A] focus:outline-none focus:border-[#2B4A34]"
          >
            <option value="all">All Formulations</option>
            {recipes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#E8D9BF]">
            {(['all', 'Positive', 'Neutral', 'Negative'] as const).map((pol) => (
              <button
                key={pol}
                type="button"
                onClick={() => setPolarityFilter(pol)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  polarityFilter === pol
                    ? 'bg-[#FFFDF8] text-[#2B4A34] shadow-xs'
                    : 'text-[#73604E] hover:text-[#3E332A]'
                }`}
              >
                {pol === 'all' ? 'All' : pol}
              </button>
            ))}
          </div>
        </div>

        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search feedback comments..."
          className="w-full lg:w-64"
        />
      </div>

      <SectionCard noPadding>
        {filteredReviews.length === 0 ? (
          <EmptyState
            title="No reviews match this filter"
            description="Try selecting another recipe or sentiment polarity, or log a new tasting note."
            actionLabel="Log Review"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <ul className="divide-y divide-[#E8D9BF]">
            {filteredReviews.map((review) => (
              <li key={review.id} className="p-5 hover:bg-[#F2E8D5]/40 transition-colors space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-[#73604E]">
                    <span className="font-medium text-[#3E332A]">{review.reviewerName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{review.panelType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{review.recipeName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{review.createdAt}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono tabular-nums">
                    <span className="text-[#57483B]">{review.rating}/5 stars</span>
                    <span
                      className={`font-sans font-medium ${
                        review.polarity === 'Positive'
                          ? 'text-[#2B4A34]'
                          : review.polarity === 'Negative'
                          ? 'text-[#B85D3E]'
                          : 'text-[#9A7742]'
                      }`}
                    >
                      {review.polarity} ({review.sentimentScore > 0 ? `+${review.sentimentScore}` : review.sentimentScore})
                    </span>
                  </div>
                </div>
                <p className="text-sm text-[#3E332A] leading-relaxed">{review.comment}</p>
                <p className="text-[11px] text-[#8D7966]">
                  Attributes noted: {review.attributesMentioned.join(' · ')}
                </p>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* Log New Review Modal */}
      <Modal
        open={modalOpen}
        title="Log Consumer Tasting Review"
        subtitle="Scores sentiment polarity automatically using illustrative keyword-lexicon demo logic."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <FieldLabel htmlFor="rev-recipe">Formulation</FieldLabel>
              <select
                id="rev-recipe"
                value={newRecipeId}
                onChange={(e) => setNewRecipeId(e.target.value)}
                className={inputClassName}
              >
                {recipes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="rev-panel">Panel Source</FieldLabel>
              <select
                id="rev-panel"
                value={panelType}
                onChange={(e) => setPanelType(e.target.value as ConsumerReview['panelType'])}
                className={inputClassName}
              >
                <option value="Campus Panel">Campus Panel</option>
                <option value="Internal Tasting">Internal Tasting</option>
                <option value="Community Trial">Community Trial</option>
                <option value="Online Feedback">Online Feedback</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <FieldLabel htmlFor="rev-name">Reviewer Name</FieldLabel>
              <input
                id="rev-name"
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="e.g., Arjun M."
                className={inputClassName}
              />
            </div>
            <div>
              <FieldLabel htmlFor="rev-rating" hint={`${rating} / 5`}>
                Rating
              </FieldLabel>
              <input
                id="rev-rating"
                type="range"
                min={1}
                max={5}
                step={1}
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="millet-slider mt-2"
              />
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="rev-comment">Review Comment</FieldLabel>
            <textarea
              id="rev-comment"
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Describe crumb tenderness, aroma, sweetness, aftertaste, or moisture..."
              className={inputClassName}
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={secondaryButtonClass}>
              Cancel
            </button>
            <button type="submit" className={primaryButtonClass}>
              Save &amp; Score Review
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
