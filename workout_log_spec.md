# Workout Log App - Spec v1.0

## Concept
- Plan your workout before training (exercises, sets, reps, weights).
- During workout, log only the differences from the plan with minimal taps.
- Later, review progress (volume, PR, adherence to plan).

---

## Data Model (High-level)

### Exercise (Master)
- id
- name
- bodyPart (chest, back, shoulders, legs, arms, core, etc.)
- equipment (barbell, dumbbell, machine, cable, bodyweight, band, etc.)
- typeTag (push, pull, legs, full body, etc.)
- defaultUnit (kg, bodyweight, etc.)

### WorkoutSession
- id
- date
- type (push, pull, legs, upper, lower, full, etc.)
- note (optional)

### WorkoutExercise
- exerciseId (ref: Exercise)
- order (No.1, No.2, No.3, ...)
- plannedSets: SetPlan[]
- actualSets: SetRecord[]

### SetPlan
- setIndex (1, 2, 3, ...)
- weight
- reps

### SetRecord
- setIndex
- weight (if same as plan, can be omitted in UI)
- reps
- rpe (optional, advanced mode)
- note (optional)

---

## Main Flows

### 1. Pre-workout: Plan

1. User selects:
   - date
   - workout type (push / pull / legs / etc.)
2. User adds exercises:
   - Filters by bodyPart and equipment
   - Chooses from 100+ exercise master list (can add custom ones)
3. For each exercise, user sets:
   - base weight
   - base reps
   - number of sets
   - app auto-generates each set with the same values
   - user can override each set if needed

### 2. During workout: Log

- For each exercise, show:
  - Plan summary: e.g. `80kg × 8 reps × 3 sets`
- For each set:
  - Pre-filled with planned weight and reps
  - User only edits if it changed (weight, reps)
  - Quick buttons:
    - `+1 rep`, `-1 rep`
    - `+2.5kg`, `+5kg`
  - One tap "Set complete" button to move to next set

### 3. Post-workout: Review

- Per-session summary:
  - Total volume (sum of weight × reps)
  - Volume per exercise
  - Basic adherence to plan (%)
  - PR icon if user hit new max weight or max reps
- Later (future features):
  - Charts for:
    - max weight per exercise over time
    - volume per exercise over time
    - weekly volume per body part

---

## Simplicity vs Rich Data

- MVP:
  - plan (weight, reps, sets)
  - record (weight, reps)
  - volume summary
- Advanced mode (toggle in settings):
  - rpe input
  - per-set note
  - rest timer
  - tempo
