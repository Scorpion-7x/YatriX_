import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { razorpayCheckout } from "../payments.js";
import { formatINR, timeAgo } from "../utils.js";
import { Alert, Spinner } from "./ui.jsx";

// "Group & pay" tab of a trip: members, how the budget is split, and paying your share.
export default function GroupPayments({ trip, me, onLeft }) {
  const [group, setGroup] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [demo, setDemo] = useState(null); // { order, resolve } while the demo checkout is open

  const load = useCallback(
    () => api.getGroup(trip.trip_id).then(setGroup).catch((e) => setError(e.message)),
    [trip.trip_id]
  );
  useEffect(() => {
    load();
  }, [load]);

  // Every change returns the fresh group summary
  const run = async (fn) => {
    setError("");
    setNotice("");
    try {
      const res = await fn();
      if (res?.members) setGroup((g) => ({ ...g, ...res }));
      if (res?.message) setNotice(res.message);
      return res;
    } catch (e) {
      setError(e.message);
      throw e;
    }
  };

  const pay = async (amount, note) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const order = await api.createPaymentOrder(trip.trip_id, amount, note);
      const result =
        order.mode === "razorpay" ? await razorpayCheckout(order) : await new Promise((resolve) => setDemo({ order, resolve }));
      setDemo(null);

      if (result.status === "paid") {
        const res = await api.verifyPayment({ payment_id: order.payment_id, ...result.response });
        setNotice(res.message);
      } else {
        await api.failPayment(order.payment_id, result.status === "failed" ? result.reason : "Checkout closed").catch(() => {});
        if (result.status === "failed") setError(`Payment failed: ${result.reason}`);
        else setNotice("Payment cancelled. Nothing was charged.");
      }
      await load();
    } catch (e) {
      setDemo(null);
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (!group) return error ? <Alert>{error}</Alert> : <Spinner />;

  const mine = group.members.find((m) => m.user_id === me);
  const { totals } = group;
  const leave = async () => {
    try {
      await api.removeMember(trip.trip_id, me);
      onLeft();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section className="space-y-6" data-testid="group-tab">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-bold">Group & payments</h2>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            group.gateway.mode === "razorpay" ? "bg-sea/10 text-sea" : "bg-saffron/20 text-amber-900"
          }`}
        >
          {group.gateway.mode === "razorpay" ? "🔒 Razorpay · test mode" : "🧪 Demo mode · no real money"}
        </span>
      </div>

      <div className="space-y-3">
        <Alert onClose={() => setError("")}>{error}</Alert>
        <Alert type="success" onClose={() => setNotice("")}>{notice}</Alert>
      </div>

      <FundingBar totals={totals} members={group.members.length} />

      {mine && <MyShare key={mine.paid_amount} mine={mine} busy={busy} onPay={pay} />}

      <MembersTable group={group} trip={trip} me={me} run={run} />

      {!group.is_owner && mine?.paid_amount === 0 && (
        <button className="btn-ghost !text-red-700" onClick={leave}>
          Leave this trip
        </button>
      )}

      <History payments={group.payments} />

      {demo && <DemoCheckout order={demo.order} onResult={demo.resolve} />}
    </section>
  );
}

function FundingBar({ totals, members }) {
  const target = totals.budget ?? totals.shares_total;
  return (
    <div className="card">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="eyebrow">Collected from the group</p>
          <p className="mt-1 text-3xl font-bold" data-testid="collected">
            {formatINR(totals.collected)}
            <span className="text-lg font-normal text-ink-soft"> of {target ? formatINR(target) : "no budget set"}</span>
          </p>
        </div>
        <p className="text-sm font-bold text-ink-soft">
          {totals.fully_funded ? "🎉 Fully funded!" : target ? `${formatINR(totals.remaining)} to go · ${members} people` : `${members} people`}
        </p>
      </div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-line/70">
        <div
          className={`h-full rounded-full transition-all duration-700 ${totals.fully_funded ? "bg-sea" : "bg-clay"}`}
          style={{ width: `${totals.percent}%` }}
          role="progressbar"
          aria-valuenow={totals.percent}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      {totals.budget != null && totals.shares_total !== totals.budget && (
        <p className="mt-3 text-xs font-bold text-amber-800">
          Shares add up to {formatINR(totals.shares_total)}, but the trip budget is {formatINR(totals.budget)}.
        </p>
      )}
    </div>
  );
}

function MyShare({ mine, busy, onPay }) {
  const hasShare = mine.share_amount > 0;
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const value = Number(amount) || (hasShare ? mine.remaining : 0);

  if (hasShare && mine.remaining === 0)
    return (
      <div className="card flex items-center gap-4 !border-sea/40 !bg-sea/5">
        <span className="text-4xl">✅</span>
        <div>
          <p className="text-xl font-bold">You're all paid up</p>
          <p className="text-sm text-ink-soft">You paid your full share of {formatINR(mine.share_amount)}.</p>
        </div>
      </div>
    );

  const submit = (e) => {
    e.preventDefault();
    if (value < 1) return;
    onPay(Number(amount) || undefined, note.trim() || undefined);
  };

  return (
    <form onSubmit={submit} className="card space-y-4 !border-clay/40" data-testid="my-share">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Your share</p>
          {hasShare ? (
            <p className="mt-1 text-2xl font-bold">
              {formatINR(mine.remaining)} <span className="text-base font-normal text-ink-soft">left of {formatINR(mine.share_amount)}</span>
            </p>
          ) : (
            <p className="mt-1 text-sm text-ink-soft">No budget split yet. You can still chip in any amount.</p>
          )}
        </div>
        {mine.paid_amount > 0 && <p className="text-sm font-bold text-sea">Paid so far: {formatINR(mine.paid_amount)}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="flex min-w-40 flex-1 items-center gap-2 rounded-xl border border-line bg-paper px-3 focus-within:border-ink">
          <span className="font-bold text-ink-soft">₹</span>
          <input
            type="number"
            min="1"
            max={hasShare ? mine.remaining : 500000}
            className="w-full bg-transparent py-2.5 outline-none"
            placeholder={hasShare ? `${mine.remaining} (full amount)` : "Amount"}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-label="Amount to pay"
          />
        </label>
        <input className="input min-w-40 flex-1" placeholder="Note (optional), e.g. hotel advance" value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} aria-label="Payment note" />
        <button className="btn-primary" disabled={busy || value < 1}>
          {busy ? "Opening checkout…" : `Pay ${formatINR(value)}`}
        </button>
      </div>
      <p className="text-xs text-ink-soft">Pay all at once or in parts. UPI, cards and netbanking go through the payment gateway; YatriX never sees your card details.</p>
    </form>
  );
}

function MembersTable({ group, trip, me, run }) {
  const [email, setEmail] = useState("");
  const [editing, setEditing] = useState(null); // user_id whose share is being edited
  const [shareInput, setShareInput] = useState("");

  const add = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await run(() => api.addMember(trip.trip_id, email.trim()));
      setEmail("");
    } catch {
      /* shown by run */
    }
  };
  const saveShare = async (userId) => {
    try {
      await run(() => api.setShare(trip.trip_id, userId, Math.max(0, Math.round(Number(shareInput) || 0))));
      setEditing(null);
    } catch {
      /* shown by run */
    }
  };

  return (
    <div className="card !p-0 overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sand/60 px-5 py-3">
        <p className="font-display text-xl font-bold">Travellers ({group.members.length})</p>
        {group.is_owner && group.split_mode === "custom" && (
          <button className="text-sm font-bold text-clay hover:underline" onClick={() => run(() => api.splitEqually(trip.trip_id)).catch(() => {})}>
            ⚖️ Split equally
          </button>
        )}
        {group.split_mode === "equal" && <span className="text-xs font-bold text-ink-soft">Budget split equally</span>}
      </header>
      <ul className="divide-y divide-line" data-testid="members">
        {group.members.map((m) => {
          const status =
            m.share_amount > 0 && m.remaining === 0
              ? { label: "Paid", cls: "bg-sea/10 text-sea" }
              : m.paid_amount > 0
                ? { label: "Part paid", cls: "bg-saffron/20 text-amber-900" }
                : { label: "Pending", cls: "bg-line/70 text-ink-soft" };
          return (
            <li key={m.user_id} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink font-bold text-sand">{m.name[0]?.toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">
                  {m.name} {m.user_id === me && <span className="text-ink-soft">(you)</span>}
                  {m.role === "owner" && <span className="ml-2 rounded-full bg-clay/10 px-2 py-0.5 text-xs text-clay-dark">Organiser</span>}
                </p>
                <p className="truncate text-xs text-ink-soft">{m.email}</p>
              </div>
              {editing === m.user_id ? (
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    className="input !w-28 !py-1.5"
                    value={shareInput}
                    onChange={(e) => setShareInput(e.target.value)}
                    aria-label={`Share for ${m.name}`}
                    autoFocus
                  />
                  <button className="btn-dark !px-3 !py-1.5 !text-xs" onClick={() => saveShare(m.user_id)}>
                    Save
                  </button>
                  <button className="btn !px-3 !py-1.5 !text-xs" onClick={() => setEditing(null)}>
                    ✕
                  </button>
                </div>
              ) : (
                <div className="text-right text-sm">
                  <p className="font-bold">
                    {formatINR(m.paid_amount)} <span className="font-normal text-ink-soft">/ {formatINR(m.share_amount)}</span>
                  </p>
                  {group.is_owner && (
                    <button
                      className="text-xs font-bold text-clay hover:underline"
                      onClick={() => {
                        setEditing(m.user_id);
                        setShareInput(String(m.share_amount));
                      }}
                    >
                      Edit share
                    </button>
                  )}
                </div>
              )}
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${status.cls}`}>{status.label}</span>
              {group.is_owner && m.role !== "owner" && m.paid_amount === 0 && (
                <button
                  className="rounded-full px-2 py-1 text-sm text-ink-soft hover:bg-red-50 hover:text-red-700"
                  aria-label={`Remove ${m.name}`}
                  title="Remove from trip"
                  onClick={() => run(() => api.removeMember(trip.trip_id, m.user_id)).catch(() => {})}
                >
                  ✕
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {group.is_owner && (
        <form onSubmit={add} className="flex flex-wrap gap-2 border-t border-line bg-sand/40 px-5 py-4">
          <input
            type="email"
            className="input min-w-52 flex-1"
            placeholder="Friend's YatriX email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-label="Member email"
          />
          <button className="btn-dark">+ Add to trip</button>
        </form>
      )}
    </div>
  );
}

function History({ payments }) {
  if (!payments.length) return null;
  return (
    <div>
      <h3 className="mb-3 text-xl font-bold">Payment history</h3>
      <ul className="space-y-2" data-testid="history">
        {payments.map((p) => (
          <li key={p.payment_id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3 text-sm">
            <span className="text-xl">{p.status === "paid" ? "💸" : "⚠️"}</span>
            <div className="min-w-0 flex-1">
              <p className="font-bold">
                {p.name} {p.status === "paid" ? "paid" : "tried to pay"} {formatINR(p.amount)}
                {p.note && <span className="font-normal text-ink-soft"> · {p.note}</span>}
              </p>
              <p className="truncate font-mono text-[11px] text-ink-soft">
                {p.provider_payment_id || p.payment_id} · {timeAgo(p.paid_at || p.created_at)}
              </p>
            </div>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.status === "paid" ? "bg-sea/10 text-sea" : "bg-red-50 text-red-700"}`}>
              {p.status === "paid" ? "Success" : "Failed"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Pretend checkout used when the backend has no Razorpay keys (demo mode)
function DemoCheckout({ order, onResult }) {
  const [method, setMethod] = useState("upi");
  const [processing, setProcessing] = useState(false);
  const paid = () => {
    setProcessing(true);
    setTimeout(
      () =>
        onResult({
          status: "paid",
          response: {
            razorpay_order_id: order.order_id,
            razorpay_payment_id: `demo_pay_${Math.random().toString(36).slice(2, 12)}`,
            razorpay_signature: "",
          },
        }),
      900
    );
  };
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4" role="dialog" aria-label="Demo checkout">
      <div className="fade-in w-full max-w-sm overflow-hidden rounded-2xl bg-paper shadow-2xl">
        <div className="bg-ink px-5 py-4 text-sand">
          <p className="font-mono text-[11px] uppercase tracking-widest text-saffron">Demo checkout · test only</p>
          <p className="mt-1 text-lg font-bold">{order.description}</p>
          <p className="text-3xl font-bold">{formatINR(order.amount)}</p>
        </div>
        <div className="space-y-2 p-5">
          {[
            ["upi", "📱 UPI", "success@razorpay"],
            ["card", "💳 Card", "4111 1111 1111 1111"],
            ["netbanking", "🏦 Netbanking", "Test bank"],
          ].map(([value, label, hint]) => (
            <label
              key={value}
              className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 ${method === value ? "border-ink bg-sand/60" : "border-line"}`}
            >
              <span className="flex items-center gap-2 font-bold">
                <input type="radio" name="method" checked={method === value} onChange={() => setMethod(value)} />
                {label}
              </span>
              <span className="font-mono text-xs text-ink-soft">{hint}</span>
            </label>
          ))}
          <button className="btn-primary mt-2 w-full" onClick={paid} disabled={processing}>
            {processing ? "Processing…" : `Pay ${formatINR(order.amount)}`}
          </button>
          <div className="flex justify-between pt-1 text-xs font-bold">
            <button className="text-red-700 hover:underline" disabled={processing} onClick={() => onResult({ status: "failed", reason: "Bank declined (simulated)" })}>
              Simulate failure
            </button>
            <button className="text-ink-soft hover:underline" disabled={processing} onClick={() => onResult({ status: "dismissed" })}>
              Cancel
            </button>
          </div>
          <p className="pt-2 text-center text-[11px] text-ink-soft">Add Razorpay test keys to the backend .env to use the real gateway.</p>
        </div>
      </div>
    </div>
  );
}
