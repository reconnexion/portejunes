/** Context of what is posted to the Pods and of what is read from them. The term definitions are
 *  those the SemApps backend of the previous versions published. */
export const JSON_CONTEXT = [
  'https://www.w3.org/ns/activitystreams',
  {
    g1: 'https://portejunes.com/ns/core#',
    vcard: 'http://www.w3.org/2006/vcard/ns#',
    foaf: 'http://xmlns.com/foaf/0.1/',
    apods: 'http://activitypods.org/ns/core#',
    interop: 'http://www.w3.org/ns/solid/interop#',
    xsd: 'http://www.w3.org/2001/XMLSchema#',
    'g1:seed': { '@type': 'xsd:string' },
    'g1:address': { '@type': 'xsd:string' },
    'g1:amount': { '@type': 'xsd:integer' },
    'vcard:photo': { '@type': '@id' }
  }
];
