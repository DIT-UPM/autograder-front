// SPDX-License-Identifier: AGPL-3.0-or-later
// What the use cases need from the outside world. Infrastructure implements these; tests fake them.
import type {
  Assignment,
  AssignmentKey,
  AssignmentSettings,
  AuditEntry,
  GradeRequest,
  GradeResult,
  Health,
  HiddenTest,
  HiddenTests,
  Job,
  JobFilter,
  Organization,
  PendingScore,
  SavedScore,
  ServiceInfo,
  Session,
  Student,
  SyncItem,
  SyncOptions,
  Watch,
} from '../domain/models';

export interface SessionGateway {
  /** Rejects with `unauthorized` when there is no valid session. */
  current(): Promise<Session>;
  login(secret: string): Promise<Session>;
  logout(): Promise<void>;
}

export interface OrganizationsGateway {
  list(refresh: boolean): Promise<Organization[]>;
  classrooms(organization: string): Promise<string[]>;
}

export interface AssignmentsGateway {
  list(organization: string, classroom: string | null): Promise<Assignment[]>;
  get(key: AssignmentKey): Promise<Assignment>;
  save(key: AssignmentKey, settings: AssignmentSettings): Promise<Assignment>;
  remove(key: AssignmentKey): Promise<void>;
  sync(organization: string, options: SyncOptions): Promise<SyncItem[]>;
  setWatch(
    key: AssignmentKey,
    watch: Pick<Watch, 'enabled' | 'intervalSeconds'>,
  ): Promise<Assignment>;
  /** Checks for new pushes now; returns how many submissions were queued. */
  runWatch(key: AssignmentKey): Promise<number>;
  hiddenTests(key: AssignmentKey): Promise<HiddenTests>;
  setHiddenTests(key: AssignmentKey, tests: HiddenTest[]): Promise<HiddenTests>;
  removeHiddenTests(key: AssignmentKey): Promise<void>;
  students(key: AssignmentKey): Promise<Student[]>;
  grade(key: AssignmentKey, request: GradeRequest): Promise<GradeResult>;
}

export interface JobsGateway {
  list(filter: JobFilter): Promise<Job[]>;
  get(id: string): Promise<Job>;
}

export interface ScoresGateway {
  pending(organization: string | null): Promise<PendingScore[]>;
  save(): Promise<SavedScore[]>;
}

export interface ServiceGateway {
  health(): Promise<Health>;
  info(): Promise<ServiceInfo>;
  audit(organization: string | null, limit: number): Promise<AuditEntry[]>;
}

export interface Gateways {
  session: SessionGateway;
  organizations: OrganizationsGateway;
  assignments: AssignmentsGateway;
  jobs: JobsGateway;
  scores: ScoresGateway;
  service: ServiceGateway;
}
