import PropTypes from 'prop-types';
import styled, { createGlobalStyle } from 'styled-components';
import Header from './Header';
import Cart from './Cart';
import { demoMode } from '../config';

const DemoBanner = styled.p`
  margin: 0;
  padding: 0.8rem 2rem;
  text-align: center;
  font-size: 1.3rem;
  line-height: 1.45;
  @media (max-width: 700px) {
    padding: 0.8rem 1.2rem;
  }
  background: var(--black);
  color: white;
`;

const GlobalStyles = createGlobalStyle`
  @font-face {
    font-family: 'radnika_next';
    src: url('/static/radnikanext-medium-webfont.woff2') format('woff2');
    font-weight: normal;
    font-style: normal;
  }
  html {
    --red: #ff4757;
    --black: #2f3542;
    --grey: #57606f;
    --gray: var(--grey);
    --lightGrey: #f1f2f6;
    --lightGray: var(--lightGrey);
    --offWhite: #ffffff;
    --maxWidth: 1200px;
    --bs: 0 8px 30px rgba(0,0,0,0.05);
    box-sizing: border-box;
    font-size: 10px;
  }
  *, *:before, *:after {
    box-sizing: inherit;
  }
  body {
    font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    padding: 0;
    margin: 0;
    font-size: 1.6rem;
    line-height: 1.6;
    color: var(--black);
    background: var(--lightGrey);
    overflow-x: hidden;
    -webkit-text-size-adjust: 100%;
  }
  img {
    max-width: 100%;
  }
  a {
    text-decoration: none;
    color: var(--black);
    transition: all 0.2s ease;
  }
  a:hover {
    color: var(--red);
    text-decoration: none;
  }
  button {
    font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    cursor: pointer;
  }
`;

const InnerStyles = styled.div`
  max-width: var(--maxWidth);
  margin: 0 auto;
  padding: 2rem;
  @media (max-width: 700px) {
    padding: 1.6rem 1.2rem 3rem;
  }
`;

export default function Page({ children }) {
  return (
    <div>
      <GlobalStyles />
      {demoMode && (
        <DemoBanner>
          Demo mode — sample catalogue, cart and checkout are simulated. No
          real orders or payments.
        </DemoBanner>
      )}
      <Header />
      <Cart />
      <InnerStyles>{children}</InnerStyles>
    </div>
  );
}

Page.propTypes = {
  children: PropTypes.any,
};
