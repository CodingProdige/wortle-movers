export type Vehicle = {
  id: string;
  name: string;
  registration: string;
  active: boolean;
  maxMovesPerDay: number;
  eligibleHome: boolean;
  eligibleOffice: boolean;
  eligibleSmall: boolean;
  eligibleLargeHeavy: boolean;
  eligibleFlowIds?: string[];
};

export const defaultVehicles: Vehicle[] = [
  {
    id: "truck-1",
    name: "Wortel Truck 1",
    registration: "WM 001",
    active: true,
    maxMovesPerDay: 3,
    eligibleHome: true,
    eligibleOffice: true,
    eligibleSmall: true,
    eligibleLargeHeavy: true,
    eligibleFlowIds: ["home", "office", "small"],
  },
];
