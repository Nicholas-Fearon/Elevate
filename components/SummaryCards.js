import { formatMoney } from "@/lib/format";

export default function SummaryCards({ summary }) {
  const items = [
    { label: "Total camps", value: summary.totalCamps },
    { label: "Upcoming camps", value: summary.upcomingCamps },
    { label: "Total bookings", value: summary.totalBookings },
    { label: "Confirmed bookings", value: summary.confirmedBookings }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="panel px-5 py-5">
          <p className="text-sm text-slate-500">{item.label}</p>
          <p className="mt-3 text-3xl font-black tracking-tight text-slateBlue">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
