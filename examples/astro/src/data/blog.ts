export interface BlogSection {
  type: "p" | "h2" | "quote" | "list";
  text?: string;
  items?: string[];
  cite?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: number;
  image: string;
  imageAlt: string;
  author: { name: string; role: string };
  tags: string[];
  sections: BlogSection[];
}

export const posts: BlogPost[] = [
  {
    slug: "the-24-hour-harvest",
    title: "The 24-hour harvest, explained",
    excerpt:
      "What actually happens between clicking buy and a crate arriving at your door? A lot less warehouse, a lot more mud than you might expect.",
    category: "How we work",
    date: "2026-11-26",
    readTime: 6,
    image: "/editorial/farm-rows.jpg",
    imageAlt: "Rows of crops on a hillside farm at sunrise",
    author: { name: "Teguh Rianto", role: "Founder, Freshcery" },
    tags: ["farm to door", "logistics", "freshness"],
    sections: [
      { type: "p", text: "The clock does not start when you click buy. It starts the evening before, when your order lands on a grower's phone and they decide what to pick, how much to pick, and which rows can wait another day." },
      { type: "p", text: "Most grocery supply chains are built around a warehouse. Ours is built around a list. That single difference explains almost everything else: why the tomatoes taste different, why the bread sells out, and why you cannot order a strawberry in February." },
      { type: "h2", text: "6pm: the list goes out" },
      { type: "p", text: "Orders close at 8pm. The system groups the day's orders by grower and by route. At Cedar Grove that means a list of tomatoes, apples and herbs with quantities and delivery windows. The growers have already told us what is likely to be ready; the final call is theirs." },
      { type: "p", text: "This is the part that does not fit into a spreadsheet. A grower might say the spinach is better tomorrow, or that the strawberries are smaller than last week. We would rather adjust the list than sell something that is not ready." },
      { type: "h2", text: "5am: harvest" },
      { type: "p", text: "Picking begins at first light. Leafy things are cut first, while the field is cool. Roots are pulled next. Tomatoes are picked by colour and feel, not by size. Everything goes into crates that will come back to the farm on the next run." },
      { type: "quote", text: "The best storage technology we have is a plant that is still alive when it leaves the field.", cite: "Mateo Ríos, Solana Grove" },
      { type: "p", text: "By 8am the crates are at the depot. They are checked in, weighed, and sorted by route. Nothing sits in a chilled aisle pretending to be fresh. The gap between field and van is measured in hours, not days." },
      { type: "h2", text: "9am: the route" },
      { type: "p", text: "Route 4 leaves the depot with seven stops. Your driver has a phone with a list and a text message ready for each customer. The van is electric, the crates are returnable and the driver knows which door is blue." },
      { type: "list", items: ["Shorter shelf life, eaten sooner — which is the point.", "Smaller range, better average quality.", "Higher grower share, because there are fewer hands in the chain.", "More route planning, less warehouse space."] },
      { type: "p", text: "The result is not a perfect system. It is a shorter one. And shorter, it turns out, tastes better." },
    ],
  },
  {
    slug: "in-defence-of-the-ugly-tomato",
    title: "In defence of the ugly tomato",
    excerpt:
      "Supermarkets select for shape, colour and shelf life. Flavour is somewhere down the list. Here is why the cracked, knobbly ones are usually the best.",
    category: "Produce",
    date: "2026-11-12",
    readTime: 4,
    image: "/products/heirloom-tomatoes.jpg",
    imageAlt: "Ripe heirloom tomatoes on the vine",
    author: { name: "Maya Chen", role: "Food writer" },
    tags: ["tomatoes", "seasonality", "flavour"],
    sections: [
      { type: "p", text: "There is a particular kind of tomato that never makes it to a supermarket shelf. It is slightly lopsided. It has a crack near the stem. One side is riper than the other. It is, almost without exception, the tomato you want to eat." },
      { type: "p", text: "Commercial varieties are bred for uniformity, firmness and the ability to survive a week in transit. Flavour is a secondary concern, because flavour does not stack neatly in a crate. A tomato that tastes like a tomato is usually softer, thinner-skinned and more fragile." },
      { type: "h2", text: "Why the cracks are a good sign" },
      { type: "p", text: "A small crack near the stem often means the fruit grew quickly after rain, stretching its skin. It is cosmetic. It is also a sign that the tomato was left on the vine to ripen rather than picked hard and green." },
      { type: "p", text: "The same is true of irregular shapes. Heirloom varieties are not selected for roundness. They are selected for flavour, colour and the fact that a grower's family has been saving the seed for three generations. A knobbly tomato is not a mistake. It is a biography." },
      { type: "quote", text: "Perfect is a shipping standard, not an eating standard." },
      { type: "list", items: ["Smell the stem end. It should smell like a tomato, not like a fridge.", "Look for colour that fades unevenly. Uniform red can mean picked early.", "Pick it up. It should feel heavy for its size.", "Do not refrigerate it. Cool kills the aroma compounds."] },
    ],
  },
  {
    slug: "meet-mateo-rios",
    title: "Meet Mateo Ríos, avocado whisperer",
    excerpt:
      "Twenty-two years, one coastal grove and a compost heap with strong opinions. A morning with the grower behind our avocados and lemons.",
    category: "Growers",
    date: "2026-10-28",
    readTime: 5,
    image: "/editorial/farmer-portrait.jpg",
    imageAlt: "Portrait of a smiling grower in a hat",
    author: { name: "Teguh Rianto", role: "Founder, Freshcery" },
    tags: ["growers", "avocados", "regenerative farming"],
    sections: [
      { type: "p", text: "Mateo Ríos took over his family's grove in 2004 with a broken tractor, a notebook of his father's planting dates and a suspicion that the soil could do more if he stopped interrupting it." },
      { type: "p", text: "Two decades later, Solana Grove is a tangle of avocado trees, lemon trees, cover crops and chickens. It is not tidy. It is alive. The trees are older than some of our customers, and the compost heap is a local landmark." },
      { type: "h2", text: "The notebook" },
      { type: "p", text: "Mateo still keeps a paper notebook. Every tree has a page: when it flowered, when it fruited, how much water it received, what the leaves looked like. He can tell you which tree produced the avocado you are holding, more or less." },
      { type: "quote", text: "If it doesn't taste like the place it grew, what are we even doing?", cite: "Mateo Ríos" },
      { type: "p", text: "That is not romanticism. It is a working principle. A tree grown in living soil, with a diverse understory and no synthetic inputs, produces fruit with more complexity. It also produces less of it. Mateo is fine with that." },
      { type: "list", items: ["Avocados are a fruit; treat them like one. They ripen on the counter, not in the fridge.", "A slightly uneven skin is normal. It tells you the fruit grew outdoors.", "The best lemon for cooking is often the least photogenic one.", "Farmers do not need to be rescued. They need to be paid properly and left to farm."] },
      { type: "p", text: "Mateo will be at the Saturday market, as usual. He will be the one arguing with someone about compost." },
    ],
  },
  {
    slug: "why-your-bread-should-be-a-day-old",
    title: "Why your bread should be a day old",
    excerpt:
      "Fresh bread is a lovely idea and a slightly overrated eating experience. A baker explains the case for waiting a day.",
    category: "Bakery",
    date: "2026-10-09",
    readTime: 4,
    image: "/products/country-sourdough.jpg",
    imageAlt: "Round sourdough loaves with a flour-dusted crust",
    author: { name: "Noor Haddad", role: "Baker, Ember & Grain" },
    tags: ["bread", "sourdough", "baking"],
    sections: [
      { type: "p", text: "The first loaf out of the oven is a sensory event. It crackles. It smells like the best possible version of a kitchen. It is also, for about two hours, structurally a mess. The crumb is still setting; the starches are still rearranging themselves." },
      { type: "p", text: "This is why bakers are quietly delighted when you buy yesterday's loaf. It has had time to settle. The crust has dried just enough to shatter instead of bend. The interior has firmed up. The flavour has deepened." },
      { type: "h2", text: "The day-after rule" },
      { type: "p", text: "For a country sourdough, the sweet spot is 18 to 30 hours after baking. That is when the crumb is open but set, and the lactic tang has had a chance to bloom. Toast it, and you get the best of both worlds: a crisp exterior and a custardy middle." },
      { type: "list", items: ["Day 1: eat it, but expect a softer crust and a tighter crumb.", "Day 2: the sweet spot. Slice thick, toast lightly.", "Day 3: perfect for panzanella, croutons or a grilled cheese.", "Day 4: make breadcrumbs and move on."] },
      { type: "quote", text: "A loaf is not a product with a countdown. It is a living thing having a slow, delicious retirement." },
      { type: "p", text: "Store it cut-side down on a board, not in a plastic bag. If you must freeze it, slice it first. And please, stop apologising for buying the day-old loaf. You are not compromising. You are paying attention." },
    ],
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return posts.find((post) => post.slug === slug);
}

export function getRelatedPosts(post: BlogPost, limit = 3): BlogPost[] {
  return posts.filter((item) => item.slug !== post.slug).slice(0, limit);
}

export function formatPostDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}
