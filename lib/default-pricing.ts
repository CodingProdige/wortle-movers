export type PricingFlowId = "home" | "office" | "small" | string;

export type PricingOption = {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  price: number | null;
  priceMode: "base" | "add";
  image?: string;
  icon?: string;
  tone?: "green" | "orange" | "red";
  customQuote?: boolean;
  quantity?: boolean;
  unitLabel?: string;
};

export type PricingStep = {
  id: string;
  title: string;
  description?: string;
  type: "single-select" | "multi-select" | "extras";
  options: PricingOption[];
};

export type PricingFlow = {
  id: PricingFlowId;
  title: string;
  description: string;
  icon?: string;
  steps: PricingStep[];
};

export type PricingConfig = {
  flows: PricingFlow[];
  extras: PricingOption[];
};

type LegacyPricingColumn = {
  id: string;
  label: string;
  subLabel?: string;
};

type LegacyPricingRow = {
  id: string;
  name: string;
  description: string;
  values: Record<string, string>;
};

type LegacyPricingSection = {
  id: string;
  title: string;
  subtitle: string;
  columns: LegacyPricingColumn[];
  rows: LegacyPricingRow[];
};

type LegacyPricingConfig = {
  sections: LegacyPricingSection[];
};

const legacySmallMoveOptionIds = ["couch", "fridge", "washing-machine", "heavy", "table", "chairs", "boxes", "other"];
const legacyExtraOptionIds = ["boxes", "bubble-wrap", "packing", "unpacking", "furniture-assembly", "additional-stop", "labourer"];

const extraOptions: PricingOption[] = [
  { id: "moving-boxes", title: "Moving boxes", subtitle: "Standard cardboard boxes", price: 5, priceMode: "add", quantity: true, unitLabel: "box", icon: "Package" },
  { id: "large-moving-boxes", title: "Large moving boxes", subtitle: "For bulky but light items", price: 8, priceMode: "add", quantity: true, unitLabel: "box", icon: "Boxes" },
  { id: "wardrobe-boxes", title: "Wardrobe boxes", subtitle: "Hanging clothes boxes", price: 65, priceMode: "add", quantity: true, unitLabel: "box", icon: "Shirt" },
  { id: "bubble-wrap", title: "Bubble wrap", subtitle: "Protective roll", price: 300, priceMode: "add", quantity: true, unitLabel: "roll", icon: "PackageCheck" },
  { id: "packing-paper", title: "Packing paper", subtitle: "Paper for fragile kitchenware and decor", price: 90, priceMode: "add", quantity: true, unitLabel: "pack", icon: "ScrollText" },
  { id: "tape-labels", title: "Tape & labels", subtitle: "Packing tape and box labels", price: 45, priceMode: "add", quantity: true, unitLabel: "set", icon: "Tags" },
  { id: "mattress-covers", title: "Mattress covers", subtitle: "Protective mattress sleeves", price: 75, priceMode: "add", quantity: true, unitLabel: "cover", icon: "BedDouble" },
  { id: "tv-art-crating", title: "TV / artwork protection", subtitle: "Extra protection for screens, mirrors, and art", price: 250, priceMode: "add", quantity: true, unitLabel: "item", icon: "ShieldCheck" },
  { id: "packing-assistance", title: "Packing assistance", subtitle: "Team helps pack before loading", price: 450, priceMode: "add", icon: "PackagePlus" },
  { id: "unpacking-assistance", title: "Unpacking assistance", subtitle: "Team helps unpack at delivery", price: 350, priceMode: "add", icon: "PackageOpen" },
  { id: "furniture-assembly", title: "Furniture disassembly & reassembly", subtitle: "Beds, tables, desks, shelving", price: 250, priceMode: "add", icon: "Sofa" },
  { id: "appliance-disconnect", title: "Appliance disconnect / reconnect", subtitle: "Basic appliance preparation and reconnection", price: 250, priceMode: "add", icon: "PlugZap" },
  { id: "wall-mount-removal", title: "Wall mount removal", subtitle: "TV brackets, shelves, mirrors, mounted items", price: 180, priceMode: "add", quantity: true, unitLabel: "item", icon: "Wrench" },
  { id: "additional-stop", title: "Additional stop", subtitle: "Pickup or drop-off at another address", price: 150, priceMode: "add", quantity: true, unitLabel: "stop", icon: "MapPinPlus" },
  { id: "extra-labourers", title: "Extra labourers", subtitle: "Additional hands for larger or faster moves", price: 350, priceMode: "add", quantity: true, unitLabel: "labourer", icon: "Users" },
  { id: "stairs-no-lift", title: "Stairs / no lift access", subtitle: "Extra carry for stairs or difficult access", price: 150, priceMode: "add", quantity: true, unitLabel: "floor", icon: "ArrowUpDown" },
  { id: "long-carry", title: "Long carry", subtitle: "When parking is far from the loading point", price: 180, priceMode: "add", icon: "Footprints" },
  { id: "after-hours-weekend", title: "After-hours or weekend move", subtitle: "Priority scheduling outside standard hours", price: 350, priceMode: "add", icon: "Clock" },
  { id: "short-term-storage", title: "Short-term storage", subtitle: "Temporary storage coordination", price: 500, priceMode: "add", icon: "Warehouse" },
  { id: "donation-disposal", title: "Donation / disposal drop-off", subtitle: "Take selected items to donation or disposal", price: 250, priceMode: "add", icon: "Recycle" },
];

