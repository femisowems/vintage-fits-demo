import Link from 'next/link';
import styled from 'styled-components';
import Nav from './Nav';
import Search from './Search';

const Logo = styled.h1`
  font-size: 4rem;
  margin-left: 2rem;
  position: relative;
  z-index: 2;
  background: var(--red);
  transform: skew(-7deg);
  display: inline-block;
  a {
    color: white;
    text-decoration: none;
    text-transform: uppercase;
    padding: 0.5rem 1rem;
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
  @media (max-width: 700px) {
    font-size: 2.8rem;
    margin-left: 1rem;
    justify-self: start;
    a {
      padding: 0.4rem 0.8rem;
    }
  }
`;

const HeaderStyles = styled.header`
  .bar {
    border-bottom: 2px solid var(--black, black);
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    justify-content: space-between;
    align-items: center;
    padding: 1rem 0;
    @media (max-width: 700px) {
      padding: 0.6rem 0 0;
      grid-template-columns: minmax(0, 1fr);
      row-gap: 0.4rem;
    }
  }

  .sub-bar {
    display: grid;
    grid-template-columns: 1fr auto;
    border-bottom: 1px solid var(--lightGrey);
  }
`;

export default function Header() {
  return (
    <HeaderStyles>
      <div className="bar">
        <Logo>
          <Link href="/">Vin Fits</Link>
        </Logo>
        <Nav />
      </div>
      <div className="sub-bar">
        <Search />
      </div>
    </HeaderStyles>
  );
}
