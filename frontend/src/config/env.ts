/** Centralised, typed access to the app's Vite env vars (see `.env.example` at the root). */

import { clientId } from 'virtual:app-manifest';
import manifest from '../../app-manifest.json';

export const APP_NAME = manifest.name;
export const APP_LANG = (import.meta.env.VITE_APP_LANG as string) || 'fr';

export const CLIENT_ID = clientId;

/** Shape trees, standard (as:Profile, ...) and this app's own (g1:WalletSecret), all published on
 *  shapes.activitypods.org. */
export const SHAPE_REPOSITORY_URL = 'https://shapes.activitypods.org/';

/** When set, the login page offers this single Pod provider instead of the public list. */
export const DEFAULT_POD_PROVIDER = import.meta.env.VITE_POD_PROVIDER_URL as string | undefined;

/** Where "Soutenir cette application" (under the wallet card, and in the user menu) sends
 *  people. Unset hides the link. */
export const DONATION_URL = import.meta.env.VITE_DONATION_URL as string | undefined;

/// Duniter / Ğ1 -- browser talks directly to the chain for reads (balance, history); see the
/// plan's "Revision made during implementation" section for why.
export const DUNITER_NETWORK = ((import.meta.env.VITE_DUNITER_NETWORK as string) || 'g1-test') as 'g1' | 'g1-test';
export const DUNITER_RPC_ENDPOINTS = ((import.meta.env.VITE_DUNITER_RPC_ENDPOINTS as string) || '').split(',').filter(Boolean);
export const DUNITER_INDEXER_URL = import.meta.env.VITE_DUNITER_INDEXER_URL as string;
export const DUNITER_SS58_FORMAT = Number(import.meta.env.VITE_DUNITER_SS58_FORMAT || 4450);
