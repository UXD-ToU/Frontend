import styled from 'styled-components';

const Box = styled.p`
  position: fixed;
  bottom: 110px;
  left: 50%;
  z-index: 20;
  transform: translateX(-50%);
  padding: 10px 16px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: rgba(38, 38, 38, 0.88);
  color: ${({ theme }) => theme.color.white};
  font-size: 14px;
  white-space: nowrap;
`;

export default function Toast({ message }: { message?: string }) {
  return message ? <Box role="status">{message}</Box> : null;
}
