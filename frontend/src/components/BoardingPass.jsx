import { Link } from "react-router-dom";
import { cityCode, daysUntil, formatDate, STATUS_STYLE, tripDays, tripStatus } from "../utils.js";

// A trip shown as a boarding pass. Clickable unless `asLink` is false.
export default function BoardingPass({ trip, asLink = true, large = false }) {
  const status = tripStatus(trip);
  const badge = STATUS_STYLE[status];
  const until = daysUntil(trip.start_date);

  const body = (
    <div
      className={`group flex overflow-hidden rounded-2xl border border-line bg-paper transition ${
        asLink ? "hover:-translate-y-0.5 hover:border-ink hover:shadow-lg" : ""
      }`}
    >
      {/* Main section */}
      <div className={`min-w-0 flex-1 ${large ? "p-5 md:p-8" : "p-4 md:p-5"}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft">
            YatriX · {trip.trip_id}
          </span>
          <span className="flex shrink-0 gap-1">
            {trip.member_count > 1 && (
              <span className="rounded-full bg-sea/10 px-2.5 py-0.5 text-xs font-bold text-sea" title="Group trip">
                👥 {trip.member_count}
              </span>
            )}
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}>{badge.label}</span>
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <City code={cityCode(trip.start_location)} name={trip.start_location} large={large} />
          <div className="flex flex-1 items-center gap-1 text-clay">
            <span className="h-px flex-1 border-t-2 border-dashed border-line" />
            <span className={large ? "text-3xl" : "text-xl"}>✈</span>
            <span className="h-px flex-1 border-t-2 border-dashed border-line" />
          </div>
          <City code={cityCode(trip.destination)} name={trip.destination} large={large} align="right" />
        </div>
        {trip.my_role === "member" && trip.owner_name && (
          <p className="mt-3 truncate text-xs font-bold text-sea">Group trip · planned by {trip.owner_name}</p>
        )}
      </div>

      {/* Perforated stub */}
      <div className="perforation w-4 shrink-0 border-l-2 border-dashed border-line" />
      <div className={`flex shrink-0 flex-col justify-center bg-ink text-sand ${large ? "w-28 p-4 md:w-48 md:p-6" : "w-28 p-3 md:w-32 md:p-4"}`}>
        <p className="font-mono text-[10px] uppercase tracking-widest text-saffron">Depart</p>
        <p className="font-bold">{formatDate(trip.start_date, { day: "numeric", month: "short" })}</p>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-saffron">Return</p>
        <p className="font-bold">{formatDate(trip.end_date, { day: "numeric", month: "short" })}</p>
        <p className="mt-2 text-xs text-sand/70">
          {tripDays(trip)} day{tripDays(trip) > 1 ? "s" : ""}
          {status === "upcoming" && ` · in ${until}d`}
        </p>
      </div>
    </div>
  );

  return asLink ? <Link to={`/trips/${trip.trip_id}`} className="block min-w-0">{body}</Link> : body;
}

function City({ code, name, large, align = "left" }) {
  return (
    <div className={`min-w-0 ${align === "right" ? "text-right" : ""}`}>
      <p className={`font-mono font-bold leading-none ${large ? "text-3xl md:text-5xl" : "text-2xl md:text-3xl"}`}>{code}</p>
      <p className="mt-1 truncate text-sm text-ink-soft">{name}</p>
    </div>
  );
}
