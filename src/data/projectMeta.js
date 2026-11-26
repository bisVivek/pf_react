export const PROJECT_META = [
  {
    id: 1,
    slug: "zofanso",
    title: "Zofanso",
    category: "Multivendor ecommerce app",
    color: "bg-lime-400",
    img: "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 2,
    slug: "erizo",
    title: "Erizo",
    category: "Marketplace ecosystem",
    color: "bg-purple-400",
    img: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 3,
    slug: "padelmagic",
    title: "PadelMagic",
    category: "Wear OS smartwatch app",
    color: "bg-cyan-400",
    img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 4,
    slug: "shift-fiji",
    title: "Shift Fiji",
    category: "Real estate mobile app",
    color: "bg-amber-400",
    img: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80",
  },
];

export const PROJECT_META_BY_SLUG = PROJECT_META.reduce((accumulator, item) => {
  accumulator[item.slug] = item;
  return accumulator;
}, {});
