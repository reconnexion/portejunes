import { authProvider as apAuthProvider, dataProvider as apDataProvider } from '@activitypods/refine-providers';

import urlJoin from '../utils/urlJoin';
import { CLIENT_ID, SHAPE_REPOSITORY_URL } from '../config/env';
import { JSON_CONTEXT } from '../config/jsonld';

export const authProvider = apAuthProvider({
  clientId: CLIENT_ID,
  // `AntdBackgroundChecks` (see `components/layout/PageLayout.tsx`) already polls the app status
  // and covers the re-consent case, no need for the auth provider's own poll on top of it.
  appStatusCheckInterval: false
});

/** Resources living on the logged-in user's own Pod, discovered via shape trees. */
export const dataProvider = apDataProvider({
  authProvider,
  jsonContext: JSON_CONTEXT,
  resources: {
    wallet: {
      shapeTreeUri: urlJoin(SHAPE_REPOSITORY_URL, 'shapetrees/g1/WalletSecret')
    },
    profile: {
      shapeTreeUri: urlJoin(SHAPE_REPOSITORY_URL, 'shapetrees/as/Profile')
    }
  }
});
