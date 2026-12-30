// Each document doubles as a tiny labeled training example for routing.
export const kb = [
  [
    "Billing",
    "Duplicate charge",
    "double duplicate twice charged card payment payments bank transaction billing",
    "Two pending authorizations can appear for one order. If both charges have settled, please send the order ID and the two amounts for a billing review. Please leave out card numbers.",
  ],
  [
    "Billing",
    "Invoice copy",
    "invoice invoices VAT receipt tax billing PDF copy",
    "Open Billing → Documents and select the order to download its invoice. If the document is missing, please share the order ID.",
  ],
  [
    "Returns",
    "Refund timing",
    "refund refunded money status returned waiting days credit",
    "After a return passes inspection, a refund normally takes 5–10 business days to reach the original payment method. Can you share your return reference so we can check the stage?",
  ],
  [
    "Returns",
    "Exchange or return",
    "return exchange size wrong replacement fit policy",
    "For an unused item, start a return in Orders within 30 days of delivery. To change sizes, select Exchange and choose a replacement.",
  ],
  [
    "Delivery",
    "Tracking delays",
    "shipping shipped delayed late package delivery tracking shipment parcel lost courier missing transit arrived",
    "Tracking can pause for 48 hours between scans. If the last update is older, please share the order ID and last scan date so we can check with the carrier.",
  ],
  [
    "Delivery",
    "Address correction",
    "address redirect update shipping postcode destination change move",
    "An address can only be changed before dispatch. Please share the order ID so we can check its status before confirming any change.",
  ],
  [
    "Access",
    "Reset sign-in",
    "login locked access reset password account sign code email link expired",
    "Choose Forgot password on the sign-in screen and use the newest link within 15 minutes. Check your spam folder if it does not arrive. Never share your password or verification code.",
  ],
  [
    "Access",
    "Unknown activity",
    "hacked stolen unauthorized takeover suspicious unknown security account compromised",
    "Please reset your password from a trusted device and sign out of other sessions. A security specialist should review the activity. Never send passwords or codes.",
  ],
].map(([category, title, keys, answer], i) => ({
  id: "KB-" + (101 + i),
  category,
  title,
  keys,
  answer,
}));
export const sample = [
  [
    "Billed twice for one order",
    "My bank shows two card payments for order N-2084. I was charged twice. Can you help?",
  ],
  [
    "Parcel still in transit",
    "No tracking update for five days. Is my shipment lost?",
  ],
  ["Need my VAT invoice", "Can I get an invoice PDF for the tax office?"],
  [
    "Another login today",
    "Someone hacked my account. I see a suspicious login.",
  ],
  [
    "When will the credit arrive?",
    "Still waiting for a refund after my return.",
  ],
  [
    "Press collaboration",
    "Would your studio like to join a local summer festival?",
  ],
];
const words = (s) => s.toLowerCase().match(/[a-z]+/g) || [];
const bags = kb.map((a) => new Set(words(a.keys)));
const vocab = new Set(bags.flatMap((b) => [...b]));
const categories = [...new Set(kb.map((a) => a.category))];
const training = categories.map((category) => ({
  category,
  tokens: kb
    .filter((a) => a.category === category)
    .flatMap((a) => words(a.keys)),
}));
export function route(s) {
  const q = [...new Set(words(s).filter((w) => vocab.has(w)))];
  const risk =
    /hacked|stolen|unauthori[sz]ed|takeover|suspicious|compromised|fraud/i.test(
      s,
    );
  const rank = training
    .map(({ category, tokens }) => ({
      category,
      score: q.reduce(
        (v, w) =>
          v +
          Math.log(
            (1 + tokens.filter((t) => t === w).length) /
              (tokens.length + vocab.size),
          ),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score);
  const hits = kb
    .map((a, i) => {
      const terms = q.filter((t) => bags[i].has(t));
      return {
        ...a,
        terms,
        weight: terms.reduce(
          (t, w) =>
            t + Math.log((1 + kb.length) / bags.filter((b) => b.has(w)).length),
          0,
        ),
      };
    })
    .filter((h) => h.weight > 0)
    .sort((a, b) => b.weight - a.weight);
  let category = risk ? "Access" : q.length ? rank[0].category : "Unsorted";
  const pick = risk
    ? kb[7]
    : hits.find((h) => h.category === category) || hits[0];
  return {
    category,
    risk,
    hits,
    pick: pick?.id ?? "",
    manual: risk || !pick || q.length < 2,
  };
}
export function draft(id) {
  const article = kb.find((k) => k.id === id);
  return (
    "Hello,\n\n" +
    (article?.answer ||
      "Thanks for reaching out. I need a little more context to direct your request to the right person. Could you share what you need help with?") +
    "\n\nNorthline Support"
  );
}
export function ticket(title, body, id) {
  const result = route(title + " " + body);
  return {
    id,
    title,
    body,
    ...result,
    reply: draft(result.pick),
    status: "Open",
    log: ["Classified as " + result.category],
  };
}
