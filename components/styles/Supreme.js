import styled from 'styled-components';

const Supreme = styled.h3`
  background: var(--red);
  color: white;
  display: inline-block;
  padding: 4px 5px;
  transform: skew(-3deg);
  margin: 0;
  font-size: 4rem;
  @media (max-width: 700px) {
    font-size: 2.8rem;
  }
`;

export default Supreme;
