import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Coins,
  CreditCard,
  FilePlus2,
  FileText,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  ReceiptText,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Store,
  Users,
  UsersRound,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  demoInvoices,
  demoSearchRecords,
  formatCurrency,
  leadStages,
  monthlySummaries,
  type DashboardInvoice,
  type InvoiceStatus,
  type SearchKind,
  type SearchRecord,
} from "./dashboard-data";
import { InventoryHealth, LeadPipeline, RevenueTrend, SalesPurchaseChart } from "./dashboard-charts";

type QuickActionKind = "invoice" | "quotation" | "customer" | "product" | "expense";
type DatePreset = "6" | "12" | "custom";

interface NavItem {
  label: string;
  icon: LucideIcon;
  count?: string;
  children?: string[];
}

const navigation: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Leads & CRM", icon: UsersRound, count: "128" },
  { label: "Customers", icon: Users },
  { label: "Vendors", icon: Store },
  { label: "Sales", icon: ShoppingBag, children: ["Sales invoices", "Quotations", "Sales returns"] },
  { label: "Purchases", icon: ShoppingCart, children: ["Purchase orders", "Vendor bills"] },
  { label: "Billing & Invoices", icon: ReceiptText },
  { label: "Inventory", icon: Package },
  { label: "POS Billing", icon: CreditCard },
  { label: "Accounting", icon: Wallet },
  { label: "Reports", icon: BarChart3, children: ["Business overview", "Profit & loss"] },
  { label: "Meetings & Tasks", icon: CalendarDays },
  { label: "Settings", icon: Settings },
];

const metricCards: {
  title: string;
  value: string;
  change: string;
  changeClass: string;
  className: string;
  icon: LucideIcon;
  points: string;
  destination: string;
  description: string;
}[] = [
  { title: "Total Sales", value: "₹8,42,500", change: "↑ 12.8% vs last month", changeClass: "metric-change-positive", className: "metric-sales", icon: Coins, points: "0,20 10,17 20,18 31,9 43,13 55,4 63,6", destination: "Sales", description: "Demo sales snapshot · up 12.8%" },
  { title: "Total Purchases", value: "₹4,18,200", change: "↑ 5.2% vs last month", changeClass: "metric-change-positive", className: "metric-purchases", icon: ShoppingCart, points: "0,18 10,14 20,19 31,11 42,14 53,7 63,5", destination: "Purchases", description: "Demo purchase snapshot · up 5.2%" },
  { title: "Net Profit", value: "₹2,36,800", change: "↑ 18.4% vs last month", changeClass: "metric-change-positive", className: "metric-profit", icon: BarChart3, points: "0,18 10,19 20,11 30,14 41,8 53,10 63,3", destination: "Reports", description: "Demo profit snapshot · up 18.4%" },
  { title: "Total Leads", value: "128", change: "+24 new leads", changeClass: "metric-change-positive", className: "metric-leads", icon: UsersRound, points: "0,18 10,13 21,16 31,9 42,13 53,5 63,7", destination: "Leads & CRM", description: "128 demo leads · 24 new" },
  { title: "Outstanding", value: "₹84,500", change: "8 overdue invoices", changeClass: "", className: "metric-outstanding", icon: CreditCard, points: "0,18 11,16 21,19 32,9 42,13 53,5 63,9", destination: "Billing & Invoices", description: "₹84,500 in demo outstanding payments" },
  { title: "Meetings Today", value: "6", change: "2 completed", changeClass: "", className: "metric-meetings", icon: CalendarCheck, points: "0,18 10,13 20,16 31,10 42,12 53,5 63,7", destination: "Meetings & Tasks", description: "6 demo meetings today · 2 completed" },
];

