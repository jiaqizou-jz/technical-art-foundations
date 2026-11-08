export interface CanvasSource {
  kind: 'week' | 'assignment' | 'resource' | 'material' | 'staff';
  source: number | `https://canvas.duke.edu/${string}`;
  entryId?: string;
  week?: number;
  status: 'migrated' | 'linked' | 'duplicate' | 'not-published' | 'excluded-private';
  duplicateOf?: number | `https://canvas.duke.edu/${string}`;
}

export const canvasSources: CanvasSource[] = [
  { kind: 'resource', source: 163671, entryId: 'required-software', status: 'linked' },
  { kind: 'resource', source: 'https://canvas.duke.edu/courses/87130/modules', entryId: 'optional-software', status: 'linked' },
  { kind: 'resource', source: 'https://canvas.duke.edu/courses/87130', entryId: 'course-link', status: 'linked' },

  { kind: 'week', source: 161460, week: 1, status: 'migrated' },
  { kind: 'week', source: 161461, week: 2, status: 'migrated' },
  { kind: 'week', source: 163643, week: 3, status: 'migrated' },
  { kind: 'week', source: 163644, week: 4, status: 'migrated' },
  { kind: 'week', source: 163645, week: 5, status: 'migrated' },
  { kind: 'week', source: 163646, week: 6, status: 'not-published' },
  { kind: 'week', source: 163647, week: 7, status: 'migrated' },
  { kind: 'week', source: 163648, week: 8, status: 'migrated' },
  { kind: 'week', source: 163649, week: 9, status: 'migrated' },
  { kind: 'week', source: 163650, week: 10, status: 'migrated' },
  { kind: 'week', source: 163651, week: 11, status: 'not-published' },
  { kind: 'week', source: 163652, week: 12, status: 'not-published' },
  { kind: 'assignment', source: 163653, entryId: 'final-project', status: 'not-published' },

  { kind: 'staff', source: 347015, status: 'migrated' },
  { kind: 'week', source: 347022, week: 1, status: 'migrated' },
  { kind: 'assignment', source: 347023, entryId: 'lab-1-think-like-a-technical-artist', status: 'migrated' },
  { kind: 'assignment', source: 989316, entryId: 'lab-1-think-like-a-technical-artist', status: 'linked' },
  { kind: 'week', source: 347889, week: 2, status: 'migrated' },
  { kind: 'week', source: 997793, week: 2, status: 'linked' },
  { kind: 'week', source: 1009012, week: 2, status: 'duplicate', duplicateOf: 997793 },
  { kind: 'resource', source: 348666, entryId: 'python-automation', status: 'migrated' },
  { kind: 'week', source: 357232, week: 5, status: 'migrated' },
  { kind: 'resource', source: 357233, entryId: 'unreal-tooling', status: 'migrated' },
  { kind: 'week', source: 357234, week: 8, status: 'migrated' },
  { kind: 'week', source: 357235, week: 9, status: 'migrated' },
  { kind: 'resource', source: 357253, entryId: 'shaders-materials', status: 'migrated' },
  { kind: 'week', source: 358039, week: 10, status: 'migrated' },
  { kind: 'resource', source: 358040, entryId: 'profiling-optimization', status: 'migrated' },

  { kind: 'assignment', source: 401644, entryId: 'lab-1-think-like-a-technical-artist', status: 'migrated' },
  { kind: 'assignment', source: 402043, entryId: 'journal-entry-3-technical-art-growth-reflection', status: 'not-published' },
  { kind: 'material', source: 5370548, status: 'migrated' },
  { kind: 'resource', source: 'https://canvas.duke.edu/courses/87130/files/5493618?wrap=1', entryId: 'maya-usd', status: 'linked' },
  { kind: 'resource', source: 'https://canvas.duke.edu/courses/87130/files/5493684?wrap=1', entryId: 'maya-usd', status: 'linked' },

  { kind: 'assignment', source: 'https://canvas.duke.edu/courses/87130/assignments/401644/submissions', entryId: 'student-submissions', status: 'excluded-private' },
  { kind: 'assignment', source: 'https://canvas.duke.edu/courses/87130/gradebook', entryId: 'grades', status: 'excluded-private' },
  { kind: 'assignment', source: 'https://canvas.duke.edu/courses/87130/gradebook/speed_grader', entryId: 'feedback', status: 'excluded-private' },
  { kind: 'assignment', source: 'https://canvas.duke.edu/courses/87130/gradebook/speed_grader?assignment_id=401644', entryId: 'private-comments', status: 'excluded-private' },
  { kind: 'resource', source: 'https://canvas.duke.edu/courses/87130/discussion_topics', entryId: 'discussion-replies', status: 'excluded-private' },
];
