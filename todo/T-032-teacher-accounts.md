# T-032: Teacher accounts: monitor students' progress

Status: 🟡 in progress (code + tests done, verified on Atlas; browser run pending)

## Flow
- **Teacher sign-up**: a teacher signs up normally (email or Google), then on the onboarding screen picks "I'm a teacher"
  → `/classroom/setup` (class name + optional school). This creates one class with a 6-character join code
  (no 0/O/1/I/L) and sets `isTeacher` on the user, so they skip the student grade onboarding and land on `/classroom`.
- **Student joins**: `/progress` → fold-out "My teachers" → enter the code. The student decides; they can stop sharing
  at any time. Max 5 teachers per student, 60 students per class.
- **Teacher view** `/classroom`: the code (copy button) and every student: practised today or not, days active this
  week, streak, XP, course days, average mastery. Students who have not practised today come first.
  `/classroom/students/[id]`: week, course bar, weak skills of the latest diagnostic, mastery per skill, "remove from class".
- Data comes from the existing `getProgressService` / `getLatestWeakSkillsService`: nothing new is tracked.

## Privacy decision
Students are minors, so sharing is opt-in by the student (code entry), never added by the teacher. Teachers see
progress only: no email, handwriting photos or answers. Either side can end the link (`DELETE /api/classroom/members/[id]`).

## Still to do
- Browser run (teacher + student accounts).
- Regenerate the join code; several classes per teacher; class-wide weak-topic summary; weekly email digest.
- Mention teacher sharing in the privacy policy (T-027).
