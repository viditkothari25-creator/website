import React from 'react';
import { ConsumerReview, Recipe, ResearchChatThread } from '../../types/domain';
import { ResearchAiAssistant } from './ResearchAiAssistant';
import { PageHeader } from '../ui/Primitives';

export function ResearchReportsView({
  recipes,
  chatThreads,
  onSaveChatThreads,
  onLogExperienceToReviews,
  onNotify,
}: {
  recipes: Recipe[];
  chatThreads: ResearchChatThread[];
  onSaveChatThreads: (next: ResearchChatThread[]) => void;
  onLogExperienceToReviews: (review: ConsumerReview) => void;
  onNotify: (msg: string) => void;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Chat"
        subtitle="Built-in 1-on-1 assistant for prompt-based millet recipes, sharing your baking experience, drafting notes, and open conversation."
      />

      <ResearchAiAssistant
        recipes={recipes}
        threads={chatThreads}
        onSaveThreads={onSaveChatThreads}
        onLogExperienceToReviews={onLogExperienceToReviews}
        onNotify={onNotify}
      />
    </div>
  );
}
