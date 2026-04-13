"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

interface Review {
  id: string;
  rating: number;
  content: string;
  createdAt: string;
  user: {
    id: string;
    nickname: string;
  };
}

interface ReviewsProps {
  productId: string;
}

export function Reviews({ productId }: ReviewsProps) {
  const { data: session, status } = useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [newReview, setNewReview] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // 获取评价数据
  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `/api/reviews?productId=${encodeURIComponent(productId)}&pageSize=100`
      );
      const json = await res.json();
      if (json.success) {
        setReviews(json.data.reviews);
        setTotal(json.data.total);
      }
    } catch {
      // 网络错误静默处理
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const averageRating =
    total > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  // 提交评价
  const handleSubmitReview = async () => {
    if (!newReview.trim()) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating,
          content: newReview.trim(),
        }),
      });

      const json = await res.json();

      if (json.success) {
        setNewReview("");
        setRating(5);
        await fetchReviews();
      } else {
        setSubmitError(json.error || "评价失败");
      }
    } catch {
      setSubmitError("网络错误，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  };

  const isLoggedIn = status === "authenticated";

  return (
    <div className="mt-12">
      <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-6">
        用户评价 ({total})
      </h2>

      {/* Rating Summary */}
      {total > 0 && (
        <div className="flex items-center gap-4 mb-8 p-4 bg-gray-50 rounded-xl">
          <div className="text-center">
            <p className="text-4xl font-semibold text-gray-900">{averageRating.toFixed(1)}</p>
            <div className="flex mt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <span key={star} className="text-yellow-500">
                  {star <= Math.round(averageRating) ? "\u2605" : "\u2606"}
                </span>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-1">{total} 条评价</p>
          </div>
          <div className="h-12 w-px bg-gray-300" />
          <div className="flex-1">
            <p className="text-sm text-gray-600 mb-2">评分分布</p>
            {[5, 4, 3, 2, 1].map((star) => {
              const count = reviews.filter((r) => r.rating === star).length;
              const percent = total > 0 ? (count / total) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600 w-6">{star}星</span>
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-400 rounded-full"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="text-gray-400 w-8">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Write Review - 只有已登录用户才显示 */}
      {isLoggedIn && (
        <Card className="border-0 shadow-sm rounded-xl mb-8">
          <CardContent className="p-6">
            <p className="font-medium text-gray-900 mb-3">写下你的评价</p>
            <div className="flex items-center gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="text-2xl transition-colors"
                >
                  <span
                    className={
                      star <= (hoverRating || rating)
                        ? "text-yellow-500"
                        : "text-gray-300"
                    }
                  >
                    {"\u2605"}
                  </span>
                </button>
              ))}
            </div>
            <Textarea
              placeholder="分享你的使用体验..."
              value={newReview}
              onChange={(e) => setNewReview(e.target.value)}
              className="mb-4 rounded-xl resize-none"
              rows={3}
              maxLength={1000}
            />
            {submitError && (
              <p className="text-sm text-red-500 mb-3">{submitError}</p>
            )}
            <div className="flex justify-end">
              <Button
                onClick={handleSubmitReview}
                disabled={!newReview.trim() || submitting}
                className="bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl"
              >
                {submitting ? "提交中..." : "提交评价"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      {loading && (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 rounded-full border-4 border-gray-200 border-t-orange-500 animate-spin" />
        </div>
      )}

      {!loading && total === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">暂无评价</p>
          <p className="text-gray-400 text-sm mt-1">购买后即可成为第一位评价者</p>
        </div>
      )}

      {!loading && (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id} className="border-0 shadow-sm rounded-xl">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <span className="text-lg font-medium text-gray-600">
                        {review.user.nickname[0]}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{review.user.nickname}</p>
                      <div className="flex mt-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span key={star} className="text-sm">
                            {star <= review.rating ? (
                              <span className="text-yellow-500">{"\u2605"}</span>
                            ) : (
                              <span className="text-gray-300">{"\u2606"}</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="text-sm text-gray-400">
                    {new Date(review.createdAt).toLocaleDateString("zh-CN")}
                  </span>
                </div>
                <p className="text-gray-600 leading-relaxed">{review.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