const actionDetails: Record<QuickActionKind, { title: string; description: string; nameLabel: string; namePlaceholder: string; amountLabel?: string; detailLabel?: string; detailPlaceholder?: string; submit: string }> = {
  invoice: { title: "New invoice", description: "Create a temporary draft in this dashboard preview.", nameLabel: "Customer name", namePlaceholder: "Choose or enter a customer", amountLabel: "Invoice amount (₹)", detailLabel: "Due date", detailPlaceholder: "YYYY-MM-DD", submit: "Save draft invoice" },
  quotation: { title: "New quotation", description: "Add a sample quotation to this preview session.", nameLabel: "Customer name", namePlaceholder: "Enter a customer name", amountLabel: "Quotation amount (₹)", detailLabel: "Valid until", detailPlaceholder: "YYYY-MM-DD", submit: "Save quotation" },
  customer: { title: "Add customer", description: "Add a customer name to the searchable demo records.", nameLabel: "Customer name", namePlaceholder: "Business or customer name", detailLabel: "Mobile number", detailPlaceholder: "+91 98765 43210", submit: "Add customer" },
  product: { title: "Add product", description: "Add a product name to the searchable demo records.", nameLabel: "Product name", namePlaceholder: "Product or service name", amountLabel: "Unit price (₹)", submit: "Add product" },
  expense: { title: "Record expense", description: "Record a sample expense in this preview session.", nameLabel: "Expense description", namePlaceholder: "What was this expense for?", amountLabel: "Expense amount (₹)", detailLabel: "Category", detailPlaceholder: "e.g. Travel, office, supplies", submit: "Record expense" },
};

const kindModule: Record<Exclude<SearchKind, "invoice">, string> = {
  customer: "Customers",
  vendor: "Vendors",
  product: "Inventory",
  lead: "Leads & CRM",
};

const kindIcon: Record<SearchKind, LucideIcon> = {
  invoice: ReceiptText,
  customer: Users,
  vendor: Store,
  product: Package,
  lead: UsersRound,
};

