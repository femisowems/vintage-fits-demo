import { ApolloClient, InMemoryCache, gql } from '@apollo/client';
import createDemoLink from '../demoLink';
import paginationField from '../paginationField';

const client = () => new ApolloClient({
  link: createDemoLink(),
  cache: new InMemoryCache({ typePolicies: { Query: { fields: { allProducts: paginationField() } } } }),
});

test('allProducts paginates sample catalogue', async () => {
  const { data } = await client().query({ query: gql`query($skip:Int=0,$first:Int){ allProducts(skip:$skip,first:$first){ id name price photo{ id image{ publicUrlTransformed } } user{ id } } }`, variables:{skip:0,first:4} });
  expect(data.allProducts).toHaveLength(4);
  expect(data.allProducts[0].name).toMatch(/Denim/);
});
test('search + single + user + cart flow', async () => {
  const c = client();
  const s = await c.query({ query: gql`query($searchTerm:String!){ searchTerms: allProducts(where:{OR:[{name_contains_i:$searchTerm}]}){ id name photo{ image{ publicUrlTransformed } } } }`, variables:{searchTerm:'denim'}, fetchPolicy:'no-cache' });
  expect(s.data.searchTerms).toHaveLength(1);
  const u = await c.query({ query: gql`query{ authenticatedItem{ ... on User { id name cart{ id quantity } } } }` });
  expect(u.data.authenticatedItem.name).toBe('Demo Shopper');
  await c.mutate({ mutation: gql`mutation($id:ID!){ addToCart(productId:$id){ id } }`, variables:{id:'demo-1'} });
  const u2 = await c.query({ query: gql`query{ authenticatedItem{ ... on User { cart{ id quantity product{ id name } } } } }`, fetchPolicy:'network-only' });
  expect(u2.data.authenticatedItem.cart[0].product.name).toMatch(/Denim/);
});
