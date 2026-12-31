import styled from 'styled-components';
import { loadStripe } from '@stripe/stripe-js';
import {
  CardElement,
  Elements,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import { useState, useEffect } from 'react';
import nProgress from 'nprogress';
import { useMutation } from '@apollo/client';
import gql from 'graphql-tag';
import { useRouter } from 'next/dist/client/router';
import { useCart } from '../lib/cartState';
import SickButton from './styles/SickButton';
import { CURRENT_USER_QUERY } from './User';
import { demoMode } from '../config';

const CheckoutFormStyles = styled.form`
  box-shadow: 0 1px 2px 2px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 5px;
  padding: 1rem;
  display: grid;
  grid-gap: 1rem;
  min-width: 0;
  button {
    width: 100%;
  }
`;

const CREATE_ORDER_MUTATION = gql`
  mutation CREATE_ORDER_MUTATION($token: String!) {
    checkout(token: $token) {
      id
      charge
      total
      items {
        id
        name
      }
    }
  }
`;

const stripeLib = loadStripe(process.env.NEXT_PUBLIC_STRIPE_KEY);

function CheckoutForm() {
  const [error, setError] = useState();
  const [loading, setLoading] = useState(false);
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const { closeCart } = useCart();
  const [checkout, { error: graphQLError }] = useMutation(
    CREATE_ORDER_MUTATION,
    {
      refetchQueries: [{ query: CURRENT_USER_QUERY }],
    }
  );

  async function handleSubmit(e) {
    // 1. Stop the form from submitting and turn the loader one
    e.preventDefault();
    setLoading(true);
    // console.log('Checking out...');
    // 2. Start the page transition
    nProgress.start();
    // 3. Create the payment method via stripe (Token comes back here)
    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: elements.getElement(CardElement),
    });
    // console.log(paymentMethod);
    // 4. Handle any errors from stripe
    if (error) {
      setError(error);
      nProgress.done();
      setLoading(false);
      return; // stops the checkout from happening
    }
    // 5. Send the token from step 3 to our keystone server, via a custom mutation!
    const order = await checkout({
      variables: {
        token: paymentMethod.id,
      },
    });
    // console.log(`Finished with the order!!`);
    // console.log(order);
    // 6. Change the page to view the order
    router.push({
      pathname: `/order/${order.data.checkout.id}`,
    });
    // 7. Close the cart
    closeCart();
    // 8. turn the loader off
    setLoading(false);
    nProgress.done();
  }

  return (
    <CheckoutFormStyles onSubmit={handleSubmit}>
      {error && <p style={{ fontSize: '1.2rem', color: 'red' }}>{error.message}</p>}
      {graphQLError && <p style={{ fontSize: '1.2rem', color: 'red' }}>{graphQLError.message}</p>}
      <CardElement />
      <SickButton disabled={loading}>Check Out Now</SickButton>
    </CheckoutFormStyles>
  );
}

function DemoCheckout() {
  const router = useRouter();
  const { closeCart } = useCart();
  const [checkout, { loading }] = useMutation(CREATE_ORDER_MUTATION, {
    refetchQueries: [{ query: CURRENT_USER_QUERY }],
  });
  async function handleDemoCheckout() {
    await checkout({ variables: { token: 'demo-token' } });
    closeCart();
    router.push('/orders');
  }
  return (
    <CheckoutFormStyles
      onSubmit={(e) => {
        e.preventDefault();
        handleDemoCheckout();
      }}
    >
      <p style={{ fontSize: '1.2rem' }}>
        Demo checkout — no card needed, nothing is charged.
      </p>
      <SickButton disabled={loading}>Check Out Now (Demo)</SickButton>
    </CheckoutFormStyles>
  );
}

function Checkout() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;
  if (demoMode) return <DemoCheckout />;

  return (
    <Elements stripe={stripeLib}>
      <CheckoutForm />
    </Elements>
  );
}

export default Checkout;
