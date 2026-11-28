import styled from 'styled-components';
import BackButton from '../components/BackButton';
import BottomNav from '../components/BottomNav';

const Page = styled.main`
  padding: 70px ${({ theme }) => theme.layout.gutter} 120px;
  text-align: center;

  h1 {
    font-size: 24px;
    font-weight: 700;
    line-height: 1.4;
  }

  p {
    margin-top: 240px;
    color: ${({ theme }) => theme.color.gray400};
  }
`;

export default function ComingSoonPage({ title }: { title: string }) {
  return (
    <>
      <Page>
        <BackButton top={76} />
        <h1>{title}</h1>
        <p>준비 중인 화면이에요</p>
      </Page>
      <BottomNav />
    </>
  );
}
