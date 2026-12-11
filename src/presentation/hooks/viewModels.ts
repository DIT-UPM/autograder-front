// SPDX-License-Identifier: AGPL-3.0-or-later
// View models: what the pages read and do, as TanStack Query hooks over the use cases. Pages never
// reach the network themselves.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isUnauthorized } from '../../domain/errors';
import {
  isActive,
  type AssignmentKey,
  type AssignmentSettings,
  type GradeRequest,
  type JobFilter,
  type SyncOptions,
  type Watch,
} from '../../domain/models';
import { useUseCases } from '../useCasesContext';
import { keys } from './keys';

export const POLL_INTERVAL_MS = 3000;

/** The session, or null when there is none. */
export function useSession() {
  const uc = useUseCases();
  return useQuery({
    queryKey: keys.session,
    queryFn: async () => {
      try {
        return await uc.currentSession();
      } catch (error) {
        if (isUnauthorized(error)) return null;
        throw error;
      }
    },
    staleTime: 60_000,
    retry: false,
  });
}

export function useLogin() {
  const uc = useUseCases();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (secret: string) => uc.login(secret),
    onSuccess: (session) => client.setQueryData(keys.session, session),
  });
}

export function useLogout() {
  const uc = useUseCases();
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => uc.logout(),
    onSettled: () => {
      client.clear();
      client.setQueryData(keys.session, null);
    },
  });
}

export function useOrganizations() {
  const uc = useUseCases();
  return useQuery({ queryKey: keys.organizations, queryFn: () => uc.listOrganizations(false) });
}

/** Checks every organization's token again. */
export function useRefreshOrganizations() {
  const uc = useUseCases();
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => uc.listOrganizations(true),
    onSuccess: (organizations) => client.setQueryData(keys.organizations, organizations),
  });
}

export function useClassrooms(organization: string, enabled = true) {
  const uc = useUseCases();
  return useQuery({
    queryKey: keys.classrooms(organization),
    queryFn: () => uc.listClassrooms(organization),
    enabled,
  });
}

export function useAssignments(organization: string, classroom: string | null) {
  const uc = useUseCases();
  return useQuery({
    queryKey: keys.assignments(organization, classroom),
    queryFn: () => uc.listAssignments(organization, classroom),
  });
}

export function useAssignment(key: AssignmentKey) {
  const uc = useUseCases();
  return useQuery({ queryKey: keys.assignment(key), queryFn: () => uc.getAssignment(key) });
}

function useAssignmentChanged() {
  const client = useQueryClient();
  return (key: AssignmentKey) => {
    void client.invalidateQueries({ queryKey: keys.allAssignments });
    void client.invalidateQueries({ queryKey: keys.assignment(key) });
  };
}

export function useSaveAssignment() {
  const uc = useUseCases();
  const changed = useAssignmentChanged();
  return useMutation({
    mutationFn: (v: { key: AssignmentKey; settings: AssignmentSettings }) =>
      uc.saveAssignment(v.key, v.settings),
    onSuccess: (_, v) => changed(v.key),
  });
}

export function useRemoveAssignment() {
  const uc = useUseCases();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (key: AssignmentKey) => uc.removeAssignment(key),
    onSuccess: (_, key) => {
      client.removeQueries({ queryKey: keys.assignment(key) });
      void client.invalidateQueries({ queryKey: keys.allAssignments });
    },
  });
}

export function usePreviewSync(organization: string) {
  const uc = useUseCases();
  return useMutation({
    mutationFn: (options: Omit<SyncOptions, 'dryRun'>) => uc.previewSync(organization, options),
  });
}

export function useApplySync(organization: string) {
  const uc = useUseCases();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (options: Omit<SyncOptions, 'dryRun'>) => uc.applySync(organization, options),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: keys.allAssignments });
      void client.invalidateQueries({ queryKey: ['assignment'] });
    },
  });
}

export function useSetWatch(key: AssignmentKey) {
  const uc = useUseCases();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (watch: Pick<Watch, 'enabled' | 'intervalSeconds'>) => uc.setWatch(key, watch),
    onSuccess: (assignment) => {
      client.setQueryData(keys.assignment(key), assignment);
      void client.invalidateQueries({ queryKey: keys.allAssignments });
    },
  });
}

export function useRunWatch(key: AssignmentKey) {
  const uc = useUseCases();
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => uc.runWatch(key),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: keys.assignment(key) });
      void client.invalidateQueries({ queryKey: keys.allJobs });
    },
  });
}

export function useHiddenTests(key: AssignmentKey) {
  const uc = useUseCases();
  return useQuery({ queryKey: keys.hiddenTests(key), queryFn: () => uc.getHiddenTests(key) });
}

export function useSaveHiddenTests(key: AssignmentKey) {
  const uc = useUseCases();
  const client = useQueryClient();
  const changed = useAssignmentChanged();
  return useMutation({
    mutationFn: (text: string) => uc.saveHiddenTests(key, text),
    onSuccess: (saved) => {
      client.setQueryData(keys.hiddenTests(key), saved);
      changed(key);
    },
  });
}

export function useRemoveHiddenTests(key: AssignmentKey) {
  const uc = useUseCases();
  const client = useQueryClient();
  const changed = useAssignmentChanged();
  return useMutation({
    mutationFn: () => uc.removeHiddenTests(key),
    onSuccess: () => {
      client.setQueryData(keys.hiddenTests(key), { tests: [], points: 0 });
      changed(key);
    },
  });
}

/** Asks GitHub, so it only runs when asked for. */
export function useStudents(key: AssignmentKey, enabled: boolean) {
  const uc = useUseCases();
  return useQuery({
    queryKey: keys.students(key),
    queryFn: () => uc.listStudents(key),
    enabled,
    staleTime: 60_000,
  });
}

export function useGrade(key: AssignmentKey) {
  const uc = useUseCases();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (request: GradeRequest) => uc.grade(key, request),
    onSuccess: () => void client.invalidateQueries({ queryKey: keys.allJobs }),
  });
}

/** Refreshes on its own while any job is queued or grading. */
export function useJobs(filter: JobFilter) {
  const uc = useUseCases();
  return useQuery({
    queryKey: keys.jobs(filter),
    queryFn: () => uc.listJobs(filter),
    refetchInterval: (query) => (query.state.data?.some(isActive) ? POLL_INTERVAL_MS : false),
  });
}

export function useJob(id: string) {
  const uc = useUseCases();
  return useQuery({
    queryKey: keys.job(id),
    queryFn: () => uc.getJob(id),
    refetchInterval: (query) =>
      query.state.data && isActive(query.state.data) ? POLL_INTERVAL_MS : false,
  });
}

export function usePendingScores(organization: string | null) {
  const uc = useUseCases();
  return useQuery({
    queryKey: keys.pendingScores(organization),
    queryFn: () => uc.pendingScores(organization),
  });
}

export function useSaveScores() {
  const uc = useUseCases();
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => uc.saveScores(),
    onSuccess: () => void client.invalidateQueries({ queryKey: keys.allScores }),
  });
}

export function useHealth() {
  const uc = useUseCases();
  return useQuery({ queryKey: keys.health, queryFn: () => uc.health(), refetchInterval: 15_000 });
}

export function useServiceInfo() {
  const uc = useUseCases();
  return useQuery({ queryKey: keys.info, queryFn: () => uc.serviceInfo(), staleTime: Infinity });
}

export function useAudit(organization: string | null, limit: number) {
  const uc = useUseCases();
  return useQuery({
    queryKey: keys.audit(organization, limit),
    queryFn: () => uc.audit(organization, limit),
  });
}
