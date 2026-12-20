import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  FlaskConical,
  Loader2,
  MessageSquare,
  MessageSquareHeart,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import {
  ConsumerReview,
  Recipe,
  ResearchChatMessage,
  ResearchChatMode,
  ResearchChatThread,
} from '../../types/domain';
import { scoreReviewSentimentDemo } from '../../services/repository';
import { inputClassName, primaryButtonClass, secondaryButtonClass } from '../ui/Primitives';

const MODE_OPTIONS: Array<{
  id: ResearchChatMode;
  label: string;
  placeholder: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'recipe',
    label: 'Recipe Prompt',
    placeholder:
      'Describe the recipe you want (e.g., "Make a 55% foxtail millet banana bread for 8 servings, dairy-free, high fibre")...',
    icon: FlaskConical,
  },
  {
    id: 'experience',
    label: 'My Experience',
    placeholder:
      'Share how your bake turned out — crumb texture, aroma, rise, taste, what worked or felt off, or panelist feedback...',
    icon: MessageSquareHeart,
  },
  {
    id: 'paper',
    label: 'Research Chat',
    placeholder:
      'Discuss millet baking methodology, nutritional rationale, limitations, or study ideas...',
    icon: BookOpen,
  },
  {
    id: 'open',
    label: 'Open Chat',
    placeholder:
      'Ask anything about millet bakery science, substitutions, sensory testing, or brainstorming...',
    icon: MessageSquare,
  },
];

