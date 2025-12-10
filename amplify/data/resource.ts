import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

/**
 * Define your data schema here
 * This example creates a "Note" model with a title and content
 */
const schema = a.schema({
  Note: a
    .model({
      title: a.string().required(),
      content: a.string(),
      createdAt: a.datetime(),
    })
    .authorization((allow) => [
      allow.owner(), // Only the creator can read/update/delete their notes
    ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});
