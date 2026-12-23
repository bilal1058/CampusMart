"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star, Loader2, CheckCircle2 } from "lucide-react";
import { submitReviewAction } from "@/app/(shop)/actions";

export function ReviewForm({
  productId,
  isAuthenticated,
}: {
  productId: string;
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (!isAuthenticated) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
        <Link
          href={`/login?next=${encodeURIComponent(`/products/${productId}`)}`}
          className="font-semibold text-campus hover:underline"
        >
          Sign in
        </Link>{" "}
        to leave a review for this product.
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    if (!body.trim()) {
      setError("Please write a short review.");
      return;
    }
    startTransition(async () => {
      const res = await submitReviewAction(productId, rating, body);
      if (res.error) {
        setError(res.error);
        return;
      }
      setBody("");
      setSuccess(true);
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <h3 className="font-semibold text-slate-900">Write a review</h3>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            className="p-0.5 focus:outline-none"
            aria-label={`Rate ${star} stars`}
          >
            <Star
              className={`h-6 w-6 transition-colors ${
                star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
              }`}
            />
          </button>
        ))}
        <span className="ml-2 text-xs text-slate-500">{rating} / 5</span>
      </div>

      <textarea
        rows={3}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Share your experience with this product or vendor..."
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20"
      />

      {error && <p className="text-xs text-rose-600">{error}</p>}
      {success && (
        <p className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
          <CheckCircle2 className="h-4 w-4" /> Review saved!
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-xl bg-campus px-5 py-2 text-sm font-medium text-white hover:bg-campus-dark disabled:opacity-60 transition-colors"
      >
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        Submit review
      </button>
    </form>
  );
}
