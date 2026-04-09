// Price object
export type Price = {
  price: number;
  total_price: number;
  currency: string;
  is_benchmark: boolean;
};

// Single Plan
export type Plan = {
  plan_id: string;
  plan_name: string;
  credits: number;
  discount: number;
  number_of_project: number;
  is_guest: boolean;
  prices: Price[];
};

// Billing (monthly/yearly)
export type Billing = {
  monthly: Plan[];
  yearly: Plan[];
};

// All plans object (keyed by module)
export type AllPlan = Record<string, Billing>;

// Billing toggle type
export type BillingType = "monthly" | "yearly";

// Menu item
export type MenuItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
};

// Props
export type PricingModalProps = {
  isOpen: boolean;
};
