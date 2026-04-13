"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-4">出错了</h2>
        <p className="text-gray-500 mb-6">{error.message || "发生了未知错误"}</p>
        <button
          onClick={reset}
          className="px-6 py-2 bg-orange-500 text-white rounded-xl"
        >
          重试
        </button>
      </div>
    </div>
  );
}