const smallMoveItemOptions: PricingOption[] = [
  { id: "sofa-armchairs", title: "Sofas & armchairs", subtitle: "Couches, recliners, occasional chairs", price: 220, priceMode: "add", quantity: true, unitLabel: "item", icon: "Sofa" },
  { id: "beds-mattresses", title: "Beds & mattresses", subtitle: "Bed bases, mattresses, headboards", price: 240, priceMode: "add", quantity: true, unitLabel: "set", icon: "BedDouble" },
  { id: "tables-desks", title: "Tables & desks", subtitle: "Dining tables, desks, coffee tables", price: 190, priceMode: "add", quantity: true, unitLabel: "item", icon: "Table2" },
  { id: "chairs-stools", title: "Chairs & stools", subtitle: "Dining chairs, bar stools, desk chairs", price: 70, priceMode: "add", quantity: true, unitLabel: "chair", icon: "Armchair" },
  { id: "storage-cabinets", title: "Storage furniture", subtitle: "Wardrobes, cabinets, bookshelves, drawers", price: 260, priceMode: "add", quantity: true, unitLabel: "item", icon: "Archive" },
  { id: "fridges-freezers", title: "Fridges & freezers", subtitle: "Single or double-door refrigeration", price: 260, priceMode: "add", quantity: true, unitLabel: "appliance", icon: "Refrigerator" },
  { id: "laundry-appliances", title: "Laundry appliances", subtitle: "Washing machines, dryers, dishwashers", price: 240, priceMode: "add", quantity: true, unitLabel: "appliance", icon: "WashingMachine" },
  { id: "kitchen-appliances", title: "Kitchen appliances", subtitle: "Ovens, microwaves, air fryers, small appliances", price: 160, priceMode: "add", quantity: true, unitLabel: "item", icon: "CookingPot" },
  { id: "tv-electronics", title: "TVs & electronics", subtitle: "TVs, monitors, consoles, sound systems", price: 150, priceMode: "add", quantity: true, unitLabel: "item", icon: "Monitor" },
  { id: "packed-boxes-bags", title: "Packed boxes & bags", subtitle: "Customer-packed boxes, tubs, suitcases", price: 45, priceMode: "add", quantity: true, unitLabel: "item", icon: "Package" },
  { id: "plants-decor", title: "Plants, mirrors & decor", subtitle: "Fragile decor, mirrors, lamps, indoor plants", price: 90, priceMode: "add", quantity: true, unitLabel: "item", icon: "Lamp" },
  { id: "outdoor-garden", title: "Outdoor & garden items", subtitle: "Patio furniture, tools, planters, braais", price: 180, priceMode: "add", quantity: true, unitLabel: "item", icon: "Flower2" },
  { id: "baby-kids-items", title: "Baby & kids items", subtitle: "Cots, prams, toys, compact kids furniture", price: 140, priceMode: "add", quantity: true, unitLabel: "item", icon: "Baby" },
  { id: "sports-fitness", title: "Sports & fitness equipment", subtitle: "Bicycles, gym gear, sports equipment", price: 180, priceMode: "add", quantity: true, unitLabel: "item", icon: "Bike" },
  { id: "fragile-special-care", title: "Fragile / special care", subtitle: "Glass, artwork, delicate or awkward items", price: 0, priceMode: "add", icon: "ShieldAlert", tone: "orange" },
  { id: "oversized-heavy", title: "Oversized or heavy item", subtitle: "Safes, pianos, marble tops, very heavy pieces", price: 0, priceMode: "add", icon: "PackagePlus", tone: "red" },
  { id: "other-small-items", title: "Other small items", subtitle: "Anything not listed above", price: 180, priceMode: "add", quantity: true, unitLabel: "item", icon: "Boxes" },
];

