import React from "react";
import { BILLING_URL, SCRAPPER_URL } from "../../../../../services/apiEnv";

export type PriceCurrency = "INR" | "USD" | string;

export interface PricingCardProps {
  title: string;
  price: number;
  period?: "monthly" | "yearly";
  credits: number;
  plan_id: string;
  currency: string;
  disabled: boolean
}

const PricingCard: React.FC<PricingCardProps> = React.memo(
  ({ title, price, period, credits, plan_id, currency, disabled = false }) => {
    const formattedPrice = React.useMemo(
      () =>
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency,
          minimumFractionDigits: 0,
        }).format(price),
      [price, currency]
    );

    const handleSubscribe = React.useCallback(() => {
      window.location.href = `${BILLING_URL}?plan_id=${plan_id}&renewal=${period}&currency=USD`;
    }, [plan_id, period]);

    return (
      <div
        className="
          group flex-1
          rounded-[18px]
          border border-[rgba(213,213,213,0.5)]
          bg-white
          p-3 sm:p-3.5
          shadow-[4px_4px_36px_rgba(0,0,0,0.05)]
          transition-all duration-300 ease-[cubic-bezier(.4,0,.2,1)]
          sm:hover:-translate-y-2
          sm:hover:bg-[#5d5fef]
          sm:hover:border-transparent
        "
      >
        {/* Header Badge */}
        <div className="relative inline-flex items-center justify-center rounded-full px-3 sm:px-4 py-1">
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#5d5fef] via-[#825def] to-[#5d5fef] sm:group-hover:opacity-0 transition" />
          <div className="absolute inset-0 rounded-full bg-white opacity-0 sm:group-hover:opacity-100 transition" />
          <h3 className="relative z-10 text-xs sm:text-xs font-medium text-white sm:group-hover:text-[#5d5fef] transition">
            {title}
          </h3>
        </div>

        {/* Price */}
        <div className="mt-1.5 flex flex-wrap items-end gap-1">
          <span className="text-base sm:text-lg font-semibold text-black sm:group-hover:text-white transition">
            {formattedPrice}
          </span>
          {period && (
            <span className="text-[12px] sm:text-[13px] font-medium text-[#667085] sm:group-hover:text-white/80 transition">
              {/* /{period} */}
              /mo
            </span>
          )}
        </div>

        {/* Billing Divider */}
        {period && (
          <div className="mt-1 sm:mt-2 pb-3 sm:pb-4 border-b border-[#e2e2e2] text-[12px] sm:text-[13px] font-medium text-black sm:group-hover:text-white/90 transition">
            {/* {period} */}
            Billed monthly
          </div>
        )}

        {/* Credits Box */}
        <div className="mt-3 sm:mt-3 mb-2 sm:mb-3 flex items-center gap-3 rounded-xl border border-dashed border-[rgba(213,213,213,0.5)] bg-white px-3 sm:px-4 py-2 sm:py-3">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#efeeffa1] text-[#635bff] transition-all duration-300">
            <svg
              viewBox="0 0 43 55"
              xmlns="http://www.w3.org/2000/svg"
              className="w-3 h-4"
              fill="currentColor"
            >
              <path d="M0 22.3152C9.98668e-05 7.11468 13.4128 -0.756815 22.0918 0.0573826C21.0627 2.95414 19.9431 7.63737 19.3125 13.5437C20.3999 13.0457 21.6029 12.7673 22.8691 12.7673C27.7175 12.7674 31.6482 16.8238 31.6484 21.8279C31.6482 26.8319 27.7175 30.8894 22.8691 30.8894C21.5023 30.8894 20.2081 30.5671 19.0547 29.992C19.6039 37.526 21.122 45.8325 24.1963 54.3455C19.4624 45.1167 19.1986 44.5729 17.0947 39.1443C14.9909 33.7154 12.361 22.0435 13.6758 11.4578C9.73073 13.3579 3.15648 18.244 4.73438 28.8298C5.99686 37.2984 10.695 41.7685 12.8867 42.9451C8.59103 41.1352 0.000220977 34.4753 0 22.3152Z" />
              <path d="M27.3691 1.03297C31.8225 2.46059 35.6859 5.38371 38.3447 9.33766C41.0034 13.2919 42.3053 18.0508 42.043 22.8562C41.7803 27.6615 39.969 32.2384 36.8965 35.8591C33.8244 39.4795 29.6674 41.9367 25.0869 42.8386L24.2344 38.2293C27.8191 37.5235 31.0722 35.6008 33.4766 32.7673C35.8811 29.9339 37.2983 26.3521 37.5039 22.5916C37.7091 18.8312 36.6908 15.1078 34.6104 12.0134C32.5299 8.91909 29.5065 6.63072 26.0215 5.51344L27.3691 1.03297Z" />
            </svg>
          </div>

          <div className="flex flex-col leading-tight">
            <span className="text-base sm:text-[20px] font-semibold text-[#5d5fef]">
              {credits}
            </span>
            <span className="text-[11px] sm:text-[12px] font-medium tracking-normal text-[#606066]">
              WEBMAP CREDITS
            </span>
          </div>
        </div>

        {/* Subscribe Button */}
        <button
          disabled={disabled}
          onClick={handleSubscribe}
          className="
            cursor-pointer
            relative mb-2 sm:mb-2.5 w-full
            rounded-lg
            bg-[#5D5FEF]
            py-2.5 sm:py-3
            text-sm font-semibold
            text-white
            transition-all duration-300
            sm:group-hover:bg-white
            sm:group-hover:text-[#5d5fef]
            hover:shadow-md
            overflow-hidden
            disabled:cursor-not-allowed
            disabled:bg-[#898acf]
          "
        >
          Subscribe Now

        </button>

        {/* Learn More */}
        <div className="text-center">
          <a href={`${SCRAPPER_URL}/pricing-plans?module=modality#features-table`} target="_blank" className="text-[11px] underline text-[#585858] cursor-pointer sm:group-hover:text-white transition">
            Learn about Features
          </a>
        </div>
      </div>
    );
  }
);

export default PricingCard;
