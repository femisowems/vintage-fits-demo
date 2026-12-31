import styled from 'styled-components';

const Item = styled.div`
  background: white;
  border: 1px solid var(--offWhite);
  box-shadow: var(--bs);
  position: relative;
  display: flex;
  flex-direction: column;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
  overflow: hidden;
  border-radius: 8px;

  @media (hover: none) {
    &:hover {
      transform: none;
    }
  }
  &:hover {
    transform: translateY(-12px);
    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
    
    img {
      transform: scale(1.08);
    }
  }

  .image-container {
    overflow: hidden;
    height: 400px;
    @media (max-width: 900px) {
      height: auto;
      aspect-ratio: 1 / 1;
    }
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }
  }

  p {
    line-height: 1.8;
    font-weight: 300;
    flex-grow: 1;
    padding: 0 3rem;
    font-size: 1.5rem;
    color: var(--grey);
    @media (max-width: 900px) {
      padding: 0 1.2rem;
      font-size: 1.4rem;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  }

  .buttonList {
    display: grid;
    width: 100%;
    border-top: 1px solid var(--lightGray);
    grid-template-columns: repeat(auto-fit, minmax(min(100px, 100%), 1fr));
    @media (max-width: 900px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    grid-gap: 1px;
    background: var(--lightGray);
    & > * {
      background: white;
      border: 0;
      font-size: 1.2rem;
      padding: 1.5rem;
      text-transform: uppercase;
      font-weight: 600;
      letter-spacing: 1px;
      min-height: 44px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      @media (max-width: 900px) {
        padding: 1rem 0.6rem;
        font-size: 1.1rem;
        letter-spacing: 0.5px;
      }
      &:hover {
        background: var(--lightGray);
      }
    }
  }
`;

export default Item;