export const defaultPricingConfig: PricingConfig = {
  extras: extraOptions,
  flows: [
    {
      id: "home",
      title: "Home Move",
      description: "Moving to a new home",
      icon: "Home",
      steps: [
        {
          id: "home-size",
          title: "Home size options",
          description: "Shown on the home move details page.",
          type: "single-select",
          options: [
            { id: "studio", title: "Studio Move", subtitle: "Studio / 1 room", price: 1250, priceMode: "base" },
            { id: "small-home", title: "Small Home", subtitle: "1 bedroom / 2 - 3 rooms", price: 1650, priceMode: "base", icon: "Home" },
            { id: "medium-home", title: "Medium Home", subtitle: "2 bedrooms / 3 - 4 rooms", price: 2450, priceMode: "base", icon: "Home" },
            { id: "large-home", title: "Large Home", subtitle: "3+ bedrooms / 4+ rooms", price: 3250, priceMode: "base", icon: "Home" },
          ],
        },
      ],
    },
    {
      id: "office",
      title: "Office Move",
      description: "Moving your office",
      icon: "Building2",
      steps: [
        {
          id: "office-size",
          title: "Office size options",
          description: "Shown first on the office move details page.",
          type: "single-select",
          options: [
            { id: "small-office", title: "Small Office", subtitle: "1-5 desks", price: 2500, priceMode: "base", image: "/carrots/small-office.png", icon: "Building2" },
            { id: "medium-office", title: "Medium Office", subtitle: "5-15 desks", price: 5500, priceMode: "base", image: "/carrots/medium-office.png", icon: "Building2" },
            { id: "large-office", title: "Large Office", subtitle: "15-30 desks", price: 9500, priceMode: "base", image: "/carrots/large-office.png", icon: "Building2" },
            { id: "enterprise", title: "Enterprise Move", subtitle: "30+ desks / multi-floor", price: null, priceMode: "base", image: "/carrots/enterprise-office.png", icon: "Building2", customQuote: true },
          ],
        },
        {
          id: "equipment",
          title: "Office equipment options",
          description: "Shown after office size unless custom quote is selected.",
          type: "multi-select",
          options: [
            { id: "light", title: "Light", description: "Desks, chairs, small items", price: 0, priceMode: "add", image: "/carrots/light-equipment.png", icon: "Package", tone: "green" },
            { id: "standard", title: "Standard", description: "Computers, printers, cabinets", price: 750, priceMode: "add", image: "/carrots/standard-equipment.png", icon: "Armchair", tone: "orange" },
            { id: "heavy", title: "Heavy", description: "Servers, safes, large equipment", price: 1500, priceMode: "add", image: "/carrots/heavy-equipment.png", icon: "Refrigerator", tone: "red" },
          ],
        },
      ],
    },
    {
      id: "small",
      title: "Small Move",
      description: "Just a few items",
      icon: "Package",
      steps: [
        {
          id: "items",
          title: "Small move item options",
          description: "Customers can select broad item categories and quantities.",
          type: "multi-select",
          options: smallMoveItemOptions,
        },
      ],
    },
  ],
};

