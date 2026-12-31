// Sample catalogue used in demo mode (no GraphQL backend configured).
// Prices are in cents, matching the Keystone schema the UI was built for.
const img = (slug, altText) => ({
  __typename: 'ProductImage',
  id: `photo-${slug}`,
  altText,
  image: {
    __typename: 'CloudinaryImage_File',
    publicUrlTransformed: `/static/products/${slug}.svg`,
  },
});

const seller = { __typename: 'User', id: 'demo-seller' };

export const demoProducts = [
  ['demo-1', 'Vintage Denim Jacket', 8500, 'Broken-in stonewash denim jacket with brass buttons. A timeless layer for every season.', 'denim-jacket'],
  ['demo-2', 'Retro Band Tee', 3500, 'Soft faded concert tee, single-stitch and perfectly worn in.', 'band-tee'],
  ['demo-3', 'Corduroy Pants', 5500, 'Wide-wale corduroy trousers in a warm rust tone, straight leg fit.', 'corduroy-pants'],
  ['demo-4', 'Leather Boots', 12000, 'Full-grain leather boots with a chunky sole, resoled and ready to wear.', 'leather-boots'],
  ['demo-5', 'Flannel Shirt', 4500, 'Brushed cotton flannel in a classic red plaid. Cozy without the bulk.', 'flannel-shirt'],
  ['demo-6', 'Floral Sundress', 6800, 'Lightweight floral sundress with pockets — yes, real pockets.', 'sundress'],
  ['demo-7', 'Wool Sweater', 7200, 'Chunky knit wool sweater, hand-finished cuffs, zero itch.', 'wool-sweater'],
  ['demo-8', 'Canvas Sneakers', 4800, 'Low-top canvas sneakers in a washed teal, freshly cleaned.', 'canvas-sneakers'],
].map(([id, name, price, description, slug]) => ({
  __typename: 'Product',
  id,
  name,
  price,
  description,
  status: 'AVAILABLE',
  photo: img(slug, name),
  user: seller,
}));
