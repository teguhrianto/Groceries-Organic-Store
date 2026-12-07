import type { Category, CategoryId, Product } from "./types.js";

export const categories: Category[] = [
  {
    id: "vegetables",
    name: "Vegetables",
    blurb: "Picked at first light, delivered before dinner.",
    image: "/products/rainbow-carrots.jpg",
  },
  {
    id: "fruits",
    name: "Fruits",
    blurb: "Sun-ripened and sweet enough to eat standing up.",
    image: "/editorial/fruit-flatlay.jpg",
  },
  {
    id: "greens",
    name: "Greens",
    blurb: "Tender leaves from growers we know by name.",
    image: "/products/baby-spinach.jpg",
  },
  {
    id: "bakery",
    name: "Bakery",
    blurb: "Slow ferments, honest flour, crackly crusts.",
    image: "/products/country-sourdough.jpg",
  },
  {
    id: "dairy-eggs",
    name: "Dairy & eggs",
    blurb: "Grass-fed, pasture-raised, quietly excellent.",
    image: "/products/pasture-eggs.jpg",
  },
  {
    id: "pantry",
    name: "Pantry",
    blurb: "The staples worth keeping in the cupboard.",
    image: "/products/stone-ground-flour.jpg",
  },
];

export const products: Product[] = [
  {
    id: "p-heirloom-tomatoes",
    slug: "heirloom-tomatoes",
    name: "Heirloom Tomatoes",
    description:
      "Deep-red, thin-skinned and almost absurdly juicy. Grown in unheated glasshouses where the vines are allowed to ripen slowly, then picked by hand the morning they reach you.",
    priceCents: 650,
    compareAtCents: 780,
    currency: "USD",
    unit: "per lb",
    category: "vegetables",
    farmer: "Cedar Grove Farm",
    image: "/products/heirloom-tomatoes.jpg",
    imageAlt: "Ripe heirloom tomatoes on the vine",
    badges: ["organic", "local", "seasonal"],
    rating: 4.9,
    reviewCount: 128,
    stock: 42,
    featured: true,
    notes: ["Vine-ripened", "Sweet & acidic", "Best with salt"],
  },
  {
    id: "p-rainbow-carrots",
    slug: "rainbow-carrots",
    name: "Rainbow Carrots",
    description:
      "A mixed bunch of purple, gold and classic orange carrots with their tops still on. Earthy, snappy and just sweet enough to roast whole.",
    priceCents: 380,
    currency: "USD",
    unit: "per bunch",
    category: "vegetables",
    farmer: "Sunfield Collective",
    image: "/products/rainbow-carrots.jpg",
    imageAlt: "Bunches of orange and purple rainbow carrots",
    badges: ["organic", "local"],
    rating: 4.8,
    reviewCount: 86,
    stock: 65,
    notes: ["Tops on", "Snappy", "Roasts beautifully"],
  },
  {
    id: "p-hass-avocados",
    slug: "hass-avocados",
    name: "Hass Avocados",
    description:
      "Buttery Hass avocados from a family grove on the coast. Delivered firm so they ripen on your counter over two or three days.",
    priceCents: 420,
    currency: "USD",
    unit: "each",
    category: "fruits",
    farmer: "Solana Grove",
    image: "/products/hass-avocados.jpg",
    imageAlt: "A halved Hass avocado",
    badges: ["organic"],
    rating: 4.7,
    reviewCount: 203,
    stock: 80,
    featured: true,
    notes: ["Ripens in 2–3 days", "Buttery"],
  },
  {
    id: "p-baby-spinach",
    slug: "baby-spinach",
    name: "Baby Spinach",
    description:
      "Young, tender leaves washed in spring water and spun dry. Sweet enough to eat raw, sturdy enough to wilt into pasta at the last minute.",
    priceCents: 400,
    currency: "USD",
    unit: "5 oz bag",
    category: "greens",
    farmer: "Moss & Meadow",
    image: "/products/baby-spinach.jpg",
    imageAlt: "Fresh spinach leaves",
    badges: ["organic", "local"],
    rating: 4.8,
    reviewCount: 74,
    stock: 30,
    notes: ["Triple-washed", "Tender"],
  },
  {
    id: "p-strawberries",
    slug: "strawberries",
    name: "Field Strawberries",
    description:
      "Small, scarlet and intensely fragrant. Picked when fully ripe, which is why they only last a few days — and why they taste like June.",
    priceCents: 680,
    compareAtCents: 820,
    currency: "USD",
    unit: "per pint",
    category: "fruits",
    farmer: "Hollow Creek",
    image: "/products/strawberries.jpg",
    imageAlt: "A punnet of ripe strawberries",
    badges: ["organic", "seasonal", "low-stock"],
    rating: 4.9,
    reviewCount: 156,
    stock: 12,
    featured: true,
    notes: ["Fully ripe", "Eat within 3 days"],
  },
  {
    id: "p-honeycrisp-apples",
    slug: "honeycrisp-apples",
    name: "Honeycrisp Apples",
    description:
      "The one with the impossibly loud crunch. Cold-stored from the autumn harvest by a grower who refuses to wax a single apple.",
    priceCents: 720,
    currency: "USD",
    unit: "4 pack",
    category: "fruits",
    farmer: "Cedar Grove Farm",
    image: "/products/honeycrisp-apples.jpg",
    imageAlt: "A pile of Honeycrisp apples",
    badges: ["local"],
    rating: 4.8,
    reviewCount: 91,
    stock: 54,
    notes: ["Extra crunchy", "Unwaxed"],
  },
  {
    id: "p-country-sourdough",
    slug: "country-sourdough",
    name: "Country Sourdough",
    description:
      "A 24-hour ferment with stone-ground flour, a crackly mahogany crust and an open, custardy crumb. Baked in a wood-fired oven each morning.",
    priceCents: 800,
    currency: "USD",
    unit: "per loaf",
    category: "bakery",
    farmer: "Ember & Grain",
    image: "/products/country-sourdough.jpg",
    imageAlt: "Round sourdough loaves with a flour-dusted crust",
    badges: ["baked-daily"],
    rating: 4.9,
    reviewCount: 67,
    stock: 18,
    featured: true,
    notes: ["24-hour ferment", "Wood-fired"],
  },
  {
    id: "p-pasture-eggs",
    slug: "pasture-eggs",
    name: "Pasture-Raised Eggs",
    description:
      "From hens that spend their days on rotating pasture. Deep golden yolks, thick whites and a flavour that makes supermarket eggs taste like nothing.",
    priceCents: 750,
    currency: "USD",
    unit: "per dozen",
    category: "dairy-eggs",
    farmer: "Moss & Meadow",
    image: "/products/pasture-eggs.jpg",
    imageAlt: "Brown eggs in a ceramic bowl",
    badges: ["organic", "local"],
    rating: 4.9,
    reviewCount: 142,
    stock: 60,
    notes: ["Pasture-raised", "Deep golden yolks"],
  },
  {
    id: "p-blueberries",
    slug: "blueberries",
    name: "Blueberries",
    description:
      "Firm, tart-sweet berries with a dusty bloom still on the skin. Perfect for breakfast bowls, galettes and eating by the handful.",
    priceCents: 590,
    currency: "USD",
    unit: "per pint",
    category: "fruits",
    farmer: "Hollow Creek",
    image: "/products/blueberries.jpg",
    imageAlt: "Fresh blueberries in a bowl",
    badges: ["organic", "seasonal"],
    rating: 4.8,
    reviewCount: 59,
    stock: 36,
    notes: ["Firm & tart-sweet", "Wild-bloom skin"],
  },
  {
    id: "p-forest-mushrooms",
    slug: "forest-mushrooms",
    name: "Forest Mushrooms",
    description:
      "A mixed selection of shiitake, oyster and chestnut mushrooms grown on hardwood logs. Meaty, savoury and wonderful with butter and thyme.",
    priceCents: 620,
    currency: "USD",
    unit: "8 oz",
    category: "vegetables",
    farmer: "Moss & Meadow",
    image: "/products/forest-mushrooms.jpg",
    imageAlt: "Mixed forest mushrooms",
    badges: ["local", "seasonal"],
    rating: 4.7,
    reviewCount: 38,
    stock: 22,
    notes: ["Log-grown", "Mixed varieties"],
  },
  {
    id: "p-sun-gold-tomatoes",
    slug: "sun-gold-tomatoes",
    name: "Sun Gold Tomatoes",
    description:
      "Tiny orange cherry tomatoes with a tropical, almost mango-like sweetness. The snack we keep by the till and accidentally eat all of.",
    priceCents: 550,
    currency: "USD",
    unit: "per pint",
    category: "vegetables",
    farmer: "Cedar Grove Farm",
    image: "/products/sun-gold-tomatoes.jpg",
    imageAlt: "Orange cherry tomatoes on the vine",
    badges: ["organic", "seasonal"],
    rating: 4.9,
    reviewCount: 112,
    stock: 28,
    featured: true,
    notes: ["Tropical sweetness", "Snack-sized"],
  },
  {
    id: "p-meyer-lemons",
    slug: "meyer-lemons",
    name: "Meyer Lemons",
    description:
      "Thin-skinned, floral and less acidic than a classic lemon. Their zest is the secret to a very good roast chicken.",
    priceCents: 460,
    currency: "USD",
    unit: "3 pack",
    category: "fruits",
    farmer: "Solana Grove",
    image: "/products/meyer-lemons.jpg",
    imageAlt: "A pile of Meyer lemons",
    badges: ["organic"],
    rating: 4.8,
    reviewCount: 64,
    stock: 45,
    notes: ["Floral", "Thin skin"],
  },
  {
    id: "p-fresh-basil",
    slug: "fresh-basil",
    name: "Fresh Basil",
    description:
      "A generous bunch of Genovese basil grown in living soil. Keep it in a glass of water on the counter and pinch the leaves as you need them.",
    priceCents: 280,
    currency: "USD",
    unit: "per bunch",
    category: "greens",
    farmer: "Moss & Meadow",
    image: "/products/fresh-basil.jpg",
    imageAlt: "A healthy basil plant with green leaves",
    badges: ["organic"],
    rating: 4.6,
    reviewCount: 41,
    stock: 40,
    notes: ["Genovese", "Living soil"],
  },
  {
    id: "p-farmhouse-cheddar",
    slug: "farmhouse-cheddar",
    name: "Farmhouse Cheddar",
    description:
      "A cloth-bound cheddar aged twelve months in a cool stone cellar. Crumbly, sharp and full of caramel notes. Cut to order.",
    priceCents: 950,
    currency: "USD",
    unit: "8 oz wedge",
    category: "dairy-eggs",
    farmer: "Hollow Creek",
    image: "/products/farmhouse-cheddar.jpg",
    imageAlt: "Wheels of aged farmhouse cheddar",
    badges: ["local"],
    rating: 4.8,
    reviewCount: 73,
    stock: 16,
    notes: ["12 months aged", "Cloth-bound"],
  },
  {
    id: "p-whole-milk",
    slug: "whole-milk",
    name: "Whole Milk",
    description:
      "Non-homogenised milk from a single herd, bottled in returnable glass. Shake the cream back in and taste what milk used to be.",
    priceCents: 420,
    currency: "USD",
    unit: "per quart",
    category: "dairy-eggs",
    farmer: "Moss & Meadow",
    image: "/products/whole-milk.jpg",
    imageAlt: "Fresh milk being poured into a glass",
    badges: ["organic", "local"],
    rating: 4.9,
    reviewCount: 88,
    stock: 25,
    notes: ["Glass bottle", "Single herd"],
  },
  {
    id: "p-stone-ground-flour",
    slug: "stone-ground-flour",
    name: "Stone-Ground Flour",
    description:
      "Whole-grain wheat flour milled slowly on a granite stone, keeping the germ and bran in the bag. Nutty, warm and made for sourdough.",
    priceCents: 640,
    currency: "USD",
    unit: "2 lb bag",
    category: "pantry",
    farmer: "Ember & Grain",
    image: "/products/stone-ground-flour.jpg",
    imageAlt: "Golden wheat grains",
    badges: ["local"],
    rating: 4.7,
    reviewCount: 29,
    stock: 33,
    notes: ["Whole grain", "Stone-milled"],
  },
  {
    id: "p-watermelon",
    slug: "watermelon",
    name: "Sugar Baby Watermelon",
    description:
      "A small, deep-green watermelon with a thin rind and crisp, honey-sweet flesh. Seedless enough for a picnic, sweet enough for dessert.",
    priceCents: 580,
    currency: "USD",
    unit: "each",
    category: "fruits",
    farmer: "Sunfield Collective",
    image: "/products/watermelon.jpg",
    imageAlt: "A whole watermelon with a slice removed",
    badges: ["organic", "seasonal"],
    rating: 4.8,
    reviewCount: 47,
    stock: 20,
    notes: ["Honey-sweet", "Thin rind"],
  },
  {
    id: "p-rustic-baguette",
    slug: "rustic-baguette",
    name: "Rustic Baguette",
    description:
      "A long, narrow loaf with a blistered crust and a light, airy crumb. Baked twice a day and best eaten within hours.",
    priceCents: 480,
    currency: "USD",
    unit: "each",
    category: "bakery",
    farmer: "Ember & Grain",
    image: "/products/rustic-baguette.jpg",
    imageAlt: "A crusty rustic baguette",
    badges: ["baked-daily"],
    rating: 4.7,
    reviewCount: 33,
    stock: 24,
    notes: ["Baked twice daily", "Blistered crust"],
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function getProductsByCategory(category: CategoryId | "all"): Product[] {
  return category === "all" ? products : products.filter((product) => product.category === category);
}

export function getFeaturedProducts(): Product[] {
  return products.filter((product) => product.featured);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return products
    .filter((item) => item.id !== product.id && item.category === product.category)
    .concat(products.filter((item) => item.id !== product.id && item.category !== product.category))
    .slice(0, limit);
}

export function searchProducts(query: string): Product[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return products;
  return products.filter((product) =>
    [product.name, product.farmer, product.description, product.category]
      .join(" ")
      .toLowerCase()
      .includes(needle),
  );
}

export function productHref(product: Pick<Product, "slug">, baseUrl = "/products"): string {
  return `${baseUrl.replace(/\/$/, "")}/${product.slug}`;
}

export function categoryName(id: CategoryId): string {
  return categories.find((category) => category.id === id)?.name ?? id;
}
