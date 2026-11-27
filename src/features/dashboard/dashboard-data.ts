export type InvoiceStatus = "Paid" | "Unpaid" | "Partially paid" | "Overdue" | "Draft";

export interface DashboardInvoice {
  id: string;
  customer: string;
  amount: number;
  status: InvoiceStatus;
}

export type SearchKind = "invoice" | "customer" | "vendor" | "product" | "lead";

export interface SearchRecord {
  name: string;
  kind: Exclude<SearchKind, "invoice">;
  detail: string;
}

export interface MonthSummary {
  month: string;
  monthKey: string;
  sales: number;
  purchases: number;
  profit: number;
}

export const demoInvoices: DashboardInvoice[] = [
  { id: "INV-1042", customer: "Sri Traders", amount: 24500, status: "Paid" },
  { id: "INV-1041", customer: "Meera Textiles", amount: 18200, status: "Unpaid" },
  { id: "INV-1040", customer: "Green Retail", amount: 12800, status: "Partially paid" },
  { id: "INV-1039", customer: "Ocean Mart", amount: 36000, status: "Overdue" },
  { id: "INV-1038", customer: "Aruna Stores", amount: 15750, status: "Draft" },
];

export const demoSearchRecords: SearchRecord[] = [
  { name: "Sri Traders", kind: "customer", detail: "Customer · Bengaluru" },
  { name: "Meera Textiles", kind: "customer", detail: "Customer · Chennai" },
  { name: "Green Retail", kind: "customer", detail: "Customer · Hyderabad" },
  { name: "Ocean Mart", kind: "customer", detail: "Customer · Mumbai" },
  { name: "Aruna Stores", kind: "customer", detail: "Customer · Pune" },
  { name: "Narmada Wholesale", kind: "vendor", detail: "Vendor · Ahmedabad" },
  { name: "Kaveri Packaging", kind: "vendor", detail: "Vendor · Bengaluru" },
  { name: "Premium Cotton Shirt", kind: "product", detail: "Product · 42 in stock" },
  { name: "Retail onboarding", kind: "lead", detail: "Lead · Qualified" },
  { name: "Aster Foods enquiry", kind: "lead", detail: "Lead · Contacted" },
];

export const monthlySummaries: MonthSummary[] = [
  { month: "Dec", monthKey: "2025-12", sales: 4.1, purchases: 2.2, profit: 1.2 },
  { month: "Jan", monthKey: "2026-01", sales: 4.4, purchases: 2.5, profit: 1.3 },
  { month: "Feb", monthKey: "2026-02", sales: 4.8, purchases: 2.7, profit: 1.5 },
  { month: "Mar", monthKey: "2026-03", sales: 5.1, purchases: 2.8, profit: 1.6 },
  { month: "Apr", monthKey: "2026-04", sales: 5.4, purchases: 3.0, profit: 1.7 },
  { month: "May", monthKey: "2026-05", sales: 5.8, purchases: 3.1, profit: 1.9 },
  { month: "Jun", monthKey: "2026-06", sales: 6.2, purchases: 3.2, profit: 2.0 },
  { month: "Jul", monthKey: "2026-07", sales: 6.8, purchases: 3.5, profit: 2.1 },
  { month: "Aug", monthKey: "2026-08", sales: 7.2, purchases: 3.7, profit: 2.3 },
  { month: "Sep", monthKey: "2026-09", sales: 7.7, purchases: 3.9, profit: 2.5 },
  { month: "Oct", monthKey: "2026-10", sales: 8.0, purchases: 4.0, profit: 2.6 },
  { month: "Nov", monthKey: "2026-11", sales: 8.4, purchases: 4.2, profit: 2.4 },
];

export const leadStages = [
  { name: "New Leads", count: 48, color: "var(--color-profit)", colorStart: "var(--brand-start)" },
  { name: "Contacted", count: 32, color: "var(--color-purchases)", colorStart: "var(--pipeline-contacted)" },
  { name: "Qualified", count: 24, color: "var(--color-sales)", colorStart: "var(--pipeline-qualified)" },
  { name: "Proposal Sent", count: 16, color: "var(--color-leads)", colorStart: "var(--pipeline-proposal)" },
  { name: "Won / Closed", count: 8, color: "var(--pipeline-won)", colorStart: "var(--pipeline-won)" },
] as const;

export const stockCategories = [
  { name: "In Stock", value: 982, color: "var(--color-stock)" },
  { name: "Low Stock", value: 176, color: "var(--color-stock-low)" },
  { name: "Out of Stock", value: 90, color: "var(--color-stock-empty)" },
];

export const demoMeetings = [
  { time: "10:30 AM", title: "Client Demo", company: "Sri Traders", status: "Upcoming" },
  { time: "12:00 PM", title: "Sales Follow-up", company: "Meera Textiles", status: "Upcoming" },
  { time: "02:30 PM", title: "Proposal Discussion", company: "Green Retail", status: "Upcoming" },
  { time: "04:00 PM", title: "Quarterly Review", company: "Ocean Mart", status: "Upcoming" },
  { time: "04:45 PM", title: "Order Planning", company: "Aruna Stores", status: "Completed" },
  { time: "05:15 PM", title: "Partner Check-in", company: "Kaveri Packaging", status: "Completed" },
];

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatLakhs(amount: number): string {
  return `₹${amount.toFixed(1)}L`;
}