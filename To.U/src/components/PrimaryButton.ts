import styled from 'styled-components';

export const PrimaryButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  height: 55px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.pink100};
  font-size: 16px;
  font-weight: 600;

  &:disabled {
    cursor: default;
    opacity: 0.6;
  }
`;
