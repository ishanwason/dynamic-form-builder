---
name: architecture
description: Review Form Builder architecture decisions and trade-offs
---

# Architecture Review Skill

## Purpose
Analyze and explain architectural decisions with focus on extensibility, type safety, and evaluation criteria.

## Key Questions to Address

### 1. Extensibility
**Question:** Can someone add an 11th field type without editing 6 existing files?

**Architecture:**
- Field Registry singleton pattern
- Each field type is self-contained module
- Adding new field touches exactly 3 files:
  1. Create `src/features/fields/registry/{field-name}.tsx`
  2. Import in `FieldRegistry.ts`
  3. Add to discriminated union in `types/field.ts`

**Trade-off:** Small boilerplate vs. zero coupling to core

### 2. Conditional Logic Correctness
**Question:** Does it handle chained conditions (A→B→C), hidden required fields, real-time updates?

**Architecture:**
- Topological sort (Kahn's algorithm) for dependency resolution
- Hidden fields skip validation entirely (not just ignore errors)
- `useWatch` from React Hook Form for real-time evaluation

**Trade-off:** AND logic only (simpler), OR logic requires more complex evaluation

### 3. Type Safety
**Question:** Do TypeScript types communicate design or are they decorative?

**Architecture:**
- Discriminated unions for Field type (impossible states impossible)
- Type narrowing works automatically in switch/if statements
- Generic `FieldDefinition<T>` ensures field config types match

**Trade-off:** Strict typing vs. flexibility (chose strict)

### 4. Performance
**Question:** Does it scale to 100+ field forms?

**Architecture:**
- Route-based code splitting (85% smaller initial bundle)
- Vendor chunk splitting (react, dnd-kit, form libs separate)
- useMemo for conditional engine evaluation
- Custom validators instead of Zod (70% smaller)

**Trade-off:** Bundle size vs. feature completeness

## Verification Checklist

- [ ] Build passes with `strict: true`
- [ ] Adding new field type takes <5 minutes
- [ ] Hidden required fields don't block submission
- [ ] Chained conditions work (A→B→C)
- [ ] Bundle size <500KB uncompressed

## Success Criteria

Architecture review successful when:
- All trade-offs are documented with reasoning
- Evaluation criteria explicitly addressed
- Alternative approaches considered and rejected with reasons
