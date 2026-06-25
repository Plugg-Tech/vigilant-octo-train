/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as addresses from "../addresses.js";
import type * as auth from "../auth.js";
import type * as chat from "../chat.js";
import type * as disputes from "../disputes.js";
import type * as http from "../http.js";
import type * as notifications from "../notifications.js";
import type * as orders from "../orders.js";
import type * as paymentMethods from "../paymentMethods.js";
import type * as payments from "../payments.js";
import type * as proStats from "../proStats.js";
import type * as push from "../push.js";
import type * as reviews from "../reviews.js";
import type * as schedule from "../schedule.js";
import type * as seed from "../seed.js";
import type * as services from "../services.js";
import type * as storage from "../storage.js";
import type * as tracking from "../tracking.js";
import type * as users from "../users.js";
import type * as verification from "../verification.js";
import type * as wallet from "../wallet.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  addresses: typeof addresses;
  auth: typeof auth;
  chat: typeof chat;
  disputes: typeof disputes;
  http: typeof http;
  notifications: typeof notifications;
  orders: typeof orders;
  paymentMethods: typeof paymentMethods;
  payments: typeof payments;
  proStats: typeof proStats;
  push: typeof push;
  reviews: typeof reviews;
  schedule: typeof schedule;
  seed: typeof seed;
  services: typeof services;
  storage: typeof storage;
  tracking: typeof tracking;
  users: typeof users;
  verification: typeof verification;
  wallet: typeof wallet;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