function parseAmount(value: string | undefined) {
  if (!value || /custom/i.test(value)) return null;
  const amount = Number(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

function legacySectionToFlow(section: LegacyPricingSection): PricingFlow | null {
  if (section.id === "home") {
    const baseRow = section.rows.find((row) => row.id === "base") || section.rows[0];
    return {
      ...defaultPricingConfig.flows[0],
      title: "Home Move",
      steps: [
        {
          id: "home-size",
          title: "Home size options",
          description: "Shown on the home move details page.",
          type: "single-select",
          options: section.columns.map((column) => ({
            id: column.id,
            title: column.label.includes("Move") ? column.label : `${column.label} Move`,
            subtitle: column.subLabel,
            price: parseAmount(baseRow?.values[column.id]) || 0,
            priceMode: "base",
          })),
        },
      ],
    };
  }

  if (section.id === "office") {
    const baseRow = section.rows.find((row) => row.id === "base") || section.rows[0];
    const equipmentRows = section.rows.filter((row) => row.id !== "base");
    return {
      ...defaultPricingConfig.flows[1],
      title: "Office Move",
      steps: [
        {
          id: "office-size",
          title: "Office size options",
          description: "Shown first on the office move details page.",
          type: "single-select",
          options: section.columns.map((column) => ({
            id: column.id,
            title: column.label,
            subtitle: column.subLabel,
            price: parseAmount(baseRow?.values[column.id]),
            priceMode: "base",
            image: defaultPricingConfig.flows[1].steps[0].options.find((option) => option.id === column.id)?.image,
            customQuote: parseAmount(baseRow?.values[column.id]) === null,
          })),
        },
        {
          id: "equipment",
          title: "Office equipment options",
          type: "multi-select",
          options: equipmentRows.map((row) => ({
            id: row.id,
            title: row.name,
            description: row.description,
            price: Math.max(...Object.values(row.values).map((value) => parseAmount(value) || 0)),
            priceMode: "add",
            image: defaultPricingConfig.flows[1].steps[1].options.find((option) => option.id === row.id)?.image,
            tone: defaultPricingConfig.flows[1].steps[1].options.find((option) => option.id === row.id)?.tone,
          })),
        },
      ],
    };
  }

  if (section.id === "small") {
    return defaultPricingConfig.flows[2];
  }

  return null;
}

function flowWithoutExtras(flow: PricingFlow) {
  return {
    ...flow,
    steps: flow.steps.filter((step) => step.id !== "extras" && step.type !== "extras"),
  };
}

function extrasFromFlows(flows: PricingFlow[] | undefined) {
  const extrasStep = flows?.flatMap((flow) => flow.steps).find((step) => step.id === "extras" || step.type === "extras");
  return extrasStep?.options;
}

function flowWithExpandedSmallMoveOptions(flow: PricingFlow) {
  if (flow.id !== "small") return flow;

  return {
    ...flow,
    steps: flow.steps.map((step) => {
      if (step.id !== "items") return step;

      const optionIds = step.options.map((option) => option.id);
      const stillUsesLegacySmallMoveItems = optionIds.length > 0 && optionIds.every((id) => legacySmallMoveOptionIds.includes(id));

      if (!stillUsesLegacySmallMoveItems) {
        return step;
      }

      return {
        ...step,
        description: step.description || "Customers can select broad item categories and quantities.",
        options: smallMoveItemOptions,
      };
    }),
  };
}

function expandedExtraOptions(extras: PricingOption[] | undefined) {
  if (!extras?.length) return defaultPricingConfig.extras;

  const optionIds = extras.map((option) => option.id);
  const stillUsesLegacyExtras = optionIds.length > 0 && optionIds.every((id) => legacyExtraOptionIds.includes(id));

  return stillUsesLegacyExtras ? extraOptions : extras;
}

export function normalizePricingConfig(config: PricingConfig | LegacyPricingConfig | undefined | null): PricingConfig {
  if (config && "flows" in config && Array.isArray(config.flows)) {
    const savedExtras = Array.isArray(config.extras) ? config.extras : extrasFromFlows(config.flows);

    return {
      flows: config.flows.length ? config.flows.map(flowWithoutExtras).map(flowWithExpandedSmallMoveOptions) : defaultPricingConfig.flows,
      extras: expandedExtraOptions(savedExtras),
    };
  }

  if (config && "sections" in config && Array.isArray(config.sections)) {
    const flows = config.sections.map(legacySectionToFlow).filter(Boolean) as PricingFlow[];
    return {
      flows: defaultPricingConfig.flows.map((defaultFlow) => flows.find((flow) => flow.id === defaultFlow.id) || defaultFlow),
      extras: defaultPricingConfig.extras,
    };
  }

  return defaultPricingConfig;
}
