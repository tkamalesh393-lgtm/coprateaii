import { supabase } from './supabaseClient';
import { User, GrantSubmission, ReviewLog, GrantStatus } from '../types';

// ---------- Row <-> App-type mappers ----------
// The DB uses snake_case; the app's types.ts uses camelCase. Keep the mapping
// in one place so the rest of the app never has to think about it.

function rowToUser(row: any): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    organization: row.organization ?? undefined,
  };
}

function rowToGrant(row: any): GrantSubmission {
  return {
    id: row.id,
    applicantId: row.applicant_id,
    applicantName: row.applicant_name,
    organization: row.organization,
    title: row.title,
    category: row.category,
    budget: Number(row.budget),
    timeline: row.timeline,
    abstract: row.abstract,
    detailedPitch: row.detailed_pitch,
    keyDeliverables: row.key_deliverables ?? [],
    status: row.status,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
  };
}

function rowToLog(row: any): ReviewLog {
  return {
    id: row.id,
    grantId: row.grant_id,
    statusFrom: row.status_from,
    statusTo: row.status_to,
    authorName: row.author_name,
    authorEmail: row.author_email,
    comment: row.comment,
    timestamp: row.timestamp,
  };
}

// ---------- Auth ----------

export async function signUp(
  name: string,
  email: string,
  password: string,
  organization: string,
  role: 'applicant' | 'admin'
): Promise<User> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, organization, role } },
  });
  if (error) throw error;
  if (!data.user) throw new Error('Sign up did not return a user.');

  // If email confirmation is required, there is no active session yet — we
  // can't read the profile back (RLS requires auth.uid()), so stop here with
  // a clear message instead of crashing.
  if (!data.session) {
    throw new Error(
      'Account created. Please check your email to confirm your address, then sign in.'
    );
  }

  // The handle_new_user trigger creates the profile row; fetch it back.
  return fetchProfile(data.user.id);
}

export async function signIn(email: string, password: string): Promise<User> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (!data.user) throw new Error('Sign in did not return a user.');
  return fetchProfile(data.user.id);
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser(): Promise<User | null> {
  const { data } = await supabase.auth.getSession();
  const authUser = data.session?.user;
  if (!authUser) return null;
  try {
    return await fetchProfile(authUser.id);
  } catch {
    return null;
  }
}

async function fetchProfile(id: string): Promise<User> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).single();
  if (error) throw error;
  return rowToUser(data);
}

// ---------- Grants ----------

export async function fetchGrants(): Promise<GrantSubmission[]> {
  // RLS scopes this automatically: applicants see their own, admins see all.
  const { data, error } = await supabase
    .from('grants')
    .select('*')
    .order('submitted_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(rowToGrant);
}

export async function createGrant(
  currentUser: User,
  grantData: Partial<GrantSubmission>
): Promise<GrantSubmission> {
  const { data, error } = await supabase
    .from('grants')
    .insert({
      applicant_id: currentUser.id,
      applicant_name: currentUser.name,
      organization: currentUser.organization || 'Independent Researcher',
      title: grantData.title || '',
      category: grantData.category || '',
      budget: grantData.budget || 0,
      timeline: grantData.timeline || 12,
      abstract: grantData.abstract || '',
      detailed_pitch: grantData.detailedPitch || '',
      key_deliverables: grantData.keyDeliverables || [],
      status: grantData.status || 'Draft',
    })
    .select('*')
    .single();
  if (error) throw error;
  const grant = rowToGrant(data);

  await createLog(currentUser, {
    grantId: grant.id,
    statusFrom: 'Draft',
    statusTo: grant.status,
    comment:
      grant.status === 'Submitted'
        ? 'Created and submitted proposal for advisory board triage.'
        : 'Created proposal in draft mode.',
  });

  return grant;
}

export async function updateGrant(
  currentUser: User,
  grantId: string,
  originalStatus: GrantStatus,
  grantData: Partial<GrantSubmission>
): Promise<GrantSubmission> {
  const nextStatus = grantData.status || originalStatus;

  const { data, error } = await supabase
    .from('grants')
    .update({
      title: grantData.title,
      category: grantData.category,
      budget: grantData.budget,
      timeline: grantData.timeline,
      abstract: grantData.abstract,
      detailed_pitch: grantData.detailedPitch,
      key_deliverables: grantData.keyDeliverables,
      status: nextStatus,
      updated_at: new Date().toISOString(),
    })
    .eq('id', grantId)
    .select('*')
    .single();
  if (error) throw error;

  await createLog(currentUser, {
    grantId,
    statusFrom: originalStatus,
    statusTo: nextStatus,
    comment:
      originalStatus === 'Needs Revision'
        ? 'Resubmitted proposal with updated specifications and metrics.'
        : 'Modified proposal draft fields.',
  });

  return rowToGrant(data);
}

export async function updateGrantStatus(
  currentUser: User,
  grantId: string,
  originalStatus: GrantStatus,
  nextStatus: GrantStatus,
  comment: string
): Promise<GrantSubmission> {
  const { data, error } = await supabase
    .from('grants')
    .update({ status: nextStatus, updated_at: new Date().toISOString() })
    .eq('id', grantId)
    .select('*')
    .single();
  if (error) throw error;

  await createLog(currentUser, {
    grantId,
    statusFrom: originalStatus,
    statusTo: nextStatus,
    comment,
  });

  return rowToGrant(data);
}

// ---------- Review logs ----------

export async function fetchLogs(): Promise<ReviewLog[]> {
  const { data, error } = await supabase
    .from('review_logs')
    .select('*')
    .order('timestamp', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(rowToLog);
}

async function createLog(
  currentUser: User,
  entry: { grantId: string; statusFrom: GrantStatus; statusTo: GrantStatus; comment: string }
): Promise<ReviewLog> {
  const { data, error } = await supabase
    .from('review_logs')
    .insert({
      grant_id: entry.grantId,
      status_from: entry.statusFrom,
      status_to: entry.statusTo,
      author_name: currentUser.name,
      author_email: currentUser.email,
      comment: entry.comment,
    })
    .select('*')
    .single();
  if (error) throw error;
  return rowToLog(data);
}