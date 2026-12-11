// SPDX-License-Identifier: AGPL-3.0-or-later
// Short names for the API's schemas, generated from the back end's OpenAPI in schema.d.ts.
import type { components } from './schema';

type Schemas = components['schemas'];

export type AssignmentIn = Schemas['AssignmentIn'];
export type AssignmentOut = Schemas['AssignmentOut'];
export type AuditEntryOut = Schemas['AuditEntryOut'];
export type GradeRequestIn = Schemas['GradeRequest'];
export type GradeResponse = Schemas['GradeResponse'];
export type HealthOut = Schemas['HealthOut'];
export type HiddenTestsIn = Schemas['HiddenTestsIn'];
export type HiddenTestsOut = Schemas['HiddenTestsOut'];
export type JobOut = Schemas['JobOut'];
export type LoginIn = Schemas['LoginIn'];
export type OrganizationOut = Schemas['OrganizationOut'];
export type PendingScoreOut = Schemas['PendingScoreOut'];
export type SavedScoreOut = Schemas['SavedScoreOut'];
export type SessionOut = Schemas['SessionOut'];
export type StudentOut = Schemas['StudentOut'];
export type SyncItemOut = Schemas['SyncItemOut'];
export type SyncRequestIn = Schemas['SyncRequest'];
export type WatchIn = Schemas['WatchIn'];
