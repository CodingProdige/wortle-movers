"use client";

import { useEffect, useState } from "react";
import * as LucideIcons from "lucide-react";
import type { ComponentType, SVGProps } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { defaultPricingConfig, PricingConfig, PricingFlow, PricingOption, PricingStep } from "@/lib/default-pricing";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const legacyIconAliases: Record<string, string> = {
  home: "Home",
  building: "Building2",
  box: "Package",
  couch: "Sofa",
  appliance: "Refrigerator",
  desk: "Armchair",
  chair: "Armchair",
  team: "Users",
  pin: "MapPin",
};

const lucideIconMap = LucideIcons as unknown as Record<string, IconComponent | undefined>;
const isIconComponent = (value: unknown): value is IconComponent =>
  value !== null && value !== undefined && (typeof value === "function" || (typeof value === "object" && "$$typeof" in value));

const lucideIconNames = Object.keys(lucideIconMap)
  .filter((name) => /^[A-Z]/.test(name) && !name.startsWith("Lucide") && !name.endsWith("Icon") && isIconComponent(lucideIconMap[name]))
  .sort((a, b) => a.localeCompare(b));

const popularIconNames = [
  "House",
  "Home",
  "Truck",
  "Package",
  "Boxes",
  "Sofa",
  "Armchair",
  "BedDouble",
  "Refrigerator",
  "LampFloor",
  "Building2",
  "Warehouse",
  "MapPin",
  "Route",
  "Users",
  "UserRound",
  "ShieldCheck",
  "CalendarDays",
  "Clock",
  "WalletCards",
  "CreditCard",
  "BadgeCheck",
  "CircleCheck",
  "CirclePlus",
].filter((name) => lucideIconNames.includes(name));

function friendlyIconName(name: string) {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
}

function resolveIconName(icon?: string) {
  if (!icon) return "";
  return legacyIconAliases[icon] || icon;
}

