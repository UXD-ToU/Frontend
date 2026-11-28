import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { figma } from '../assets/figma';
import Asset from './Asset';

const Button = styled.button`
  position: absolute;
  display: flex;
  left: ${({ theme }) => theme.layout.gutter};
`;

export default function BackButton({ top = 74 }: { top?: number }) {
  const navigate = useNavigate();
  // 주소로 바로 들어온 경우에는 뒤로 갈 곳이 없으므로 홈으로
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));

  return (
    <Button type="button" aria-label="뒤로 가기" onClick={goBack} style={{ top }}>
      <Asset src={figma.back} width={12.27} height={21.06} />
    </Button>
  );
}
