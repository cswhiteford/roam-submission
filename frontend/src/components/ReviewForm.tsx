import { useState, type FormEvent } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCreateReview } from '@/hooks/useStays';

export function ReviewForm({ stayId }: { stayId: string }) {
  const { user } = useAuth();
  const { mutate, isPending, isError, error } = useCreateReview(stayId);
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    mutate(
      { authorName: user?.name ?? authorName, rating, comment },
      {
        onSuccess: () => {
          setComment('');
          setSubmitted(true);
          setTimeout(() => setSubmitted(false), 3000);
        },
      }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-card border border-line bg-paper p-5">
      <h3 className="font-display text-lg font-medium text-ink">Leave a review</h3>

      {!user && (
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-ink-light">Your name</span>
          <input
            type="text"
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="rounded-card border border-line bg-fog px-3 py-2 text-sm text-ink focus:border-ink"
          />
        </label>
      )}

      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-medium text-ink-light">Rating</legend>
        <div className="flex gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={rating === star}
              aria-label={`${star} star${star === 1 ? '' : 's'}`}
              onClick={() => setRating(star)}
              className={`h-9 w-9 rounded-full border font-mono text-sm transition ${
                rating >= star ? 'border-amber bg-amber text-ink' : 'border-line bg-fog text-ink-muted'
              }`}
            >
              {star}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-ink-light">Comment</span>
        <textarea
          required
          minLength={1}
          maxLength={2000}
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="How was the place, the host, the neighborhood?"
          className="rounded-card border border-line bg-fog px-3 py-2 text-sm text-ink focus:border-ink"
        />
      </label>

      {isError && (
        <p role="alert" className="text-sm text-stamp">
          {error instanceof Error ? error.message : 'Could not submit your review.'}
        </p>
      )}
      {submitted && (
        <p role="status" className="text-sm text-seaglass-dark">
          Thanks — your review is posted.
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="self-start rounded-card bg-ink px-4 py-2 text-sm font-medium text-fog transition hover:bg-ink-light disabled:opacity-60"
      >
        {isPending ? 'Posting…' : 'Post review'}
      </button>
    </form>
  );
}
