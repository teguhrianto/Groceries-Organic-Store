export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
  items?: string[];
}

export interface LegalDocument {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
}

export const privacy: LegalDocument = {
  eyebrow: "Your data",
  title: "Privacy policy",
  intro:
    "Example policy copy for the Freshcery demo. Accounts, baskets and preferences live in your browser's localStorage; no account or order data is sent to a server by this marketing demo.",
  updated: "8 December 2026",
  sections: [
    {
      id: "what-we-collect",
      title: "What we collect",
      paragraphs: ["A production grocery store collects what it needs to pick, pack and deliver an order, and to support you afterwards."],
      items: ["Contact details: name, email and phone.", "Delivery details: address, notes and preferred window.", "Order details: products, quantities and order history.", "Preferences and communication choices."],
    },
    {
      id: "how-we-use-it",
      title: "How we use it",
      paragraphs: ["We use your information to fulfil orders, communicate about deliveries, answer support requests and improve the store. We only send marketing messages when you have asked for them."],
    },
    {
      id: "local-storage",
      title: "Local storage and cookies",
      paragraphs: ["This demo uses localStorage for the basket, demo account and theme. You can clear it in your browser or reset it from account settings. A production store would use essential cookies for authentication and checkout, and ask for consent before analytics."],
    },
    {
      id: "sharing",
      title: "Sharing",
      paragraphs: ["A real store shares the minimum necessary information with growers, delivery partners and payment processors. We do not sell personal data."],
    },
    {
      id: "rights",
      title: "Your rights",
      paragraphs: ["Depending on where you live, you may have the right to access, correct, delete, restrict or object to the processing of your personal data, and to receive a portable copy. Contact hello@freshcery.example to exercise them."],
    },
    {
      id: "contact",
      title: "Contact",
      paragraphs: ["Questions about privacy can go to hello@freshcery.example. Replace this copy with a policy reviewed for your business before launch."],
    },
  ],
};

export const terms: LegalDocument = {
  eyebrow: "The small print",
  title: "Terms & conditions",
  intro:
    "Example terms for the Freshcery demo. They are readable, not legal advice. Have a lawyer review your own terms before taking real orders.",
  updated: "8 December 2026",
  sections: [
    {
      id: "demo",
      title: "About this demo",
      paragraphs: ["This site is a template and demonstration. Orders are stored locally or in a demo REST stub. No payment is taken and no food is delivered."],
    },
    {
      id: "orders",
      title: "Orders and availability",
      paragraphs: ["In a production store, an order is an offer to buy and is accepted when the store confirms it. Produce is seasonal and limited; if an item is unavailable we will contact you before substituting or refunding it."],
    },
    {
      id: "prices",
      title: "Prices and payment",
      paragraphs: ["Prices are shown in the store's currency and include applicable taxes unless stated otherwise. Payment is taken by a third-party payment provider; we do not store full card details."],
    },
    {
      id: "delivery",
      title: "Delivery",
      paragraphs: ["Delivery windows are estimates, not guarantees. Weather, traffic and the harvest can move things. If we expect a significant delay, we will contact you."],
    },
    {
      id: "returns",
      title: "Returns and freshness",
      paragraphs: ["Fresh produce is perishable, so the usual distance-selling cancellation right may not apply once dispatched. If something arrives damaged, spoiled or missing, contact us within 24 hours and we will refund or replace it."],
    },
    {
      id: "accounts",
      title: "Accounts and acceptable use",
      paragraphs: ["Keep your sign-in details secure and tell us if you think someone else has access. Do not use the site to break the law, interfere with its operation or access another customer's data."],
    },
    {
      id: "ip",
      title: "Intellectual property",
      paragraphs: ["The Freshcery UI code is released under the MIT License. The Freshcery name, logo and demo copy are example brand assets. Replace the demo photography before commercial use."],
    },
    {
      id: "contact",
      title: "Contact",
      paragraphs: ["Questions? Email hello@freshcery.example. Replace this copy with terms reviewed for your business before launch."],
    },
  ],
};
