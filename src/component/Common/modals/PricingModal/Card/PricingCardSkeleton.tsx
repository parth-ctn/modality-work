import React from "react";

const PricingCardSkeleton: React.FC = () => {
  return (
    <div
      className="flex-1 rounded-[18px] border border-[rgba(213,213,213,0.5)]
      bg-white p-4 shadow-[4px_4px_36px_rgba(0,0,0,0.05)] animate-pulse"
    >
      {/* Header Badge */}
      <div className="mb-3 h-7 w-28 rounded-full bg-gray-200" />

      {/* Price */}
      <div className="mt-2 flex items-end gap-2">
        <div className="h-6 w-20 rounded bg-gray-200" />
        <div className="h-4 w-16 rounded bg-gray-200" />
      </div>

      {/* Billing Text */}
      <div className="mt-3 pb-4 border-b border-[#e2e2e2]">
        <div className="h-4 w-24 rounded bg-gray-200" />
      </div>

      {/* Credits Box */}
      <div className="mt-4 mb-4 flex items-center gap-3 rounded-xl border border-dashed border-[rgba(213,213,213,0.5)] bg-white px-4 py-3">
        <div className="h-6 w-6 rounded-md bg-gray-200" />
        <div className="flex flex-col gap-2">
          <div className="h-5 w-12 rounded bg-gray-200" />
          <div className="h-3 w-24 rounded bg-gray-200" />
        </div>
      </div>

      {/* Button */}
      <div className="mb-4 h-11 w-full rounded-lg bg-gray-200" />

      {/* Learn Link */}
      <div className="mx-auto h-3 w-32 rounded bg-gray-200" />
    </div>
  );
};

export default PricingCardSkeleton;
