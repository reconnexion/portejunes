import { useGetIdentity } from '@refinedev/core';
import { useNavigate } from 'react-router';
import { Card } from 'antd';
import { ContactsOutlined } from '@ant-design/icons';

import WalletContactPicker from '../components/WalletContactPicker';
import CardTitle from '../components/CardTitle';
import type { Identity } from '../types';

/** Lists contacts who have a Ğ1 wallet (see the plan: "lister tous les contacts qui ont un
 *  wallet"). Reuses the same picker as the Payer screen -- selecting a contact here jumps
 *  straight to paying them. */
export const ContactsPage = () => {
  const navigate = useNavigate();
  const { data: identity } = useGetIdentity<Identity>();

  return (
    <Card title={<CardTitle icon={<ContactsOutlined />}>Contacts</CardTitle>} style={{ width: '100%' }}>
      <WalletContactPicker
        onSelect={recipient => navigate('/', { state: { recipient } })}
        excludeWebId={identity?.id}
      />
    </Card>
  );
};
