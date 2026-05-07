"use client";

import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { defaultVehicles, Vehicle } from "@/lib/default-vehicles";

type PricingFlowSummary = {
  id: string;
  title: string;
  description?: string;
};

type VehicleBookingSummary = {
  id: string;
  date: string;
  time: string;
  customer: string;
  moveType: string;
  moveSize: string;
  amount: number;
  status: string;
};

type VehicleResponse = {
  vehicles?: Vehicle[];
  flows?: PricingFlowSummary[];
  bookingsByVehicle?: Record<string, VehicleBookingSummary[]>;
};

function makeId() {
  return `vehicle-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function defaultVehicle(flowIds: string[]): Vehicle {
  return {
    id: makeId(),
    name: "New Vehicle",
    registration: "",
    active: true,
    maxMovesPerDay: 2,
    eligibleHome: flowIds.includes("home"),
    eligibleOffice: flowIds.includes("office"),
    eligibleSmall: flowIds.includes("small"),
    eligibleLargeHeavy: false,
    eligibleFlowIds: flowIds,
  };
}

function money(value: number) {
  return value > 0 ? `R${value.toLocaleString("en-ZA")}` : "-";
}

function toggleClass(isOn: boolean) {
  return `inline-flex h-10 items-center rounded-full border px-4 text-[0.78rem] font-black transition ${
    isOn ? "border-[#FF7900] bg-[#FFF3E7] text-[#FF7900]" : "border-[#E5E7EB] bg-white text-[#586174] hover:border-[#FFB46E]"
  }`;
}

function SwitchToggle({ checked, label, onChange }: { checked: boolean; label: string; onChange: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={onChange} className="inline-flex items-center gap-3 rounded-full border border-[#E5E7EB] bg-white px-3 py-2 text-[0.78rem] font-black text-[#071226]">
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-[#FF7900]" : "bg-[#CBD5E1]"}`}>
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${checked ? "left-6" : "left-1"}`} />
      </span>
      <span>{label}</span>
    </button>
  );
}

function normalizeVehicle(vehicle: Vehicle, flows: PricingFlowSummary[]) {
  const fallbackFlowIds = [
    vehicle.eligibleHome ? "home" : "",
    vehicle.eligibleOffice ? "office" : "",
    vehicle.eligibleSmall ? "small" : "",
  ].filter(Boolean);
  const eligibleFlowIds = vehicle.eligibleFlowIds?.length ? vehicle.eligibleFlowIds : fallbackFlowIds.length ? fallbackFlowIds : flows.map((flow) => flow.id);

  return {
    ...vehicle,
    eligibleFlowIds,
    eligibleHome: eligibleFlowIds.includes("home"),
    eligibleOffice: eligibleFlowIds.includes("office"),
    eligibleSmall: eligibleFlowIds.includes("small"),
  };
}

export default function VehicleManager() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(defaultVehicles);
  const [flows, setFlows] = useState<PricingFlowSummary[]>([
    { id: "home", title: "Home Move" },
    { id: "office", title: "Office Move" },
    { id: "small", title: "Small Move" },
  ]);
  const [bookingsByVehicle, setBookingsByVehicle] = useState<Record<string, VehicleBookingSummary[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [collapsedVehicles, setCollapsedVehicles] = useState<string[]>([]);

  useEffect(() => {
    let isCancelled = false;

    async function loadVehicles() {
      const response = await fetch("/api/admin/vehicles", { cache: "no-store" });
      const data = (await response.json().catch(() => null)) as VehicleResponse | null;
      const nextFlows = data?.flows?.length ? data.flows : flows;

      if (!isCancelled && response.ok && data?.vehicles) {
        setFlows(nextFlows);
        setVehicles(data.vehicles.map((vehicle) => normalizeVehicle(vehicle, nextFlows)));
        setBookingsByVehicle(data.bookingsByVehicle || {});
      }

      if (!isCancelled) setIsLoading(false);
    }

    loadVehicles();

    return () => {
      isCancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const activeVehicles = vehicles.filter((vehicle) => vehicle.active);
    const assignedBookings = Object.values(bookingsByVehicle).reduce((total, items) => total + items.length, 0);
    return [
      { label: "Active vehicles", value: activeVehicles.length },
      { label: "Daily capacity", value: activeVehicles.reduce((total, vehicle) => total + vehicle.maxMovesPerDay, 0) },
      { label: "Heavy capable", value: activeVehicles.filter((vehicle) => vehicle.eligibleLargeHeavy).length },
      { label: "Assigned bookings", value: assignedBookings },
    ];
  }, [bookingsByVehicle, vehicles]);

  function updateVehicle(id: string, patch: Partial<Vehicle>) {
    setVehicles((items) => items.map((vehicle) => (vehicle.id === id ? { ...vehicle, ...patch } : vehicle)));
    setStatus("Unsaved changes");
  }

  function toggleFlow(vehicle: Vehicle, flowId: string) {
    const currentIds = vehicle.eligibleFlowIds || [];
    const nextIds = currentIds.includes(flowId) ? currentIds.filter((id) => id !== flowId) : [...currentIds, flowId];

    updateVehicle(vehicle.id, {
      eligibleFlowIds: nextIds,
      eligibleHome: nextIds.includes("home"),
      eligibleOffice: nextIds.includes("office"),
      eligibleSmall: nextIds.includes("small"),
    });
  }

  function addVehicle() {
    setVehicles((items) => [...items, defaultVehicle(flows.map((flow) => flow.id))]);
    setStatus("Unsaved changes");
  }

  function deleteVehicle(id: string) {
    setVehicles((items) => items.filter((vehicle) => vehicle.id !== id));
    setCollapsedVehicles((items) => items.filter((item) => item !== id));
    setStatus("Unsaved changes");
  }

  function toggleCollapsedVehicle(id: string) {
    setCollapsedVehicles((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id]));
  }

  async function saveVehicles() {
    setIsSaving(true);
    const response = await fetch("/api/admin/vehicles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vehicles }),
    });

    setStatus(response.ok ? "Saved" : "Could not save");
    setIsSaving(false);
  }

  if (isLoading) {
    return <div className="rounded-[0.75rem] border border-[#E5E7EB] bg-white p-6 text-[0.9rem] font-black text-[#071226]">Loading vehicles...</div>;
  }

  return (
    <section className="overflow-hidden rounded-[0.75rem] border border-[#E5E7EB] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-4">
        <div>
          <h2 className="text-[1.05rem] font-black text-[#071226]">Vehicles</h2>
          <p className="mt-1 text-[0.78rem] font-medium text-[#586174]">Fleet capacity, pricing-flow eligibility, and booking assignments.</p>
        </div>
        <div className="flex items-center gap-3">
          {status ? <span className={`text-[0.78rem] font-black ${status === "Saved" ? "text-[#16A34A]" : "text-[#FF7900]"}`}>{status}</span> : null}
          <Button type="button" variant="outline" onClick={addVehicle} className="rounded-[0.55rem] border-[#E5E7EB] bg-white px-4 py-2 text-[0.82rem] font-black text-[#071226] hover:border-[#FF7900]">
            Add vehicle
          </Button>
          <Button type="button" onClick={saveVehicles} disabled={isSaving} className="rounded-[0.55rem] bg-[#FF7900] px-4 py-2 text-[0.82rem] font-black text-white hover:bg-[#f06f00] disabled:opacity-60">
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>

      <div className="grid gap-3 border-b border-[#E5E7EB] bg-[#F8FAFC] p-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <div key={item.label} className="rounded-[0.7rem] border border-[#E5E7EB] bg-white px-4 py-3">
            <p className="text-[0.72rem] font-black uppercase tracking-[0.1em] text-[#586174]">{item.label}</p>
            <p className="mt-2 text-[1.5rem] font-black leading-none text-[#071226]">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 bg-[#FBFCFD] p-5">
        {vehicles.map((vehicle) => {
          const vehicleBookings = bookingsByVehicle[vehicle.id] || [];
          const isCollapsed = collapsedVehicles.includes(vehicle.id);
          const eligibleFlowTitles = flows.filter((flow) => vehicle.eligibleFlowIds?.includes(flow.id)).map((flow) => flow.title);

          return (
            <article key={vehicle.id} className="rounded-[0.8rem] border border-[#E5E7EB] bg-white">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEF0F3] px-4 py-4">
                <div className="min-w-0 flex-1">
                  <input
                    value={vehicle.name}
                    onChange={(event) => updateVehicle(vehicle.id, { name: event.target.value })}
                    className="w-full rounded-[0.5rem] border border-transparent bg-transparent px-2 py-1 text-[1rem] font-black text-[#071226] outline-none focus:border-[#E5E7EB] focus:bg-white"
                  />
                  <input
                    value={vehicle.registration}
                    onChange={(event) => updateVehicle(vehicle.id, { registration: event.target.value })}
                    className="mt-1 w-full rounded-[0.5rem] border border-transparent bg-transparent px-2 py-1 text-[0.8rem] font-bold uppercase tracking-[0.08em] text-[#586174] outline-none focus:border-[#E5E7EB] focus:bg-white"
                    placeholder="Registration"
                  />
                  <div className="mt-2 flex flex-wrap gap-2 text-[0.72rem] font-black">
                    <span className={`rounded-full px-2 py-1 ${vehicle.active ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#EEF0F3] text-[#586174]"}`}>{vehicle.active ? "Active" : "Inactive"}</span>
                    <span className="rounded-full bg-[#F8FAFC] px-2 py-1 text-[#586174]">{vehicle.maxMovesPerDay} move{vehicle.maxMovesPerDay === 1 ? "" : "s"}/day</span>
                    <span className="rounded-full bg-[#F8FAFC] px-2 py-1 text-[#586174]">{eligibleFlowTitles.length ? eligibleFlowTitles.join(", ") : "No flows"}</span>
                    {vehicle.eligibleLargeHeavy ? <span className="rounded-full bg-[#FFF3E7] px-2 py-1 text-[#FF7900]">Large/heavy</span> : null}
                    {vehicleBookings.length ? <span className="rounded-full bg-[#F8FAFC] px-2 py-1 text-[#586174]">{vehicleBookings.length} booking{vehicleBookings.length === 1 ? "" : "s"}</span> : null}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <SwitchToggle checked={vehicle.active} label={vehicle.active ? "Active" : "Inactive"} onChange={() => updateVehicle(vehicle.id, { active: !vehicle.active })} />
                  <Button type="button" variant="outline" onClick={() => toggleCollapsedVehicle(vehicle.id)} className="h-10 rounded-[0.55rem] border-[#E5E7EB] bg-white px-3 text-[0.78rem] font-black text-[#071226] hover:border-[#FF7900]">
                    {isCollapsed ? "Expand" : "Collapse"}
                  </Button>
                  <Button type="button" variant="destructive" onClick={() => deleteVehicle(vehicle.id)} className="h-10 px-3 text-[0.78rem] font-black">
                    Remove
                  </Button>
                </div>
              </div>

              {!isCollapsed ? (
              <>
              <div className="grid gap-4 px-4 py-4 xl:grid-cols-[14rem_1fr]">
                <label className="block rounded-[0.65rem] border border-[#E5E7EB] bg-[#F8FAFC] p-3">
                  <span className="text-[0.76rem] font-black uppercase tracking-[0.1em] text-[#586174]">Max moves per day</span>
                  <div className="mt-3 flex items-center gap-2">
                    <button type="button" disabled={vehicle.maxMovesPerDay <= 1} onClick={() => updateVehicle(vehicle.id, { maxMovesPerDay: Math.max(1, vehicle.maxMovesPerDay - 1) })} className="h-9 w-9 rounded-full border border-[#E5E7EB] bg-white text-[1rem] font-black text-[#071226] disabled:opacity-35">
                      -
                    </button>
                    <input type="number" min={1} max={20} value={vehicle.maxMovesPerDay} onChange={(event) => updateVehicle(vehicle.id, { maxMovesPerDay: Number(event.target.value) })} className="h-10 w-16 rounded-[0.55rem] border border-[#E5E7EB] bg-white px-3 text-center text-[1rem] font-black text-[#071226] outline-none focus:border-[#FF7900]" />
                    <button type="button" disabled={vehicle.maxMovesPerDay >= 20} onClick={() => updateVehicle(vehicle.id, { maxMovesPerDay: Math.min(20, vehicle.maxMovesPerDay + 1) })} className="h-9 w-9 rounded-full bg-[#FF7900] text-[1rem] font-black text-white disabled:opacity-35">
                      +
                    </button>
                  </div>
                </label>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-[0.65rem] border border-[#E5E7EB] bg-[#F8FAFC] p-3">
                    <p className="text-[0.76rem] font-black uppercase tracking-[0.1em] text-[#586174]">Pricing flows this vehicle can handle</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {flows.map((flow) => (
                        <button key={flow.id} type="button" onClick={() => toggleFlow(vehicle, flow.id)} className={toggleClass(Boolean(vehicle.eligibleFlowIds?.includes(flow.id)))}>
                          {flow.title}
                        </button>
                      ))}
                    </div>
                    <p className="mt-3 text-[0.72rem] font-bold text-[#586174]">These labels come from the Pricing Flow config, so add/remove flows there and they appear here.</p>
                  </div>

                  <div className="rounded-[0.65rem] border border-[#E5E7EB] bg-[#F8FAFC] p-3">
                    <p className="text-[0.76rem] font-black uppercase tracking-[0.1em] text-[#586174]">Vehicle capability</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" onClick={() => updateVehicle(vehicle.id, { eligibleLargeHeavy: !vehicle.eligibleLargeHeavy })} className={toggleClass(vehicle.eligibleLargeHeavy)}>
                        Large/heavy capable
                      </button>
                    </div>
                    <p className="mt-3 text-[0.72rem] font-bold text-[#586174]">The funnel asks for this when the selected options indicate a heavier job.</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#EEF0F3] px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[0.82rem] font-black text-[#071226]">Booking log</p>
                    <p className="mt-1 text-[0.72rem] font-bold text-[#586174]">{vehicleBookings.length ? `${vehicleBookings.length} assigned booking${vehicleBookings.length === 1 ? "" : "s"}` : "No bookings assigned to this vehicle yet."}</p>
                  </div>
                </div>

                {vehicleBookings.length ? (
                  <div className="mt-3 overflow-hidden rounded-[0.65rem] border border-[#E5E7EB]">
                    <div className="divide-y divide-[#EEF0F3]">
                      {vehicleBookings.map((booking) => (
                        <div key={booking.id} className="grid gap-2 bg-white px-3 py-3 text-[0.78rem] sm:grid-cols-[7rem_6rem_1fr_8rem_6rem] sm:items-center">
                          <span className="font-black text-[#071226]">{booking.date || "No date"}</span>
                          <span className="font-bold text-[#586174]">{booking.time || "-"}</span>
                          <span className="truncate font-bold text-[#071226]" title={`${booking.customer} ${booking.moveType} ${booking.moveSize}`}>
                            {booking.customer} · {booking.moveSize || booking.moveType || "Move"}
                          </span>
                          <span className="font-black text-[#FF7900]">{money(booking.amount)}</span>
                          <span className="justify-self-start rounded-full bg-[#F8FAFC] px-2 py-1 text-[0.68rem] font-black text-[#586174] sm:justify-self-end">{booking.status || "new"}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
              </>
              ) : null}
            </article>
          );
        })}

        {vehicles.length === 0 ? (
          <div className="rounded-[0.8rem] border border-dashed border-[#D8DEE8] bg-white px-4 py-8 text-center">
            <p className="text-[0.9rem] font-black text-[#071226]">No vehicles configured.</p>
            <Button type="button" onClick={addVehicle} className="mt-3 rounded-[0.55rem] bg-[#071226] px-4 py-2 text-[0.82rem] font-black text-white hover:bg-[#111C30]">
              Add vehicle
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
