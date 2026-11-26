// Opens the payment gateway checkout for an order made by POST /api/payments/order.
// Razorpay mode loads the real Razorpay Checkout popup; demo mode is handled by <DemoCheckout>.
const RAZORPAY_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";
let scriptPromise = null;

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = RAZORPAY_SCRIPT;
      s.onload = () => resolve(window.Razorpay);
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error("Couldn't load Razorpay Checkout. Check your internet connection."));
      };
      document.body.appendChild(s);
    });
  }
  return scriptPromise;
}

// Resolves with { status: "paid", response } | { status: "dismissed" } | { status: "failed", reason }
export async function razorpayCheckout(order) {
  const Razorpay = await loadRazorpay();
  return new Promise((resolve) => {
    let lastFailure = null;
    const rz = new Razorpay({
      key: order.key_id,
      amount: order.amount_paise,
      currency: order.currency,
      name: order.name,
      description: order.description,
      order_id: order.order_id,
      prefill: order.prefill,
      theme: { color: "#c2410c" },
      handler: (response) => resolve({ status: "paid", response }),
      modal: {
        ondismiss: () => resolve(lastFailure ? { status: "failed", reason: lastFailure } : { status: "dismissed" }),
      },
    });
    // A failed attempt keeps the popup open so the user can retry; remember why it failed
    rz.on("payment.failed", (r) => (lastFailure = r?.error?.description || "Payment failed"));
    rz.open();
  });
}
