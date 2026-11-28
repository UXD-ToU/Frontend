import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { MobileLayout } from '../components/MobileLayout';
import { PageHeader } from '../components/PageHeader';
import { asset } from '../styles';

export type Profile = {
  name: string;
  nickname: string;
  birthday: string;
  photo: string;
};

const Card = styled(Link)`
  display: flex;
  align-items: center;
  gap: 18px;
  min-height: 107px;
  margin-top: 45px;
  padding: 16px 24px;
  border-radius: 14px;
  background: #fff2fa;
`;

const Avatar = styled.img`
  flex: 0 0 auto;
  width: 75px;
  height: 75px;
  border-radius: 50%;
  object-fit: cover;
`;

const Name = styled.strong`
  display: block;
  font-size: 18px;
  font-weight: 600;
  overflow-wrap: anywhere;
`;

const EditLabel = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -.03em;
`;

const Settings = styled.ul`
  margin-top: 68px;

  li { border-bottom: 1px solid var(--line); }
`;

const Row = styled.button`
  width: 100%;
  min-height: 54px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -.03em;
  text-align: left;
`;

const Switch = styled.span<{ $on: boolean }>`
  width: 42px;
  height: 25px;
  padding: 2px;
  border-radius: 999px;
  display: flex;
  justify-content: ${({ $on }) => $on ? 'flex-end' : 'flex-start'};
  background: ${({ $on }) => $on ? 'var(--accent)' : 'var(--line)'};

  &::after {
    content: '';
    width: 21px;
    border-radius: 50%;
    background: white;
  }
`;

const Status = styled.p`
  margin-top: 14px;
  font-size: 14px;
  color: #666;
`;

export function ProfilePage({ profile, notifications, onToggleNotifications }: {
  profile: Profile;
  notifications: boolean;
  onToggleNotifications: () => void;
}) {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');

  return (
    <MobileLayout showNav>
      <PageHeader title="마이페이지" onBack={() => navigate('/')} />
      <Card to="/profile/edit" aria-label="프로필 수정">
        <Avatar alt="" src={profile.photo || asset('profile-card.svg')} />
        <div>
          <Name>{profile.name || '경디'}</Name>
          <EditLabel>프로필 수정 <img alt="" src={asset('profile-chevron.svg')} /></EditLabel>
        </div>
      </Card>
      <Settings aria-label="설정">
        <li>
          <Row type="button" onClick={() => setMessage('계정 관리는 준비 중이에요.')}>
            계정 관리<img alt="" src={asset('profile-row-chevron.svg')} />
          </Row>
        </li>
        <li>
          <Row type="button" role="switch" aria-checked={notifications} onClick={onToggleNotifications}>
            알림 설정<Switch $on={notifications} aria-hidden="true" />
          </Row>
        </li>
        <li>
          <Row type="button" onClick={() => setMessage('이용약관은 준비 중이에요.')}>
            이용약관<img alt="" src={asset('profile-row-chevron.svg')} />
          </Row>
        </li>
      </Settings>
      {message && <Status role="status">{message}</Status>}
    </MobileLayout>
  );
}
