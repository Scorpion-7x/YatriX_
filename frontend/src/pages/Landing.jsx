import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

const available = [
  { icon: "🪄", title: "Smart Travel Planning", text: "Tell us your budget, interests and travel type. Get a day-by-day plan built from real places." },
  { icon: "🌧️", title: "Adaptive Plans", text: "Bad weather on a trip day? See which outdoor plans are affected and fix them in one click." },
  { icon: "🌏", title: "Discover Destinations", text: "Trending places with photos and full travel guides: where to go, when, what to eat and how to get there." },
  { icon: "👥", title: "Explore & Communities", text: "Join destination communities. Share posts, ask questions, run polls, vote and comment." },
  { icon: "💎", title: "Updates & Hidden Gems", text: "Live traveller updates and community-ranked hidden gems for the places you're visiting." },
  { icon: "🎫", title: "Trip Planner", text: "Create trips with start point, destination and dates — all kept in one place." },
  { icon: "🌦️", title: "Destination Weather", text: "Live conditions and a 7-day forecast, with your trip days highlighted." },
  { icon: "📍", title: "Saved Places", text: "Bookmark cities, monuments and food spots, pinned on OpenStreetMap." },
  { icon: "💳", title: "Group Trips & Payments", text: "Add friends to a trip, split the budget and let everyone pay their share securely with UPI or card." },
];

const coming = ["Memory Map & Travel Story"];

export default function Landing() {
  const { user } = useAuth();
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
        <div className="fade-in">
          <p className="eyebrow mb-4">Smart travel management</p>
          <h1 className="text-5xl font-bold leading-[1.05] md:text-7xl">
            Every journey, <em className="text-clay">one ticket.</em>
          </h1>
          <p className="mt-6 max-w-md text-lg text-ink-soft">
            YatriX brings your trips, destination weather and favourite places together — so planning feels like
            the start of the adventure, not a chore.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="btn-primary !px-7 !py-3 !text-base">
              Start planning →
            </Link>
            <Link to="/login" className="btn-ghost !px-7 !py-3 !text-base">
              I have an account
            </Link>
          </div>
        </div>

        {/* Decorative sample ticket */}
        <div className="fade-in relative" style={{ animationDelay: "120ms" }}>
          <div className="absolute -inset-4 -rotate-3 rounded-3xl bg-saffron/30" />
          <div className="relative flex rotate-1 overflow-hidden rounded-2xl border border-line bg-paper shadow-xl">
            <div className="flex-1 p-7">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft">Boarding pass</p>
              <div className="mt-6 flex items-center gap-3">
                <div>
                  <p className="font-mono text-5xl font-bold">DEL</p>
                  <p className="text-sm text-ink-soft">Delhi</p>
                </div>
                <div className="flex flex-1 items-center text-2xl text-clay">
                  <span className="flex-1 border-t-2 border-dashed border-line" />✈
                  <span className="flex-1 border-t-2 border-dashed border-line" />
                </div>
                <div className="text-right">
                  <p className="font-mono text-5xl font-bold">JAI</p>
                  <p className="text-sm text-ink-soft">Jaipur</p>
                </div>
              </div>
              <p className="mt-6 text-sm text-ink-soft">☀️ 27°C on arrival · 3 days</p>
            </div>
            <div className="perforation w-4 border-l-2 border-dashed border-line" />
            <div className="flex w-28 flex-col justify-center bg-ink p-4 text-sand">
              <p className="font-mono text-[10px] uppercase tracking-widest text-saffron">Gate</p>
              <p className="font-display text-3xl font-bold">YX</p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-saffron">Seat</p>
              <p className="font-bold">Window</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-line bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <p className="eyebrow mb-2">Available now</p>
          <h2 className="mb-10 text-4xl font-bold">Everything for your next trip</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {available.map((f) => (
              <div key={f.title} className="rounded-2xl border border-line bg-sand p-6">
                <div className="text-4xl">{f.icon}</div>
                <h3 className="mt-4 text-xl font-bold">{f.title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <p className="eyebrow mb-2">On the roadmap</p>
        <h2 className="mb-8 text-4xl font-bold">Where YatriX is heading</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {coming.map((c) => (
            <li key={c} className="flex items-center gap-3 rounded-xl border border-dashed border-line px-4 py-3 text-ink-soft">
              <span className="text-clay">◆</span> {c}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
