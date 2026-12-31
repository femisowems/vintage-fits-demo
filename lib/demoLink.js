import { ApolloLink, Observable } from '@apollo/client';
import { demoProducts } from './demoData';

// Demo-mode Apollo link: answers the app's GraphQL operations from local
// sample data so the storefront works standalone when no Keystone backend
// is configured (NEXT_PUBLIC_BACKEND_URL unset). Cart/orders live in memory
// for the session; nothing is persisted or charged.
let products = [...demoProducts];
let cart = []; // { id, quantity, productId }
let orders = [];
let signedIn = true;
let seq = 100;

const demoUser = () => ({
  __typename: 'User',
  id: 'demo-user',
  email: 'demo@vinfits.example',
  name: 'Demo Shopper',
  role: {
    __typename: 'Role',
    canManageProducts: true,
    canManageUsers: false,
    canManageRoles: false,
    canManageCart: true,
    canManageOrders: true,
  },
  cart: cart.map((item) => ({
    __typename: 'CartItem',
    id: item.id,
    quantity: item.quantity,
    product: products.find((p) => p.id === item.productId) || null,
  })),
  orders: orders.map((o) => ({ __typename: 'Order', id: o.id, total: o.total })),
  products: [],
});

function resolveField(field, variables) {
  switch (field) {
    case 'allProducts': {
      const term = (variables.searchTerm || '').toLowerCase();
      const filtered = term
        ? products.filter(
            (p) =>
              p.name.toLowerCase().includes(term) ||
              p.description.toLowerCase().includes(term)
          )
        : products;
      const skip = variables.skip || 0;
      const first = variables.first || filtered.length;
      return filtered.slice(skip, skip + first);
    }
    case '_allProductsMeta':
      return { __typename: 'AllProductsMeta', count: products.length };
    case 'Product':
      return products.find((p) => p.id === variables.id) || null;
    case 'authenticatedItem':
      return signedIn ? demoUser() : null;
    case 'allOrders':
      return orders;
    case 'addToCart': {
      const existing = cart.find((i) => i.productId === variables.id);
      if (existing) existing.quantity += 1;
      else cart.push({ id: `cart-${seq++}`, quantity: 1, productId: variables.id });
      return { __typename: 'CartItem', id: cart[cart.length - 1].id };
    }
    case 'deleteCartItem':
      cart = cart.filter((i) => i.id !== variables.id);
      return { __typename: 'CartItem', id: variables.id };
    case 'checkout': {
      const items = cart.map((i) => {
        const p = products.find((x) => x.id === i.productId);
        return {
          __typename: 'OrderItem',
          id: `order-item-${seq++}`,
          name: p?.name,
          description: p?.description,
          price: p?.price,
          quantity: i.quantity,
          photo: p?.photo,
        };
      });
      const total = items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0);
      const order = {
        __typename: 'Order',
        id: `demo-order-${seq++}`,
        charge: 'demo-charge',
        total,
        createdAt: new Date().toISOString(),
        items,
      };
      orders = [order, ...orders];
      cart = [];
      return order;
    }
    case 'authenticateUserWithPassword':
      signedIn = true;
      return {
        __typename: 'UserAuthenticationWithPasswordSuccess',
        item: demoUser(),
      };
    case 'createUser':
      signedIn = true;
      return { ...demoUser(), email: variables.email || demoUser().email, name: variables.name || 'Demo Shopper' };
    case 'endSession':
      signedIn = false;
      return true;
    case 'createProduct': {
      const product = {
        __typename: 'Product',
        id: `demo-${seq++}`,
        name: variables.name,
        description: variables.description,
        price: variables.price,
        status: 'AVAILABLE',
        photo: demoProducts[0].photo,
        user: { __typename: 'User', id: 'demo-user' },
      };
      products = [product, ...products];
      return product;
    }
    case 'updateProduct': {
      products = products.map((p) =>
        p.id === variables.id
          ? { ...p, name: variables.name ?? p.name, description: variables.description ?? p.description, price: variables.price ?? p.price }
          : p
      );
      return products.find((p) => p.id === variables.id) || null;
    }
    case 'deleteProduct':
      products = products.filter((p) => p.id !== variables.id);
      return { __typename: 'Product', id: variables.id };
    case 'sendUserPasswordResetLink':
    case 'redeemUserPasswordResetToken':
      return null;
    default:
      return null;
  }
}

export default function createDemoLink() {
  return new ApolloLink(
    (operation) =>
      new Observable((observer) => {
        try {
          const definition = operation.query.definitions.find(
            (d) => d.kind === 'OperationDefinition'
          );
          const data = {};
          (definition?.selectionSet.selections || []).forEach((selection) => {
            const key = selection.alias?.value || selection.name.value;
            data[key] = resolveField(selection.name.value, operation.variables || {});
          });
          observer.next({ data });
          observer.complete();
        } catch (error) {
          observer.error(error);
        }
      })
  );
}
