import { useGetIdentity, useOne } from '@refinedev/core';

import type { Identity, ProfileRecord } from '../types';

/** The logged-in user's own Profile record (`actor.url` on the WebID document points to it). */
const useOwnProfile = () => {
  const { data: identity, isLoading: isActorLoading } = useGetIdentity<Identity>();
  const ownActor = identity?.webIdData;

  const { result, query } = useOne<ProfileRecord>({
    resource: 'profile',
    id: ownActor?.url,
    queryOptions: { enabled: !!ownActor?.url }
  });

  return { data: result, isLoading: isActorLoading || query.isLoading };
};

export default useOwnProfile;
