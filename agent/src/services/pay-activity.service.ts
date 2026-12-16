import type { ServiceSchema } from 'moleculer';
import { arrayOf, compactJson, matchActivity, PodActivitiesHandlerMixin, type Fetcher } from '@activitypods/agent';

// Takes precedence over the context of the Pod provider, which may not know the g1 prefix
const JSON_CONTEXT = { g1: 'https://portejunes.com/ns/core#' };

const valueOf = (value: any) => {
  const first = arrayOf(value)[0];
  return typeof first === 'object' ? first?.['@value'] : first;
};

const PayActivityService: ServiceSchema = {
  name: 'pay-activity',
  mixins: [PodActivitiesHandlerMixin],
  activities: {
    // A standard Offer wrapping a g1:Payment object: a custom activity type doesn't survive the
    // cross-Pod JSON-LD serialization. The transfer itself is signed in the frontend (see PayerPage.tsx),
    // so that no other app can move money by posting this activity: it is only a receipt.
    pay: {
      async match(activity: any, fetcher: Fetcher) {
        const result = await matchActivity({ type: 'Offer' }, activity, fetcher);
        if (!result.match) return result;
        let { object } = result.dereferencedActivity;
        // An embedded object has no context of its own: without it, g1:amount would be taken for an absolute IRI
        if (typeof object === 'string') object = await fetcher(object);
        else if (object) object = { '@context': result.dereferencedActivity['@context'], ...object };
        if (!object) return { match: false, dereferencedActivity: result.dereferencedActivity };
        object = await compactJson(object, JSON_CONTEXT);
        return {
          match: arrayOf(object.type).includes('g1:Payment'),
          dereferencedActivity: { ...result.dereferencedActivity, object }
        };
      },
      async onReceive(this: any, ctx: any, activity: any, webId: string) {
        const amount = Number(valueOf(activity.object['g1:amount']));
        const comment = valueOf(activity.object.summary);

        await ctx.call('pod-notifications.send', {
          template: {
            title: {
              en: '{{#if comment}}You received {{{amount}}} Ğ1: "{{{comment}}}"{{else}}You received {{{amount}}} Ğ1{{/if}}',
              fr: '{{#if comment}}Vous avez reçu {{{amount}}} Ğ1 : « {{{comment}}} »{{else}}Vous avez reçu {{{amount}}} Ğ1{{/if}}'
            }
          },
          activity,
          amount: (amount / 100).toFixed(2),
          comment,
          context: activity.id,
          recipientUri: webId
        });
      }
    }
  }
};

export default PayActivityService;
