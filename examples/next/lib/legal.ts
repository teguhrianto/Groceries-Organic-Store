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
    "This is example policy copy for the Freshcery demo storefront. It explains what a farm-direct store would collect and how it would use it. Replace it with a policy reviewed for your business before launch.",
  updated: "8 December 2026",
  sections: [
    {
      id: "who-we-are",
      title: "Who we are",
      paragraphs: [
        "Freshcery is a demonstration storefront for the Freshcery UI kit. In this demo, accounts, orders and preferences are stored in your browser's localStorage. No account or order data is sent to a server by the demo.",
        "For a production store, this section would identify the legal entity, its registered address and a data protection contact.",
      ],
    },
    {
      id: "what-we-collect",
      title: "What we collect",
      paragraphs: [
        "A production grocery store typically collects the information needed to pick, pack and deliver an order, and to support you afterwards.",
      ],
      items: [
        "Contact details: name, email address and phone number.",
        "Delivery details: address, delivery notes and preferred window.",
        "Order details: products, quantities, prices, payment status and order history.",
        "Account details: preferences, saved addresses and communication choices.",
        "Technical data: device, browser and basic usage information if analytics are enabled.",
      ],
    },
    {
      id: "how-we-use-it",
      title: "How we use it",
      paragraphs: [
        "We use your information to fulfil orders, communicate about deliveries, answer support requests and improve the store. We only send marketing messages when you have asked for them, and every message includes an unsubscribe link.",
        "We do not sell personal data. We do not use your data to make automated decisions that have a legal or similarly significant effect on you.",
      ],
    },
    {
      id: "cookies",
      title: "Local storage and cookies",
      paragraphs: [
        "The demo uses localStorage for the basket, the demo account and your theme preference. These values stay in your browser and can be cleared from your browser settings or with the reset control in account settings.",
        "A production store would use a small number of essential cookies for authentication and checkout, and would ask for consent before setting analytics or marketing cookies.",
      ],
    },
    {
      id: "sharing",
      title: "Sharing",
      paragraphs: [
        "To deliver an order, a real store shares the minimum necessary information with growers, delivery partners and payment processors. Those providers are contractually required to protect it and to use it only for the service they provide.",
        "We may disclose information if required by law, or to protect the rights, safety and property of our customers, staff or growers.",
      ],
    },
    {
      id: "rights",
      title: "Your rights",
      paragraphs: [
        "Depending on where you live, you may have the right to access, correct, delete, restrict or object to the processing of your personal data, and to receive a portable copy. You can exercise these rights by contacting us.",
        "You also have the right to complain to your local data protection authority. We would appreciate the chance to resolve the issue first.",
      ],
    },
    {
      id: "retention",
      title: "Retention",
      paragraphs: [
        "We keep order and tax records for as long as the law requires. Account details are kept while your account is active and for a short period afterwards in case you return. Marketing preferences are kept until you withdraw them.",
        "Demo data in this browser is kept until you reset it or clear your browser storage.",
      ],
    },
    {
      id: "contact",
      title: "Contact",
      paragraphs: [
        "Questions about privacy can go to hello@freshcery.example. For a production store, add a postal address and the name of your data protection officer or representative if one is required.",
      ],
    },
  ],
};

export const terms: LegalDocument = {
  eyebrow: "The small print",
  title: "Terms & conditions",
  intro:
    "These are example terms for the Freshcery demo storefront. They are written to be readable, not to replace legal advice. Have a lawyer review your own terms before taking real orders.",
  updated: "8 December 2026",
  sections: [
    {
      id: "demo",
      title: "About this demo",
      paragraphs: [
        "This site is a template and demonstration. Orders placed here are stored locally in your browser and are not sent to a real fulfilment service. No payment is taken and no food is delivered.",
        "The checkout uses a local REST stub to demonstrate the order flow. It is not a production commerce service.",
      ],
    },
    {
      id: "orders",
      title: "Orders and availability",
      paragraphs: [
        "In a production store, an order is an offer to buy. It is accepted when the store confirms it, usually by email. Produce is seasonal and limited; if an item is unavailable we will contact you before substituting or refunding it.",
        "We may limit quantities to keep the harvest fair, and we may refuse an order where there is a genuine reason, such as suspected fraud or an undeliverable address.",
      ],
    },
    {
      id: "prices",
      title: "Prices and payment",
      paragraphs: [
        "Prices are shown in the store's currency and include applicable taxes unless stated otherwise. Delivery is free over the threshold shown in the basket; below that a flat fee applies.",
        "Payment is taken by a third-party payment provider. We do not store full card details. If a payment fails, the order is not confirmed.",
      ],
    },
    {
      id: "delivery",
      title: "Delivery",
      paragraphs: [
        "Delivery windows are estimates, not guarantees. Weather, traffic and the harvest can move things. If we expect a significant delay, we will contact you.",
        "You are responsible for providing a safe delivery location and accurate address. If we cannot deliver because of an inaccessible address, we may need to charge for a second attempt.",
      ],
    },
    {
      id: "returns",
      title: "Returns and freshness",
      paragraphs: [
        "Fresh produce is perishable, so the usual distance-selling cancellation right may not apply once an order is dispatched. If something arrives damaged, spoiled or missing, contact us within 24 hours and we will refund or replace it.",
        "We may ask for a photo for quality tracking, but we will not make a refund unnecessarily difficult.",
      ],
    },
    {
      id: "accounts",
      title: "Accounts",
      paragraphs: [
        "You are responsible for keeping your sign-in details secure and for activity under your account. Tell us promptly if you think someone else has access.",
        "In this demo, authentication is mocked and passwords are not stored. Do not use a real password.",
      ],
    },
    {
      id: "acceptable-use",
      title: "Acceptable use",
      paragraphs: [
        "Do not use the site to break the law, interfere with its operation, scrape it at scale, or attempt to access another customer's account or data. We may suspend access where there is a genuine security or abuse concern.",
      ],
    },
    {
      id: "ip",
      title: "Intellectual property",
      paragraphs: [
        "The Freshcery UI code is released under the MIT License. The Freshcery name, logo and demo copy are example brand assets; replace them before launching your own store. Product photography is used under the Unsplash License and should be replaced for commercial use.",
      ],
    },
    {
      id: "liability",
      title: "Liability",
      paragraphs: [
        "Nothing in these terms limits liability that cannot be limited by law, including for death or personal injury caused by negligence, or for fraud.",
        "Subject to that, a production store would limit its liability for indirect or consequential loss and cap direct loss at the value of the affected order. This demo is provided as-is, without warranties.",
      ],
    },
    {
      id: "changes",
      title: "Changes and contact",
      paragraphs: [
        "We may update these terms as the store changes. Material changes will be communicated before they take effect. The date at the top shows when this version was published.",
        "Questions? Email hello@freshcery.example.",
      ],
    },
  ],
};