function greetingForNow(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function MetricCard({
  title,
  value,
  change,
  changeClass,
  className,
  icon: Icon,
  points,
  description,
  onClick,
}: (typeof metricCards)[number] & { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      className={`dashboard-kpi ${className}`}
      title={description}
      aria-label={`${title}: ${value}. ${description}. Open ${className.replace("metric-", "")}`}
      onClick={onClick}
    >
      <div className="metric-icon-row">
        <span className="metric-icon-wrap" aria-hidden="true"><Icon /></span>
        <ArrowUpRight className="metric-arrow" aria-hidden="true" />
      </div>
      <span className="metric-label">{title}</span>
      <span className="metric-value">{value}</span>
      <span className="metric-foot">
        <span className={`metric-change ${changeClass}`}>{change}</span>
        <svg className="metric-sparkline" viewBox="0 0 63 24" preserveAspectRatio="none" aria-hidden="true"><polyline points={points} /></svg>
      </span>
    </Button>
  );
}

function QuickActionDialog({
  action,
  onClose,
  onSave,
}: {
  action: QuickActionKind;
  onClose: () => void;
  onSave: (action: QuickActionKind, name: string, amount: number, detail: string) => void;
}) {
  const details = actionDetails[action];
  const [error, setError] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const rawAmount = String(form.get("amount") ?? "").trim();
    const amount = rawAmount ? Number(rawAmount) : 0;
    const detail = String(form.get("detail") ?? "").trim();

    if (!name) {
      setError(action === "customer" ? "Enter the customer name." : "Enter a name or description.");
      return;
    }
    if (details.amountLabel && (!Number.isFinite(amount) || amount <= 0)) {
      setError("Enter an amount greater than zero.");
      return;
    }

    onSave(action, name, amount, detail);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="dialog-content">
        <DialogHeader>
          <DialogTitle>{details.title}</DialogTitle>
          <DialogDescription>{details.description}</DialogDescription>
        </DialogHeader>
        <form className="dialog-form" onSubmit={submit} noValidate>
          <div className="dialog-field">
            <Label htmlFor="action-name">{details.nameLabel}</Label>
            <Input id="action-name" name="name" autoComplete="off" placeholder={details.namePlaceholder} aria-describedby={error ? "action-error" : undefined} />
          </div>
          {details.amountLabel && (
            <div className="dialog-field">
              <Label htmlFor="action-amount">{details.amountLabel}</Label>
              <Input id="action-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" />
            </div>
          )}
          {details.detailLabel && (
            <div className="dialog-field">
              <Label htmlFor="action-detail">{details.detailLabel}</Label>
              <Input id="action-detail" name="detail" autoComplete="off" placeholder={details.detailPlaceholder} />
            </div>
          )}
          <p className="dialog-note">This is a temporary dashboard demo. Nothing is sent or saved to a live business account.</p>
          {error && <p className="dialog-error" id="action-error" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="dialog-submit"><Check />{details.submit}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function InvoiceDetailsDialog({ invoice, onClose }: { invoice: DashboardInvoice; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="dialog-content">
        <DialogHeader>
          <DialogTitle>{invoice.id}</DialogTitle>
          <DialogDescription>Invoice preview · sample transaction</DialogDescription>
        </DialogHeader>
        <div className="invoice-detail-summary">
          <div>
            <div className="metric-label">Invoice total</div>
            <div className="invoice-detail-amount">{formatCurrency(invoice.amount)}</div>
          </div>
          <InvoiceStatusBadge status={invoice.status} />
        </div>
        <div className="invoice-detail-meta">
          <div>Customer: <strong>{invoice.customer}</strong></div>
          <div>Record type: <strong>{invoice.status === "Draft" ? "Temporary draft" : "Demo invoice"}</strong></div>
        </div>
        <p className="dialog-note">PDF creation, payment collection, and message delivery are not connected in this dashboard preview.</p>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const statusClass = status.toLowerCase().replaceAll(" ", "-");
  return <span className={`invoice-status invoice-status--${statusClass}`}>{status}</span>;
}

function InvoiceTable({ invoices, onInvoiceSelect, onViewAll }: { invoices: DashboardInvoice[]; onInvoiceSelect: (invoice: DashboardInvoice) => void; onViewAll: () => void }) {
  return (
    <section className="dashboard-panel operations-panel">
      <div className="panel-header">
        <div className="panel-title-wrap">
          <span className="panel-icon" aria-hidden="true"><FileText /></span>
          <div>
            <h2 className="panel-title">Recent Invoices</h2>
            <p className="panel-subtitle">Latest demo billing transactions</p>
          </div>
        </div>
        <Button variant="ghost" className="panel-action" onClick={onViewAll}>View all <ArrowRight /></Button>
      </div>
      <div className="invoice-table-wrap">
        <table className="invoice-table">
          <thead>
            <tr><th scope="col">Invoice</th><th scope="col">Customer</th><th scope="col">Amount</th><th scope="col">Status</th></tr>
          </thead>
          <tbody>
            {invoices.slice(0, 5).map((invoice) => (
              <tr key={invoice.id}>
                <td><Button variant="ghost" className="invoice-number-button" onClick={() => onInvoiceSelect(invoice)}>{invoice.id}</Button></td>
                <td className="invoice-customer">{invoice.customer}</td>
                <td>{formatCurrency(invoice.amount)}</td>
                <td><InvoiceStatusBadge status={invoice.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function MeetingsPanel({ onCalendar }: { onCalendar: () => void }) {
  return (
    <section className="dashboard-panel operations-panel">
      <div className="panel-header">
        <div className="panel-title-wrap">
          <span className="panel-icon" aria-hidden="true"><CalendarDays /></span>
          <div>
            <h2 className="panel-title">Today's Meetings</h2>
            <p className="panel-subtitle">6 scheduled · 2 completed</p>
          </div>
        </div>
        <Button variant="ghost" className="panel-action" onClick={onCalendar}>View calendar <ArrowRight /></Button>
      </div>
      <div className="meeting-list">
        {[
          { time: "10:30 AM", title: "Client Demo", company: "Sri Traders" },
          { time: "12:00 PM", title: "Sales Follow-up", company: "Meera Textiles" },
          { time: "02:30 PM", title: "Proposal Discussion", company: "Green Retail" },
        ].map((meeting) => (
          <div className="meeting-row" key={meeting.time}>
            <span className="meeting-timeline-dot" aria-hidden="true" />
            <span className="meeting-time">{meeting.time}</span>
            <div className="meeting-details">
              <div className="meeting-title">{meeting.title}</div>
              <div className="meeting-company">{meeting.company}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function SearchBox({
  records,
  invoices,
  onSelect,
}: {
  records: SearchRecord[];
  invoices: DashboardInvoice[];
  onSelect: (record: { name: string; kind: SearchKind; detail: string }) => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const searchItems = useMemo(() => {
    const invoiceItems = invoices.map((invoice) => ({ name: invoice.id, kind: "invoice" as const, detail: `${invoice.customer} · ${formatCurrency(invoice.amount)}` }));
    return [...records, ...invoiceItems];
  }, [records, invoices]);
  const matches = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return [];
    return searchItems.filter((record) => `${record.name} ${record.detail} ${record.kind}`.toLocaleLowerCase().includes(normalized)).slice(0, 7);
  }, [query, searchItems]);

  return (
    <div className="topbar-search-wrap">
      <Search className="topbar-search-icon" aria-hidden="true" />
      <Input
        className="topbar-search"
        type="search"
        value={query}
        onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
        placeholder="Search customers, invoices, products…"
        aria-label="Search demo customers, vendors, products, invoices, and leads"
        aria-expanded={open}
        aria-controls="dashboard-search-results"
        autoComplete="off"
      />
      {open && (
        <div className="topbar-search-results" id="dashboard-search-results" role="listbox" aria-label="Search results">
          {!query.trim() ? (
            <div className="search-empty">Search sample customers, vendors, products, invoices, or leads.</div>
          ) : matches.length === 0 ? (
            <div className="search-empty">No demo records match “{query}”.</div>
          ) : (
            <>
              <div className="search-result-heading">DEMO RECORDS</div>
              {matches.map((record) => {
                const Icon = kindIcon[record.kind];
                return (
                  <Button
                    key={`${record.kind}-${record.name}`}
                    type="button"
                    variant="ghost"
                    role="option"
                    aria-selected="false"
                    className="search-result-button"
                    onClick={() => { onSelect(record); setQuery(""); setOpen(false); }}
                  >
                    <span className="search-result-icon"><Icon size={15} /></span>
                    <span className="search-result-main"><span className="search-result-name">{record.name}</span><span className="search-result-detail">{record.detail}</span></span>
                    <ArrowRight size={13} />
                  </Button>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function DashboardHeader({
  invoices,
  records,
  dateLabel,
  onDateChange,
  onCustomDate,
  onCreateInvoice,
  onHelp,
  onSelectSearch,
  onMenuClick,
  activity,
}: {
  invoices: DashboardInvoice[];
  records: SearchRecord[];
  dateLabel: string;
  onDateChange: (preset: Exclude<DatePreset, "custom">) => void;
  onCustomDate: () => void;
  onCreateInvoice: () => void;
  onHelp: () => void;
  onSelectSearch: (record: { name: string; kind: SearchKind; detail: string }) => void;
  onMenuClick: () => void;
  activity: string[];
}) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [noticeSeen, setNoticeSeen] = useState(false);
  const currentDate = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());

  return (
    <header className="dashboard-topbar">
      <div className="topbar-intro">
        <Button variant="ghost" size="icon" className="mobile-menu-button" aria-label="Open navigation" onClick={onMenuClick}><Menu /></Button>
        <div>
          <h1 className="topbar-title">{greetingForNow()}, Jordan <span aria-hidden="true">👋</span></h1>
          <p className="topbar-subtitle">Here’s what’s happening with your business today · {currentDate}</p>
        </div>
      </div>
      <div className="topbar-actions">
        <SearchBox records={records} invoices={invoices} onSelect={onSelectSearch} />
        <div className="topbar-action-group">
          <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="topbar-icon-button" aria-label="Notifications" onClick={() => setNoticeSeen(true)}>
                <Bell />{!noticeSeen && <span className="notification-dot" />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-64">
              <DropdownMenuLabel>Recent activity</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {activity.slice(0, 3).length > 0 ? activity.slice(0, 3).map((item, index) => <DropdownMenuItem key={`${item}-${index}`}><Check />{item}</DropdownMenuItem>) : <DropdownMenuItem disabled><CalendarCheck />2 meetings completed today</DropdownMenuItem>}
              <DropdownMenuItem disabled><ReceiptText />8 invoices are overdue in this demo</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="icon" className="topbar-icon-button help-button" aria-label="Help and support" onClick={onHelp}><CircleHelp /></Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="topbar-date-button"><CalendarDays />{dateLabel}<ChevronDown /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Dashboard date range</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => onDateChange("6")}>Last 6 months</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onDateChange("12")}>Last 12 months</DropdownMenuItem>
              <DropdownMenuItem onSelect={onCustomDate}>Custom date range…</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="topbar-create-button"><Plus />Create invoice<ChevronDown /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onCreateInvoice}><FilePlus2 />New invoice</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => toast.info("Use Quick Actions below to create a demo quotation.")}><ClipboardList />New quotation</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

function Sidebar({
  activeModule,
  collapsed,
  mobileOpen,
  onCollapse,
  onModuleSelect,
  onMobileClose,
}: {
  activeModule: string;
  collapsed: boolean;
  mobileOpen: boolean;
  onCollapse: () => void;
  onModuleSelect: (module: string) => void;
  onMobileClose: () => void;
}) {
  const [expanded, setExpanded] = useState<string[]>([]);
  const toggleGroup = (label: string) => setExpanded((current) => current.includes(label) ? current.filter((item) => item !== label) : [...current, label]);

  return (
    <>
      {mobileOpen && <Button variant="ghost" className="sidebar-scrim" aria-label="Close navigation" onClick={onMobileClose}><X className="sr-only" /></Button>}
      <aside className={`app-sidebar ${mobileOpen ? "mobile-open" : ""}`} aria-label="Main navigation">
        <div className="sidebar-brand-row">
          <div className="brand-lockup">
            <span className="brand-mark" aria-hidden="true">Y</span>
            <div className="brand-copy"><div className="brand-name">Yaglob</div><div className="brand-subtitle">Business Suite</div></div>
          </div>
          <Button variant="ghost" size="icon" className="sidebar-collapse-button" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={onCollapse}>
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </Button>
        </div>

        <div className="org-switcher">
          <span className="org-avatar"><Building2 size={16} /></span>
          <div className="org-copy"><div className="org-name">Sri Traders</div><span className="org-subtitle">Main organization</span></div>
          <ChevronDown size={15} className="ml-auto text-muted-foreground" />
        </div>

        <nav className="sidebar-nav" aria-label="Business modules">
          <div className="sidebar-nav-label">Workspace</div>
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.label;
            const isExpanded = expanded.includes(item.label);
            return (
              <div key={item.label}>
                <div className="side-nav-row">
                  <Button
                    type="button"
                    variant="ghost"
                    className="side-nav-item"
                    data-active={isActive}
                    aria-current={isActive ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
                    onClick={() => { onModuleSelect(item.label); onMobileClose(); }}
                  >
                    <Icon />
                    <span className="side-nav-label">{item.label}</span>
                    {item.count && <span className="side-nav-count">{item.count}</span>}
                  </Button>
                  {item.children && !collapsed && (
                    <Button variant="ghost" size="icon" className="side-nav-toggle" aria-label={`${isExpanded ? "Hide" : "Show"} ${item.label} sections`} aria-expanded={isExpanded} onClick={() => toggleGroup(item.label)}>
                      <ChevronDown className={isExpanded ? "rotate-180 transition-transform" : "transition-transform"} />
                    </Button>
                  )}
                </div>
                {item.children && isExpanded && !collapsed && (
                  <div className="side-nav-children">
                    {item.children.map((child) => <Button key={child} variant="ghost" className="side-nav-child" onClick={() => { onModuleSelect(child); onMobileClose(); }}>{child}</Button>)}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="plan-card">
            <span aria-hidden="true">♛</span>
            <div className="plan-copy"><div className="plan-name">Professional Plan</div><div className="plan-note">Demo workspace</div></div>
          </div>
          <DropdownMenu>
            <div className="sidebar-profile">
              <span className="profile-avatar">JE</span>
              <div className="profile-copy"><div className="profile-name">Jordan Ellis</div><div className="profile-role">Business Admin</div></div>
              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="profile-menu-trigger" aria-label="Profile options"><MoreHorizontal /></Button></DropdownMenuTrigger>
            </div>
            <DropdownMenuContent align="end" side="top">
              <DropdownMenuLabel>Jordan Ellis</DropdownMenuLabel>
              <DropdownMenuItem onSelect={() => onModuleSelect("Settings")}><Settings />Profile settings</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
    </>
  );
}

function ModulePlaceholder({ module, onBack }: { module: string; onBack: () => void }) {
  return (
    <div className="module-placeholder">
      <div className="module-placeholder-inner">
        <span className="module-placeholder-mark"><LayoutDashboard /></span>
        <p className="demo-pill">Dashboard preview</p>
        <h2 className="module-placeholder-title">{module}</h2>
        <p className="module-placeholder-copy">This business area is not included in the current dashboard demo. Its navigation is ready, but its full workflow is still to be built.</p>
        <Button className="module-return-button" onClick={onBack}><ArrowRight className="rotate-180" />Back to dashboard</Button>
      </div>
    </div>
  );
}

export function Dashboard() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeModule, setActiveModule] = useState("Dashboard");
  const [datePreset, setDatePreset] = useState<DatePreset>("6");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [customRangeOpen, setCustomRangeOpen] = useState(false);
  const [customRangeError, setCustomRangeError] = useState("");
  const [quickAction, setQuickAction] = useState<QuickActionKind | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [invoiceDetails, setInvoiceDetails] = useState<DashboardInvoice | null>(null);
  const [invoices, setInvoices] = useState<DashboardInvoice[]>(demoInvoices);
  const [records, setRecords] = useState<SearchRecord[]>(demoSearchRecords);
  const [activity, setActivity] = useState<string[]>([]);

  const chartData = useMemo(() => {
    if (datePreset === "6") return monthlySummaries.slice(-6);
    if (datePreset === "12") return monthlySummaries;
    const startKey = customStart.slice(0, 7);
    const endKey = customEnd.slice(0, 7);
    return monthlySummaries.filter((month) => (!startKey || month.monthKey >= startKey) && (!endKey || month.monthKey <= endKey));
  }, [datePreset, customEnd, customStart]);

  const dateLabel = datePreset === "6" ? "Last 6 months" : datePreset === "12" ? "Last 12 months" : "Custom range";

  const selectModule = (module: string) => {
    setActiveModule(module);
    setMobileOpen(false);
  };

  const selectSearchResult = (record: { name: string; kind: SearchKind; detail: string }) => {
    if (record.kind === "invoice") {
      const invoice = invoices.find((item) => item.id === record.name);
      if (invoice) setInvoiceDetails(invoice);
      return;
    }
    selectModule(kindModule[record.kind]);
  };

  const saveQuickAction = (action: QuickActionKind, name: string, amount: number, detail: string) => {
    if (action === "invoice") {
      const nextNumber = 1043 + Math.max(0, invoices.length - demoInvoices.length);
      const invoice: DashboardInvoice = { id: `INV-${nextNumber}`, customer: name, amount, status: "Draft" };
      setInvoices((current) => [invoice, ...current]);
      setActivity((current) => [`Draft ${invoice.id} created for ${name}`, ...current]);
      toast.success(`${invoice.id} added to this preview as a draft.`);
      return;
    }

    if (action === "customer") {
      setRecords((current) => [{ name, kind: "customer", detail: detail ? `Customer · ${detail}` : "Customer · Added in this preview" }, ...current]);
    }
    if (action === "product") {
      setRecords((current) => [{ name, kind: "product", detail: `Product · ${formatCurrency(amount)} demo price` }, ...current]);
    }

    const savedLabel = action === "quotation" ? `Quotation for ${name}` : action === "expense" ? `${name} expense` : `Customer ${name}`;
    setActivity((current) => [`${savedLabel} recorded in this preview`, ...current]);
    toast.success(`${savedLabel} added to this preview. Changes are temporary.`);
  };

  const applyCustomDateRange = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!customStart || !customEnd) {
      setCustomRangeError("Choose both a start date and an end date.");
      return;
    }
    if (customStart > customEnd) {
      setCustomRangeError("The start date must be before the end date.");
      return;
    }
    setCustomRangeError("");
    setDatePreset("custom");
    setCustomRangeOpen(false);
  };

  const openAction = (action: QuickActionKind) => setQuickAction(action);
  const meetingsCount = 6;

  return (
    <div className="app-shell" data-collapsed={collapsed ? "true" : "false"}>
      <Sidebar
        activeModule={activeModule}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCollapse={() => setCollapsed((value) => !value)}
        onModuleSelect={selectModule}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="dashboard-main">
        <DashboardHeader
          invoices={invoices}
          records={records}
          dateLabel={dateLabel}
          onDateChange={setDatePreset}
          onCustomDate={() => { setCustomRangeError(""); setCustomRangeOpen(true); }}
          onCreateInvoice={() => openAction("invoice")}
          onHelp={() => setHelpOpen(true)}
          onSelectSearch={selectSearchResult}
          onMenuClick={() => setMobileOpen(true)}
          activity={activity}
        />

        {activeModule === "Dashboard" ? (
          <main className="dashboard-body dashboard-enter">
            <div className="dashboard-context-row">
              <p className="dashboard-context-title">Sri Traders · Business overview</p>
              <span className="demo-pill">Demo data</span>
            </div>

            <section className="metric-grid" aria-label="Business metrics">
              {metricCards.map((metric) => (
                <MetricCard key={metric.title} {...metric} onClick={() => selectModule(metric.destination)} />
              ))}
            </section>

            <section className="analytics-grid" aria-label="Business analytics">
              <SalesPurchaseChart data={chartData} periodLabel={dateLabel} />
              <LeadPipeline onStageSelect={(stage) => selectModule(`Leads · ${stage}`)} />
              <RevenueTrend data={chartData} periodLabel={dateLabel} />
            </section>

            <section className="operations-grid" aria-label="Business operations overview">
              <InvoiceTable invoices={invoices} onInvoiceSelect={setInvoiceDetails} onViewAll={() => selectModule("Billing & Invoices")} />
              <InventoryHealth onFilterSelect={(category) => selectModule(category === "Inventory" ? "Inventory" : `Inventory · ${category}`)} />
              <MeetingsPanel onCalendar={() => selectModule("Meetings & Tasks")} />
            </section>

            <section className="quick-actions-panel" aria-label="Quick actions">
              <div className="quick-actions-title"><ArrowDownRight />Quick Actions</div>
              <Button variant="ghost" className="quick-action-button quick-action-invoice" onClick={() => openAction("invoice")}><span className="quick-action-icon"><FilePlus2 /></span>New invoice</Button>
              <Button variant="ghost" className="quick-action-button quick-action-quotation" onClick={() => openAction("quotation")}><span className="quick-action-icon"><ClipboardList /></span>New quotation</Button>
              <Button variant="ghost" className="quick-action-button quick-action-customer" onClick={() => openAction("customer")}><span className="quick-action-icon"><Users /></span>Add customer</Button>
              <Button variant="ghost" className="quick-action-button quick-action-product" onClick={() => openAction("product")}><span className="quick-action-icon"><Package /></span>Add product</Button>
              <Button variant="ghost" className="quick-action-button quick-action-expense" onClick={() => openAction("expense")}><span className="quick-action-icon"><CreditCard /></span>Record expense</Button>
              <Button variant="ghost" className="quick-action-button quick-action-report" onClick={() => selectModule("Reports")}><span className="quick-action-icon"><BarChart3 /></span>View reports</Button>
            </section>
          </main>
        ) : (
          <ModulePlaceholder module={activeModule} onBack={() => setActiveModule("Dashboard")} />
        )}
      </div>

      {quickAction && <QuickActionDialog key={quickAction} action={quickAction} onClose={() => setQuickAction(null)} onSave={saveQuickAction} />}
      {invoiceDetails && <InvoiceDetailsDialog invoice={invoiceDetails} onClose={() => setInvoiceDetails(null)} />}

      <Dialog open={customRangeOpen} onOpenChange={setCustomRangeOpen}>
        <DialogContent className="dialog-content">
          <DialogHeader>
            <DialogTitle>Custom date range</DialogTitle>
            <DialogDescription>Filter the charts using the included monthly demo records.</DialogDescription>
          </DialogHeader>
          <form className="dialog-form" onSubmit={applyCustomDateRange}>
            <div className="dialog-field"><Label htmlFor="range-start">Start date</Label><Input id="range-start" name="start" type="date" value={customStart} onChange={(event) => setCustomStart(event.target.value)} /></div>
            <div className="dialog-field"><Label htmlFor="range-end">End date</Label><Input id="range-end" name="end" type="date" value={customEnd} onChange={(event) => setCustomEnd(event.target.value)} /></div>
            <p className="dialog-note">Only months with sample data will appear in the charts.</p>
            {customRangeError && <p className="dialog-error" role="alert">{customRangeError}</p>}
            <DialogFooter><Button type="button" variant="outline" onClick={() => setCustomRangeOpen(false)}>Cancel</Button><Button type="submit" className="dialog-submit">Apply range</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="dialog-content">
          <DialogHeader>
            <DialogTitle>Yaglob dashboard preview</DialogTitle>
            <DialogDescription>This page uses sample records so you can explore the layout and controls.</DialogDescription>
          </DialogHeader>
          <p className="dialog-note">Invoices, search additions, and other quick actions are temporary in this preview. No payment, PDF, WhatsApp, or business-account service is connected.</p>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setHelpOpen(false)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}