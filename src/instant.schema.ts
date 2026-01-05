// Docs: https://www.instantdb.com/docs/modeling-data

import { i } from "@instantdb/core";

const _schema = i.schema({
  entities: {
    $files: i.entity({
      path: i.string().unique().indexed(),
      url: i.string(),
    }),
    $users: i.entity({
      email: i.string().unique().indexed().optional(),
      imageURL: i.string().optional(),
      type: i.string().optional(),
    }),
    logs: i.entity({
      message: i.string(),
      timestamp: i.number().indexed(),
      metadata: i.json().optional(),
    }),
    projects: i.entity({
      name: i.string().indexed(),
      apiKey: i.string().unique().indexed(),
      createdAt: i.number().indexed(),
    }),
  },
  links: {
    projectLogs: {
      forward: {
        on: "projects",
        has: "many",
        label: "logs",
      },
      reverse: {
        on: "logs",
        has: "one",
        label: "project",
      },
    },
    $usersLinkedPrimaryUser: {
      forward: {
        on: "$users",
        has: "one",
        label: "linkedPrimaryUser",
        onDelete: "cascade",
      },
      reverse: {
        on: "$users",
        has: "many",
        label: "linkedGuestUsers",
      },
    },
  },
  rooms: {},
});

// This helps Typescript display nicer intellisense
type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema;

export type { AppSchema };
export default schema;