function getIconComponent(icon?: string) {
  const iconName = resolveIconName(icon);
  return iconName ? lucideIconMap[iconName] : undefined;
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function cloneConfig(config: PricingConfig) {
  return JSON.parse(JSON.stringify(config)) as PricingConfig;
}

function formatPriceInput(price: number | null) {
  return price === null ? "" : String(price);
}

function parsePriceInput(value: string) {
  if (value.trim() === "") return null;
  const amount = Number(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

function defaultOption(step: PricingStep): PricingOption {
  return {
    id: makeId("option"),
    title: "New option",
    subtitle: "",
    description: "",
    price: step.type === "single-select" ? 0 : 0,
    priceMode: step.type === "single-select" ? "base" : "add",
    icon: "",
  };
}

function defaultExtra(): PricingOption {
  return {
    id: makeId("extra"),
    title: "New extra",
    subtitle: "",
    description: "",
    price: 0,
    priceMode: "add",
    icon: "",
  };
}

function defaultStep(flowId: string): PricingStep {
  return {
    id: makeId("step"),
    title: "Details options",
    description: `Shown on the ${flowId} details page.`,
    type: "single-select",
    options: [
      {
        id: makeId("option"),
        title: "New option",
        subtitle: "",
        description: "",
        price: 0,
        priceMode: "base",
        icon: "Package",
      },
    ],
  };
}

function defaultFlow(): PricingFlow {
  const id = makeId("flow");

  return {
    id,
    title: "New Move Flow",
    description: "Describe this move type",
    icon: "Package",
    steps: [defaultStep(id)],
  };
}

function IconPreview({ icon }: { icon?: string }) {
  const iconName = resolveIconName(icon);
  const Icon = getIconComponent(icon);

  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-[0.55rem] border border-[#E5E7EB] bg-white text-[#FF7900]" title={iconName || "No icon"}>
      {Icon ? <Icon className="h-5 w-5" aria-hidden="true" /> : <span className="text-[0.7rem] font-black text-[#8A93A3]">None</span>}
    </span>
  );
}

function IconPackSelector({
  icon,
  search,
  onSearchChange,
  onChange,
}: {
  icon?: string;
  search: string;
  onSearchChange: (value: string) => void;
  onChange: (value?: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedIconName = resolveIconName(icon);
  const normalizedSearch = search.trim().toLowerCase();
  const matchingIconNames = normalizedSearch
    ? lucideIconNames.filter((name) => `${name} ${friendlyIconName(name)}`.toLowerCase().includes(normalizedSearch))
    : lucideIconNames;
  const filteredIconNames = normalizedSearch ? matchingIconNames.slice(0, 120) : popularIconNames;
  const SearchIcon = getIconComponent("Search");

  function selectIcon(name: string) {
    onChange(name);
    onSearchChange("");
    setIsOpen(false);
  }

  function clearIcon() {
    onChange(undefined);
    onSearchChange("");
    setIsOpen(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <div className="flex items-center gap-2">
        <IconPreview icon={icon} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.78rem] font-black text-[#071226]">{selectedIconName ? friendlyIconName(selectedIconName) : "No icon selected"}</p>
          <p className="text-[0.68rem] font-bold text-[#586174]">Lucide icon pack</p>
        </div>
        <DialogTrigger asChild>
          <Button type="button" variant="outline" className="h-10 rounded-[0.55rem] border-[#E5E7EB] px-3 text-[0.74rem] font-black">
            Choose
          </Button>
        </DialogTrigger>
      </div>

      <DialogContent className="w-[calc(100vw-2rem)] max-h-[88vh] gap-0 overflow-hidden rounded-[1rem] border-[#E5E7EB] bg-white p-0 shadow-[0_24px_80px_rgba(7,18,38,0.22)] sm:max-w-[58rem]">
        <DialogHeader className="border-b border-[#E5E7EB] bg-[#FBFCFD] px-6 py-5">
          <DialogTitle className="text-[1.1rem] font-black leading-6 text-[#071226]">Choose an icon</DialogTitle>
          <DialogDescription className="max-w-[38rem] text-[0.82rem] font-medium leading-5 text-[#586174]">
            Search the Lucide icon pack or start with one of the common moving icons below.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 px-6 py-5">
          <div className="grid gap-3 lg:grid-cols-[1fr_16rem_auto] lg:items-center">
            <div className="relative">
              {SearchIcon ? <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A93A3]" aria-hidden="true" /> : null}
              <Input
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                className="h-12 rounded-[0.7rem] border-[#D8DEE8] bg-white pl-11 pr-4 text-[0.9rem] font-bold text-[#071226] shadow-[0_1px_0_rgba(7,18,38,0.03)] placeholder:text-[#8A93A3] focus-visible:border-[#FF7900] focus-visible:ring-[#FF7900]/20"
                placeholder="Search icons, e.g. house, truck, box..."
                autoFocus
              />
            </div>
            <div className="flex min-w-0 items-center gap-3 rounded-[0.7rem] border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2">
              <IconPreview icon={icon} />
              <div className="min-w-0">
                <p className="truncate text-[0.8rem] font-black text-[#071226]">{selectedIconName ? friendlyIconName(selectedIconName) : "No icon"}</p>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[#8A93A3]">Selected</p>
              </div>
            </div>
            <Button type="button" variant="outline" onClick={clearIcon} className="h-12 rounded-[0.7rem] border-[#D8DEE8] px-5 text-[0.8rem] font-black text-[#071226] hover:border-[#FF7900] hover:bg-[#FFF7EF]">
              Clear
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF0F3] pt-4 text-[0.76rem] font-black text-[#586174]">
            <span className="text-[#071226]">
              {normalizedSearch ? `${matchingIconNames.length} result${matchingIconNames.length === 1 ? "" : "s"} for "${search.trim()}"` : "Popular icons"}
            </span>
            <span>{normalizedSearch && matchingIconNames.length > filteredIconNames.length ? `Showing first ${filteredIconNames.length}` : `${lucideIconNames.length} icons searchable`}</span>
          </div>

          <div className="grid max-h-[52vh] grid-cols-3 gap-2 overflow-y-auto rounded-[0.85rem] border border-[#E5E7EB] bg-[#F8FAFC] p-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {filteredIconNames.map((name) => {
              const Icon = lucideIconMap[name];
              const isSelected = selectedIconName === name;

              if (!Icon) return null;

              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => selectIcon(name)}
                  className={`group flex h-[5.7rem] flex-col items-center justify-center gap-2 rounded-[0.7rem] border bg-white px-2 text-center transition ${
                    isSelected
                      ? "border-[#FF7900] text-[#FF7900] shadow-[0_0_0_2px_rgba(255,121,0,0.14)]"
                      : "border-[#E5E7EB] text-[#071226] shadow-[0_1px_2px_rgba(7,18,38,0.03)] hover:-translate-y-0.5 hover:border-[#FF7900] hover:text-[#FF7900] hover:shadow-[0_10px_20px_rgba(7,18,38,0.08)]"
                  }`}
                  aria-label={`Use ${friendlyIconName(name)} icon`}
                  title={friendlyIconName(name)}
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-[0.55rem] ${isSelected ? "bg-[#FFF3E7]" : "bg-[#F8FAFC] group-hover:bg-[#FFF3E7]"}`}>
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  </span>
                  <span className="max-w-full truncate text-[0.68rem] font-black leading-4">{friendlyIconName(name)}</span>
                </button>
              );
            })}
            {filteredIconNames.length === 0 ? (
              <div className="col-span-full rounded-[0.7rem] bg-white px-2 py-14 text-center text-[0.86rem] font-black text-[#586174]">No icons found</div>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function PricingManager({ compact = false }: { compact?: boolean }) {
  const [pricing, setPricing] = useState<PricingConfig>(() => cloneConfig(defaultPricingConfig));
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [collapsedFlows, setCollapsedFlows] = useState<string[]>([]);
  const [collapsedSteps, setCollapsedSteps] = useState<string[]>([]);
  const [iconSearches, setIconSearches] = useState<Record<string, string>>({});

  useEffect(() => {
    let isCancelled = false;

    async function loadPricing() {
      setIsLoading(true);
      const response = await fetch("/api/admin/pricing", { cache: "no-store" });
      const data = (await response.json().catch(() => null)) as PricingConfig | { error?: string } | null;

      if (!isCancelled && response.ok && data && "flows" in data) {
        setPricing(data);
      }

      if (!isCancelled) {
        setIsLoading(false);
      }
    }

    loadPricing();

    return () => {
      isCancelled = true;
    };
  }, []);

  function updatePricing(updater: (current: PricingConfig) => PricingConfig) {
    setPricing(updater);
    setStatus("Unsaved changes");
  }

  function updateFlow(flowId: string, updater: (flow: PricingFlow) => PricingFlow) {
    updatePricing((current) => ({
      ...current,
      flows: current.flows.map((flow) => (flow.id === flowId ? updater(flow) : flow)),
    }));
  }

  function addFlow() {
    const flow = defaultFlow();

    updatePricing((current) => ({
      ...current,
      flows: [...current.flows, flow],
    }));
    setCollapsedFlows((current) => current.filter((id) => id !== flow.id));
  }

  function deleteFlow(flowId: string) {
    updatePricing((current) => ({
      ...current,
      flows: current.flows.filter((flow) => flow.id !== flowId),
    }));
    setCollapsedFlows((current) => current.filter((id) => id !== flowId));
    setCollapsedSteps((current) => current.filter((id) => !id.startsWith(`${flowId}:`)));
  }

  function addStep(flowId: string) {
    const step = defaultStep(flowId);

    updateFlow(flowId, (flow) => ({
      ...flow,
      steps: [...flow.steps, step],
    }));
    setCollapsedSteps((current) => current.filter((id) => id !== `${flowId}:${step.id}`));
  }

  function deleteStep(flowId: string, stepId: string) {
    updateFlow(flowId, (flow) => ({
      ...flow,
      steps: flow.steps.filter((step) => step.id !== stepId),
    }));
    setCollapsedSteps((current) => current.filter((id) => id !== `${flowId}:${stepId}`));
  }

  function updateStep(flowId: string, stepId: string, updater: (step: PricingStep) => PricingStep) {
    updateFlow(flowId, (flow) => ({
      ...flow,
      steps: flow.steps.map((step) => (step.id === stepId ? updater(step) : step)),
    }));
  }

  function updateOption(flowId: string, stepId: string, optionId: string, updater: (option: PricingOption) => PricingOption) {
    updateStep(flowId, stepId, (step) => ({
      ...step,
      options: step.options.map((option) => (option.id === optionId ? updater(option) : option)),
    }));
  }

  function addOption(flowId: string, step: PricingStep) {
    updateStep(flowId, step.id, (currentStep) => ({
      ...currentStep,
      options: [...currentStep.options, defaultOption(currentStep)],
    }));
  }

  function deleteOption(flowId: string, stepId: string, optionId: string) {
    updateStep(flowId, stepId, (step) => ({
      ...step,
      options: step.options.filter((option) => option.id !== optionId),
    }));
  }

  function updateExtra(extraId: string, updater: (option: PricingOption) => PricingOption) {
    updatePricing((current) => ({
      ...current,
      extras: current.extras.map((extra) => (extra.id === extraId ? updater(extra) : extra)),
    }));
  }

  function addExtra() {
    updatePricing((current) => ({
      ...current,
      extras: [...current.extras, defaultExtra()],
    }));
  }

  function deleteExtra(extraId: string) {
    updatePricing((current) => ({
      ...current,
      extras: current.extras.filter((extra) => extra.id !== extraId),
    }));
  }

  function toggleCollapsedFlow(flowId: string) {
    setCollapsedFlows((current) => (current.includes(flowId) ? current.filter((id) => id !== flowId) : [...current, flowId]));
  }

  function toggleCollapsedStep(flowId: string, stepId: string) {
    const key = `${flowId}:${stepId}`;
    setCollapsedSteps((current) => (current.includes(key) ? current.filter((id) => id !== key) : [...current, key]));
  }

  function updateIconSearch(optionId: string, value: string) {
    setIconSearches((current) => ({ ...current, [optionId]: value }));
  }

  async function savePricing() {
    setIsSaving(true);
    setStatus("");

    const response = await fetch("/api/admin/pricing", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pricing),
    });

    if (response.ok) {
      setStatus("Saved");
    } else {
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      setStatus(data?.error || "Could not save");
    }

    setIsSaving(false);
  }

  if (isLoading) {
    return <div className="rounded-[0.75rem] border border-[#E5E7EB] bg-white p-6 text-[0.9rem] font-black text-[#071226]">Loading pricing...</div>;
  }

  return (
    <section className="overflow-hidden rounded-[0.75rem] border border-[#E5E7EB] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-4">
        <div>
          <h2 className="text-[1.05rem] font-black text-[#071226]">Pricing Flow</h2>
          <p className="mt-1 text-[0.78rem] font-medium text-[#586174]">Manage move-flow options and the global extras shown in the quote modal.</p>
        </div>
        <div className="flex items-center gap-3">
          {status ? <span className={`text-[0.78rem] font-black ${status === "Saved" ? "text-[#16A34A]" : "text-[#FF7900]"}`}>{status}</span> : null}
          <Button type="button" variant="outline" onClick={addFlow} className="rounded-[0.55rem] border-[#E5E7EB] bg-white px-4 py-2 text-[0.82rem] font-black text-[#071226] hover:border-[#FF7900]">
            + Add flow
          </Button>
          <Button type="button" onClick={savePricing} disabled={isSaving} className="rounded-[0.55rem] bg-[#FF7900] px-4 py-2 text-[0.82rem] font-black text-white hover:bg-[#f06f00] disabled:opacity-60">
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>

      <div className="space-y-5 bg-[#F8FAFC] p-5">
        {pricing.flows.map((flow) => {
          const isFlowCollapsed = collapsedFlows.includes(flow.id);

          return (
          <div key={flow.id} className="overflow-hidden rounded-[0.8rem] border border-[#E5E7EB] bg-white">
            <div className="grid gap-3 border-b border-[#E5E7EB] px-5 py-4 lg:grid-cols-[16rem_minmax(16rem,20rem)_1fr_auto] lg:items-start">
              <div>
                <input
                  value={flow.title}
                  onChange={(event) => updateFlow(flow.id, (current) => ({ ...current, title: event.target.value }))}
                  className="w-full rounded-[0.5rem] border border-transparent bg-transparent px-2 py-1 text-[1rem] font-black text-[#071226] outline-none focus:border-[#E5E7EB] focus:bg-white"
                />
                <input
                  value={flow.description}
                  onChange={(event) => updateFlow(flow.id, (current) => ({ ...current, description: event.target.value }))}
                  className="w-full rounded-[0.5rem] border border-transparent bg-transparent px-2 py-1 text-[0.78rem] font-medium text-[#586174] outline-none focus:border-[#E5E7EB] focus:bg-white"
                />
              </div>
              <IconPackSelector
                icon={flow.icon}
                search={iconSearches[flow.id] || ""}
                onSearchChange={(value) => updateIconSearch(flow.id, value)}
                onChange={(value) => updateFlow(flow.id, (current) => ({ ...current, icon: value }))}
              />
              <div>
                <p className="text-[0.78rem] font-medium leading-6 text-[#586174]">
                  Starting point: <span className="font-black text-[#071226]">{flow.id}</span>. Options below drive the modal branches for this move type.
                </p>
                {!["home", "office", "small"].includes(flow.id) ? (
                  <p className="mt-1 text-[0.72rem] font-bold text-[#C2410C]">Custom flows are saved here, but the public quote modal needs a matching branch before customers can use them.</p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2 lg:justify-end">
                <Button type="button" variant="outline" onClick={() => addStep(flow.id)} className="h-10 rounded-[0.55rem] border-[#E5E7EB] bg-white px-3 text-[0.78rem] font-black text-[#071226] hover:border-[#FF7900]">
                  + Add option group
                </Button>
                <Button type="button" variant="outline" onClick={() => toggleCollapsedFlow(flow.id)} className="h-10 rounded-[0.55rem] border-[#E5E7EB] bg-white px-3 text-[0.78rem] font-black text-[#071226] hover:border-[#FF7900]">
                  {isFlowCollapsed ? "Expand" : "Collapse"}
                </Button>
                <Button type="button" variant="destructive" onClick={() => deleteFlow(flow.id)} className="h-10 px-3 text-[0.78rem] font-black">
                  Remove flow
                </Button>
              </div>
            </div>

            {!isFlowCollapsed ? (
            <div className="space-y-4 p-5">
              {flow.steps.map((step) => {
                const stepKey = `${flow.id}:${step.id}`;
                const isStepCollapsed = collapsedSteps.includes(stepKey);

                return (
                <div key={step.id} className="rounded-[0.7rem] border border-[#E5E7EB] bg-[#FBFCFD]">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-4 py-3">
                    <div>
                      <input
                        value={step.title}
                        onChange={(event) => updateStep(flow.id, step.id, (current) => ({ ...current, title: event.target.value }))}
                        className="w-full rounded border border-transparent bg-transparent px-2 py-1 text-[0.9rem] font-black text-[#071226] outline-none focus:border-[#E5E7EB] focus:bg-white"
                      />
                      <input
                        value={step.description || ""}
                        onChange={(event) => updateStep(flow.id, step.id, (current) => ({ ...current, description: event.target.value }))}
                        className="w-full rounded border border-transparent bg-transparent px-2 py-1 text-[0.72rem] font-medium text-[#586174] outline-none focus:border-[#E5E7EB] focus:bg-white"
                        placeholder="Optional helper text"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button type="button" variant="outline" onClick={() => toggleCollapsedStep(flow.id, step.id)} className="rounded-[0.55rem] border-[#E5E7EB] bg-white px-3 py-2 text-[0.78rem] font-black text-[#071226] hover:border-[#FF7900]">
                        {isStepCollapsed ? "Show options" : "Hide options"}
                      </Button>
                      <Button type="button" onClick={() => addOption(flow.id, step)} className="rounded-[0.55rem] bg-[#071226] px-3 py-2 text-[0.78rem] font-black text-white hover:bg-[#111C30]">
                        + Add option
                      </Button>
                      <Button type="button" variant="destructive" onClick={() => deleteStep(flow.id, step.id)} className="rounded-[0.55rem] px-3 py-2 text-[0.78rem] font-black">
                        Remove group
                      </Button>
                    </div>
                  </div>

                  {!isStepCollapsed ? (
                  <div className="divide-y divide-[#EEF0F3]">
                    {step.options.map((option) => {
                      const isSmallMoveToggle = flow.id === "small" && step.id === "items" && !option.quantity;

                      return (
                      <div key={option.id} className="grid gap-3 px-4 py-4 xl:grid-cols-[1.2fr_1fr_8rem_12rem_minmax(16rem,1fr)_6rem_6rem] xl:items-center">
                        <div className="grid gap-2 sm:grid-cols-2">
                          <input
                            value={option.title}
                            onChange={(event) => updateOption(flow.id, step.id, option.id, (current) => ({ ...current, title: event.target.value }))}
                            className="h-10 rounded-[0.5rem] border border-[#E5E7EB] bg-white px-3 text-[0.84rem] font-black text-[#071226] outline-none focus:border-[#FF7900]"
                            placeholder="Option title"
                          />
                          <input
                            value={option.subtitle || ""}
                            onChange={(event) => updateOption(flow.id, step.id, option.id, (current) => ({ ...current, subtitle: event.target.value }))}
                            className="h-10 rounded-[0.5rem] border border-[#E5E7EB] bg-white px-3 text-[0.82rem] font-medium text-[#071226] outline-none focus:border-[#FF7900]"
                            placeholder="Subtitle"
                          />
                        </div>

                        <input
                          value={option.description || ""}
                          onChange={(event) => updateOption(flow.id, step.id, option.id, (current) => ({ ...current, description: event.target.value }))}
                          className="h-10 rounded-[0.5rem] border border-[#E5E7EB] bg-white px-3 text-[0.82rem] font-medium text-[#071226] outline-none focus:border-[#FF7900]"
                          placeholder="Description"
                        />

                        {isSmallMoveToggle ? (
                          <div className="flex h-10 items-center justify-center rounded-[0.5rem] border border-[#E5E7EB] bg-[#F8FAFC] px-3 text-center text-[0.72rem] font-black uppercase tracking-[0.08em] text-[#586174]">
                            No charge
                          </div>
                        ) : (
                          <input
                            value={formatPriceInput(option.price)}
                            onChange={(event) => updateOption(flow.id, step.id, option.id, (current) => ({ ...current, price: parsePriceInput(event.target.value), customQuote: event.target.value.trim() === "" ? current.customQuote : false }))}
                            className="h-10 rounded-[0.5rem] border border-[#E5E7EB] bg-white px-3 text-center text-[0.84rem] font-black text-[#071226] outline-none focus:border-[#FF7900]"
                            placeholder="Custom"
                          />
                        )}

                        <div className="grid gap-2">
                          <div className="grid grid-cols-2 overflow-hidden rounded-[0.55rem] border border-[#E5E7EB] bg-white p-1">
                            <button
                              type="button"
                              onClick={() => updateOption(flow.id, step.id, option.id, (current) => ({ ...current, quantity: false, unitLabel: undefined, price: flow.id === "small" && step.id === "items" ? 0 : current.price }))}
                              className={`h-8 rounded-[0.42rem] text-[0.72rem] font-black transition ${option.quantity ? "text-[#586174] hover:bg-[#F8FAFC]" : "bg-[#071226] text-white"}`}
                            >
                              Toggle
                            </button>
                            <button
                              type="button"
                              onClick={() => updateOption(flow.id, step.id, option.id, (current) => ({ ...current, quantity: true, unitLabel: current.unitLabel || "item" }))}
                              className={`h-8 rounded-[0.42rem] text-[0.72rem] font-black transition ${option.quantity ? "bg-[#071226] text-white" : "text-[#586174] hover:bg-[#F8FAFC]"}`}
                            >
                              Qty
                            </button>
                          </div>
                          {option.quantity ? (
                            <input
                              value={option.unitLabel || ""}
                              onChange={(event) => updateOption(flow.id, step.id, option.id, (current) => ({ ...current, unitLabel: event.target.value }))}
                              className="h-9 rounded-[0.5rem] border border-[#E5E7EB] bg-white px-3 text-[0.78rem] font-bold text-[#071226] outline-none focus:border-[#FF7900]"
                              placeholder="Unit label"
                            />
                          ) : null}
                        </div>

                        <IconPackSelector
                          icon={option.icon}
                          search={iconSearches[option.id] || ""}
                          onSearchChange={(value) => updateIconSearch(option.id, value)}
                          onChange={(value) => updateOption(flow.id, step.id, option.id, (current) => ({ ...current, icon: value }))}
                        />

                        <div className="flex flex-wrap gap-2">
                          <label className="inline-flex items-center gap-2 rounded-[0.45rem] border border-[#E5E7EB] bg-white px-3 py-2 text-[0.74rem] font-black text-[#071226]">
                            <input
                              type="checkbox"
                              checked={Boolean(option.customQuote)}
                              onChange={(event) => updateOption(flow.id, step.id, option.id, (current) => ({ ...current, customQuote: event.target.checked, price: event.target.checked ? null : current.price }))}
                            />
                            Custom
                          </label>
                        </div>

                        <Button type="button" variant="destructive" onClick={() => deleteOption(flow.id, step.id, option.id)} className="justify-self-end px-2 text-[0.78rem] font-black">
                            Remove
                          </Button>
                      </div>
                      );
                    })}
                  </div>
                  ) : (
                    <div className="px-4 py-3 text-[0.8rem] font-medium text-[#586174]">{step.options.length} option{step.options.length === 1 ? "" : "s"} hidden</div>
                  )}
                </div>
                );
              })}
            </div>
            ) : (
              <div className="px-5 py-3 text-[0.8rem] font-medium text-[#586174]">{flow.steps.reduce((total, step) => total + step.options.length, 0)} option{flow.steps.reduce((total, step) => total + step.options.length, 0) === 1 ? "" : "s"} hidden across {flow.steps.length} group{flow.steps.length === 1 ? "" : "s"}</div>
            )}
            {!isFlowCollapsed && flow.steps.length === 0 ? (
              <div className="px-5 pb-5">
                <div className="rounded-[0.7rem] border border-dashed border-[#D8DEE8] bg-[#FBFCFD] px-4 py-6 text-center">
                  <p className="text-[0.86rem] font-black text-[#071226]">No option groups in this flow.</p>
                  <Button type="button" onClick={() => addStep(flow.id)} className="mt-3 rounded-[0.55rem] bg-[#071226] px-3 py-2 text-[0.78rem] font-black text-white hover:bg-[#111C30]">
                    + Add option group
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
          );
        })}

        <div className="overflow-hidden rounded-[0.8rem] border border-[#E5E7EB] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-4">
            <div>
              <h3 className="text-[1rem] font-black text-[#071226]">Extras</h3>
              <p className="mt-1 text-[0.78rem] font-medium text-[#586174]">Global add-ons shown on the extras page for every move type.</p>
            </div>
            <Button type="button" onClick={addExtra} className="rounded-[0.55rem] bg-[#071226] px-3 py-2 text-[0.78rem] font-black text-white hover:bg-[#111C30]">
              + Add extra
            </Button>
          </div>

          <div className="divide-y divide-[#EEF0F3] bg-[#FBFCFD]">
            {pricing.extras.map((extra) => (
              <div key={extra.id} className="grid gap-3 px-4 py-4 xl:grid-cols-[1.2fr_1fr_7rem_12rem_minmax(16rem,1fr)_6rem] xl:items-center">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    value={extra.title}
                    onChange={(event) => updateExtra(extra.id, (current) => ({ ...current, title: event.target.value }))}
                    className="h-10 rounded-[0.5rem] border border-[#E5E7EB] bg-white px-3 text-[0.84rem] font-black text-[#071226] outline-none focus:border-[#FF7900]"
                    placeholder="Extra title"
                  />
                  <input
                    value={extra.subtitle || ""}
                    onChange={(event) => updateExtra(extra.id, (current) => ({ ...current, subtitle: event.target.value }))}
                    className="h-10 rounded-[0.5rem] border border-[#E5E7EB] bg-white px-3 text-[0.82rem] font-medium text-[#071226] outline-none focus:border-[#FF7900]"
                    placeholder="Subtitle"
                  />
                </div>

                <input
                  value={extra.description || ""}
                  onChange={(event) => updateExtra(extra.id, (current) => ({ ...current, description: event.target.value }))}
                  className="h-10 rounded-[0.5rem] border border-[#E5E7EB] bg-white px-3 text-[0.82rem] font-medium text-[#071226] outline-none focus:border-[#FF7900]"
                  placeholder="Description"
                />

                <input
                  value={formatPriceInput(extra.price)}
                  onChange={(event) => updateExtra(extra.id, (current) => ({ ...current, price: parsePriceInput(event.target.value), customQuote: event.target.value.trim() === "" ? current.customQuote : false }))}
                  className="h-10 rounded-[0.5rem] border border-[#E5E7EB] bg-white px-3 text-center text-[0.84rem] font-black text-[#071226] outline-none focus:border-[#FF7900]"
                  placeholder="Price"
                />

                <div className="grid gap-2">
                  <div className="grid grid-cols-2 overflow-hidden rounded-[0.55rem] border border-[#E5E7EB] bg-white p-1">
                    <button
                      type="button"
                      onClick={() => updateExtra(extra.id, (current) => ({ ...current, quantity: false, unitLabel: undefined }))}
                      className={`h-8 rounded-[0.42rem] text-[0.72rem] font-black transition ${extra.quantity ? "text-[#586174] hover:bg-[#F8FAFC]" : "bg-[#071226] text-white"}`}
                    >
                      Toggle
                    </button>
                    <button
                      type="button"
                      onClick={() => updateExtra(extra.id, (current) => ({ ...current, quantity: true, unitLabel: current.unitLabel || "item" }))}
                      className={`h-8 rounded-[0.42rem] text-[0.72rem] font-black transition ${extra.quantity ? "bg-[#071226] text-white" : "text-[#586174] hover:bg-[#F8FAFC]"}`}
                    >
                      Qty
                    </button>
                  </div>
                  {extra.quantity ? (
                    <input
                      value={extra.unitLabel || ""}
                      onChange={(event) => updateExtra(extra.id, (current) => ({ ...current, unitLabel: event.target.value }))}
                      className="h-9 rounded-[0.5rem] border border-[#E5E7EB] bg-white px-3 text-[0.78rem] font-bold text-[#071226] outline-none focus:border-[#FF7900]"
                      placeholder="Unit label"
                    />
                  ) : null}
                </div>

                <IconPackSelector
                  icon={extra.icon}
                  search={iconSearches[extra.id] || ""}
                  onSearchChange={(value) => updateIconSearch(extra.id, value)}
                  onChange={(value) => updateExtra(extra.id, (current) => ({ ...current, icon: value }))}
                />

                <Button type="button" variant="destructive" onClick={() => deleteExtra(extra.id)} className="justify-self-end px-2 text-[0.78rem] font-black">
                  Remove
                </Button>
              </div>
            ))}

            {pricing.extras.length === 0 ? <div className="px-4 py-6 text-[0.82rem] font-bold text-[#586174]">No extras configured.</div> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