const STARTER_PROMPTS: Array<{ mode: ResearchChatMode; title: string; prompt: string }> = [
  {
    mode: 'recipe',
    title: 'Custom Prompt Recipe',
    prompt:
      'Create a 60% pearl millet and cocoa breakfast loaf recipe for 10 servings with reduced sugar and good moisture retention. Include gram weights and baking tips.',
  },
  {
    mode: 'experience',
    title: 'Share Baking Experience',
    prompt:
      'I baked the 65% pearl millet muffins today. The flavor was wonderfully nutty, though the crumb felt slightly dry the next morning and the dome was flatter than expected. What should I tweak?',
  },
  {
    mode: 'paper',
    title: 'Explore Study Design',
    prompt:
      'How should I structure a simple taste-test comparing 65% pearl millet muffins against a whole wheat control?',
  },
  {
    mode: 'open',
    title: 'Compare Millet Flours',
    prompt:
      'If I want lighter color and softer crumb in scones, should I switch from finger millet to sorghum or foxtail millet? Explain briefly.',
  },
];

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#2B4A34]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedMessage({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed text-[#3E332A]">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={idx} className="h-1" />;
        }
        if (/^#{1,3}\s+/.test(line)) {
          const clean = line.replace(/^#{1,3}\s+/, '');
          return (
            <h4 key={idx} className="font-display text-[15px] font-semibold text-[#2B4A34] pt-2 pb-0.5">
              {clean}
            </h4>
          );
        }
        if (/^[-*•]\s+/.test(line)) {
          const clean = line.replace(/^[-*•]\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#B85D3E] shrink-0" aria-hidden="true" />
              <span>{renderInlineBold(clean)}</span>
            </div>
          );
        }
        const numMatch = line.match(/^(\d+)[.)]\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="font-mono tabular-nums text-xs font-semibold text-[#2B4A34] mt-0.5 shrink-0 w-5">
                {numMatch[1]}.
              </span>
              <span>{renderInlineBold(numMatch[2])}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

export function ResearchAiAssistant({
  recipes,
  threads,
  onSaveThreads,
  onLogExperienceToReviews,
  onNotify,
}: {
  recipes: Recipe[];
  threads: ResearchChatThread[];
  onSaveThreads: (next: ResearchChatThread[]) => void;
  onLogExperienceToReviews: (review: ConsumerReview) => void;
  onNotify: (msg: string) => void;
}) {
  const [activeThreadId, setActiveThreadId] = useState<string | null>(threads[0]?.id ?? null);
  const [mode, setMode] = useState<ResearchChatMode>('recipe');
  const [attachedRecipeId, setAttachedRecipeId] = useState<string>(recipes[0]?.id ?? '');
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Experience reflection controls (active when mode === 'experience')
  const [expRating, setExpRating] = useState(7);
  const [expTexture, setExpTexture] = useState('Tender');
  const [expMoisture, setExpMoisture] = useState('Balanced');
  const [expSweetness, setExpSweetness] = useState('Just right');

  const bottomRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;
  const currentRecipeId = activeThread ? (activeThread.attachedRecipeId ?? '') : attachedRecipeId;
  const attachedRecipe = recipes.find((r) => r.id === currentRecipeId) ?? null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeThread?.messages.length, isSending]);

  const handleNewThread = () => {
    setActiveThreadId(null);
    setError(null);
    setDraft('');
  };

  const handleDeleteThread = (id: string) => {
    const next = threads.filter((t) => t.id !== id);
    onSaveThreads(next);
    if (activeThreadId === id) {
      setActiveThreadId(next[0]?.id ?? null);
    }
    onNotify('Conversation deleted');
  };

  const handleChangeAttachedRecipe = (recipeId: string) => {
    setAttachedRecipeId(recipeId);
    if (activeThread) {
      const next = threads.map((t) =>
        t.id === activeThread.id ? { ...t, attachedRecipeId: recipeId || null } : t
      );
      onSaveThreads(next);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onNotify('Copy failed — please select and copy manually.');
    }
  };

  const handleLogToSentiment = (msg: ResearchChatMessage) => {
    const targetRecipe = attachedRecipe ?? recipes[0];
    if (!targetRecipe) return;
    const starRating = msg.experienceMeta
      ? Math.max(1, Math.min(5, Math.round((msg.experienceMeta.rating / 9) * 5)))
      : 4;
    const scored = scoreReviewSentimentDemo(msg.text, starRating);
    onLogExperienceToReviews({
      id: `REV-${Date.now().toString().slice(-4)}`,
      recipeId: targetRecipe.id,
      recipeName: targetRecipe.name,
      reviewerName: 'Researcher Reflection',
      panelType: 'Internal Tasting',
      rating: starRating,
      polarity: scored.polarity,
      sentimentScore: scored.score,
      attributesMentioned: scored.attributes,
      comment: msg.text,
      createdAt: new Date().toISOString().slice(0, 10),
    });
  };

  const sendMessage = async (textToSend?: string, overrideMode?: ResearchChatMode) => {
    const trimmed = (textToSend ?? draft).trim();
    if (!trimmed || isSending) return;

    const effectiveMode = overrideMode ?? mode;
    setError(null);
    setDraft('');

    const userMsg: ResearchChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      mode: effectiveMode,
      createdAt: new Date().toISOString(),
      ...(effectiveMode === 'experience'
        ? {
            experienceMeta: {
              rating: expRating,
              texture: expTexture,
              moisture: expMoisture,
              sweetness: expSweetness,
            },
          }
        : {}),
    };

    const existingThread = activeThread;
    const threadId = existingThread?.id ?? `thr-${Date.now()}`;
    const threadTitle =
      existingThread?.title ??
      (trimmed.length > 42 ? `${trimmed.slice(0, 42).trim()}…` : trimmed);
    const updatedMessages = [...(existingThread?.messages ?? []), userMsg];

    const optimisticThread: ResearchChatThread = {
      id: threadId,
      title: threadTitle,
      attachedRecipeId: currentRecipeId || null,
      messages: updatedMessages,
      updatedAt: new Date().toISOString(),
    };

    const threadsWithUser = existingThread
      ? threads.map((t) => (t.id === threadId ? optimisticThread : t))
      : [optimisticThread, ...threads];

    onSaveThreads(threadsWithUser);
    setActiveThreadId(threadId);
    setIsSending(true);

    try {
      const response = await fetch('/api/research-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: effectiveMode,
          messages: updatedMessages.slice(-20).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          recipeContext: attachedRecipe
            ? {
                id: attachedRecipe.id,
                name: attachedRecipe.name,
                productType: attachedRecipe.productType,
                milletVarietyName: attachedRecipe.milletVarietyName,
                incorporationPct: attachedRecipe.incorporationPct,
                totalFlourGrams: attachedRecipe.totalFlourGrams,
                milletFlourGrams: attachedRecipe.milletFlourGrams,
                secondaryFlourName: attachedRecipe.secondaryFlourName,
                secondaryFlourGrams: attachedRecipe.secondaryFlourGrams,
                servings: attachedRecipe.servings,
                objective: attachedRecipe.objective,
                nutritionPerServing: attachedRecipe.nutritionPerServing,
              }
            : null,
          experienceMeta:
            effectiveMode === 'experience'
              ? {
                  rating: expRating,
                  texture: expTexture,
                  moisture: expMoisture,
                  sweetness: expSweetness,
                }
              : null,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Unable to get a response from the AI assistant.');
      }

      const assistantMsg: ResearchChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        mode: effectiveMode,
        createdAt: new Date().toISOString(),
      };

      const finalThread: ResearchChatThread = {
        ...optimisticThread,
        messages: [...updatedMessages, assistantMsg],
        updatedAt: new Date().toISOString(),
      };

      onSaveThreads(threadsWithUser.map((t) => (t.id === threadId ? finalThread : t)));
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Something went wrong contacting the AI service.';
      setError(msg);
    } finally {
      setIsSending(false);
    }
  };

  const activeModeConfig = MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      {/* Left Rail: Saved Chats + Recipe Context */}
      <aside className="xl:col-span-3 flex flex-col gap-4">
        <div className="bg-[#FFFDF8] border border-[#D8C6A5] rounded-xl p-4 space-y-3">
          <button
            type="button"
            onClick={handleNewThread}
            className={`${primaryButtonClass} w-full`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            New Chat
          </button>

          <div>
            <label
              htmlFor="ai-attach-recipe"
              className="block text-[11px] font-medium text-[#57483B] mb-1.5"
            >
              Attached Recipe Context
            </label>
            <select
              id="ai-attach-recipe"
              value={currentRecipeId}
              onChange={(e) => handleChangeAttachedRecipe(e.target.value)}
              className="w-full px-2.5 py-2 text-xs bg-[#FBF6EC] border border-[#D8C6A5] rounded-lg text-[#3E332A] focus:outline-none focus:border-[#2B4A34]"
            >
              <option value="">None (open conversation)</option>
              {recipes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.incorporationPct}%)
                </option>
              ))}
            </select>
            {attachedRecipe && (
              <p className="text-[11px] text-[#73604E] mt-1.5 leading-snug">
                {attachedRecipe.milletVarietyName} · {attachedRecipe.totalFlourGrams}g flour ·{' '}
                {attachedRecipe.servings} serv
              </p>
            )}
          </div>
        </div>

        <div className="bg-[#FFFDF8] border border-[#D8C6A5] rounded-xl overflow-hidden flex-1 flex flex-col max-h-[540px]">
          <div className="px-4 py-3 border-b border-[#E8D9BF] bg-[#F2E8D5]/60 text-xs font-semibold text-[#57483B]">
            Saved Chats ({threads.length})
          </div>
          {threads.length === 0 ? (
            <p className="p-4 text-xs text-[#73604E] leading-relaxed">
              Your 1-on-1 recipe prompts, baking experiences, and conversations will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-[#E8D9BF] overflow-y-auto flex-1">
              {threads.map((thr) => {
                const selected = thr.id === activeThreadId;
                return (
                  <li
                    key={thr.id}
                    className={`flex items-start justify-between gap-2 px-4 py-3 transition-colors ${
                      selected ? 'bg-[#E5ECE4]' : 'hover:bg-[#F2E8D5]/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveThreadId(thr.id);
                        setError(null);
                      }}
                      className="text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <p className="text-xs font-medium text-[#3E332A] truncate">{thr.title}</p>
                      <p className="text-[11px] font-mono text-[#73604E] mt-0.5">
                        {thr.messages.length} msgs · {thr.updatedAt.slice(5, 10)}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteThread(thr.id)}
                      aria-label={`Delete conversation ${thr.title}`}
                      className="p-1 text-[#73604E] hover:text-[#B85D3E] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>

      {/* Main 1-on-1 Conversation Stage */}
      <section className="xl:col-span-9 bg-[#FFFDF8] border border-[#D8C6A5] rounded-xl flex flex-col min-h-[650px] max-h-[800px] overflow-hidden">
        {/* Session Header */}
        <div className="px-5 py-3.5 border-b border-[#E8D9BF] bg-[#F2E8D5]/45 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold text-[#2B4A34] truncate">
              {activeThread ? activeThread.title : '1:1 AI Chat'}
            </h2>
            <p className="text-xs text-[#73604E]">
              Prompt-based recipes · Baking experiences · Open conversation
            </p>
          </div>
          {activeThread && (
            <button type="button" onClick={handleNewThread} className={secondaryButtonClass}>
              Clear View
            </button>
          )}
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 bg-[#FBF6EC]/60">
          {!activeThread || activeThread.messages.length === 0 ? (
            <div className="max-w-2xl mx-auto py-8 space-y-6">
              <div className="space-y-1.5 text-center">
                <h3 className="font-display text-xl font-semibold text-[#2B4A34]">
                  Ask for a recipe or share your baking experience
                </h3>
                <p className="text-sm text-[#57483B] leading-relaxed">
                  Chat 1-on-1 to generate custom millet recipes by prompt, reflect on how your bake turned out, or explore any bakery science question.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STARTER_PROMPTS.map((starter) => (
                  <button
                    key={starter.title}
                    type="button"
                    onClick={() => {
                      setMode(starter.mode);
                      sendMessage(starter.prompt, starter.mode);
                    }}
                    className="text-left p-4 rounded-xl bg-[#FFFDF8] border border-[#D8C6A5] hover:border-[#2B4A34]/55 hover:bg-[#E5ECE4]/55 transition-colors cursor-pointer space-y-1.5"
                  >
                    <p
                      className={`text-xs font-semibold ${
                        starter.mode === 'experience' ? 'text-[#B85D3E]' : 'text-[#2B4A34]'
                      }`}
                    >
                      {starter.title}
                    </p>
                    <p className="text-xs text-[#57483B] leading-relaxed line-clamp-3">
                      {starter.prompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeThread.messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 text-[11px] text-[#73604E] mb-1 px-1">
                    <span className="font-medium text-[#57483B]">
                      {isUser ? 'You' : 'MILLET AI'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">
                      {msg.mode === 'paper' ? 'Research' : msg.mode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {msg.createdAt.slice(11, 16)}
                    </span>
                  </div>

                  <div
                    className={`max-w-[88%] sm:max-w-[80%] rounded-xl px-4 py-3.5 ${
                      isUser
                        ? 'bg-[#2B4A34] text-[#FBF6EC]'
                        : 'bg-[#FFFDF8] border border-[#D8C6A5] text-[#3E332A]'
                    }`}
                  >
                    {isUser ? (
                      <div className="space-y-2">
                        {msg.experienceMeta && (
                          <div className="text-[11px] text-[#E8D9BF] pb-2 border-b border-[#FBF6EC]/15 font-mono">
                            Rating: {msg.experienceMeta.rating}/9 · Texture: {msg.experienceMeta.texture} · Moisture: {msg.experienceMeta.moisture} · Sweetness: {msg.experienceMeta.sweetness}
                          </div>
                        )}
                        <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap">
                          {msg.text}
                        </p>
                      </div>
                    ) : (
                      <FormattedMessage text={msg.text} />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 mt-1.5 px-1 text-[11px] text-[#73604E]">
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 hover:text-[#2B4A34] cursor-pointer"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </button>

                    {isUser && msg.mode === 'experience' && (
                      <button
                        type="button"
                        onClick={() => handleLogToSentiment(msg)}
                        className="inline-flex items-center gap-1 text-[#B85D3E] hover:text-[#9C4A2E] cursor-pointer"
                      >
                        <MessageSquareHeart className="w-3 h-3" aria-hidden="true" />
                        Save to Sentiment Log
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isSending && (
            <div className="flex items-start gap-2.5 text-xs text-[#57483B] py-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#2B4A34]" aria-hidden="true" />
              <span>Preparing response…</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#F6E6DF] border border-[#B85D3E]/35 text-[#9C4A2E] text-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Composer Area */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="border-t border-[#D8C6A5] bg-[#FFFDF8] p-4 space-y-3"
        >
          {/* Mode Selector Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {MODE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = opt.id === mode;
              const activeClass =
                opt.id === 'experience'
                  ? 'bg-[#B85D3E] text-[#FBF6EC]'
                  : 'bg-[#2B4A34] text-[#FBF6EC]';
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? activeClass
                      : 'bg-[#E8D9BF] text-[#3E332A] hover:bg-[#D8C6A5]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Inline Experience Reflection Controls */}
          {mode === 'experience' && (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3 rounded-lg bg-[#F6E6DF]/60 border border-[#D8C6A5]">
              <div>
                <div className="flex items-center justify-between text-[11px] text-[#57483B] mb-1">
                  <span>Experience Rating</span>
                  <span className="font-mono tabular-nums font-semibold text-[#B85D3E]">
                    {expRating}/9
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={9}
                  step={1}
                  value={expRating}
                  onChange={(e) => setExpRating(Number(e.target.value))}
                  className="millet-slider"
                />
              </div>
              <div>
                <label htmlFor="exp-tex" className="block text-[11px] text-[#57483B] mb-1">
                  Texture
                </label>
                <select
                  id="exp-tex"
                  value={expTexture}
                  onChange={(e) => setExpTexture(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs bg-[#FFFDF8] border border-[#D8C6A5] rounded-md text-[#3E332A]"
                >
                  <option>Tender</option>
                  <option>Fluffy</option>
                  <option>Dense</option>
                  <option>Crumbly</option>
                  <option>Crisp</option>
                  <option>Chewy</option>
                </select>
              </div>
              <div>
                <label htmlFor="exp-moi" className="block text-[11px] text-[#57483B] mb-1">
                  Moisture
                </label>
                <select
                  id="exp-moi"
                  value={expMoisture}
                  onChange={(e) => setExpMoisture(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs bg-[#FFFDF8] border border-[#D8C6A5] rounded-md text-[#3E332A]"
                >
                  <option>Balanced</option>
                  <option>Very moist</option>
                  <option>Slightly dry</option>
                  <option>Dry</option>
                  <option>Gummy</option>
                </select>
              </div>
              <div>
                <label htmlFor="exp-swt" className="block text-[11px] text-[#57483B] mb-1">
                  Sweetness / Balance
                </label>
                <select
                  id="exp-swt"
                  value={expSweetness}
                  onChange={(e) => setExpSweetness(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs bg-[#FFFDF8] border border-[#D8C6A5] rounded-md text-[#3E332A]"
                >
                  <option>Just right</option>
                  <option>Too mild</option>
                  <option>Too sweet</option>
                  <option>Earthy / strong</option>
                  <option>Savory balanced</option>
                </select>
              </div>
            </div>
          )}

          <div className="flex items-end gap-2.5">
            <textarea
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={activeModeConfig.placeholder}
              className={`${inputClassName} resize-none leading-relaxed`}
              disabled={isSending}
            />
            <button
              type="submit"
              disabled={!draft.trim() || isSending}
              className={`${primaryButtonClass} h-[58px] px-4`}
              aria-label="Send message"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>

          <p className="text-[11px] text-[#73604E]">
            Press Enter to send · Shift+Enter for new line. Nutritional values suggested in chat are illustrative estimates.
          </p>
        </form>
      </section>
    </div>
  );
}
