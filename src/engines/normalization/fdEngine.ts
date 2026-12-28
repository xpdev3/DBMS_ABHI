export interface FunctionalDependency {
  left: string[];
  right: string[];
}

function unique(values: string[]) {
  return [...new Set(values)];
}

/** Compute X+ using Armstrong's axioms. */
export function attributeClosure(start: string[], dependencies: FunctionalDependency[]): Set<string> {
  const closure = new Set(start);
  let changed = true;
  while (changed) {
    changed = false;
    for (const dependency of dependencies) {
      if (dependency.left.every((attribute) => closure.has(attribute))) {
        for (const attribute of dependency.right) {
          if (!closure.has(attribute)) {
            closure.add(attribute);
            changed = true;
          }
        }
      }
    }
  }
  return closure;
}

export function isSuperkey(candidate: string[], attributes: string[], dependencies: FunctionalDependency[]) {
  const closure = attributeClosure(candidate, dependencies);
  return attributes.every((attribute) => closure.has(attribute));
}

/** Enumerate minimal superkeys for small teaching schemas. */
export function candidateKeys(attributes: string[], dependencies: FunctionalDependency[]): string[][] {
  if (isSuperkey([], attributes, dependencies)) return [[]];
  const keys: string[][] = [];
  const attributesSorted = [...attributes].sort();
  const combinations = (size: number) => {
    const result: string[][] = [];
    const visit = (start: number, current: string[]) => {
      if (current.length === size) {
        result.push([...current]);
        return;
      }
      for (let index = start; index < attributesSorted.length; index += 1) {
        current.push(attributesSorted[index]);
        visit(index + 1, current);
        current.pop();
      }
    };
    visit(0, []);
    return result;
  };

  for (let size = 1; size <= attributesSorted.length; size += 1) {
    for (const candidate of combinations(size)) {
      if (keys.some((key) => key.every((attribute) => candidate.includes(attribute)))) continue;
      if (isSuperkey(candidate, attributesSorted, dependencies)) keys.push(candidate);
    }
  }
  return keys;
}

/** A compact canonical-cover approximation for small, single-attribute RHS sets. */
export function canonicalCover(attributes: string[], dependencies: FunctionalDependency[]): FunctionalDependency[] {
  // Attributes are part of the public API for callers that validate the schema.
  void attributes;
  const result: FunctionalDependency[] = dependencies.map((dependency) => ({
    left: [...dependency.left],
    right: unique(dependency.right),
  })).flatMap((dependency) => dependency.right.map((attribute) => ({ left: [...dependency.left], right: [attribute] })));

  // Remove duplicate FDs.
  const seen = new Set<string>();
  const deduplicated = result.filter((dependency) => {
    const key = `${[...dependency.left].sort().join(',')}->${dependency.right[0]}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Remove extraneous left-side attributes when the reduced FD has the same closure.
  const reduced = deduplicated.filter((dependency) => {
    if (dependency.left.length < 2) return true;
    const withoutEach = dependency.left.map((attribute) => dependency.left.filter((item) => item !== attribute));
    return !withoutEach.some((left) => {
      const closure = attributeClosure(left, deduplicated.filter((item) => item !== dependency));
      return closure.has(dependency.right[0]);
    });
  });

  // Remove redundant FDs by checking whether the remaining set implies each one.
  return reduced.filter((dependency, index) => {
    const others = reduced.filter((_, otherIndex) => otherIndex !== index);
    const closure = attributeClosure(dependency.left, others);
    return !dependency.right.every((attribute) => closure.has(attribute));
  });
}

export function parseDependencies(input: string): FunctionalDependency[] {
  return input.split(/\n|;/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const match = line.match(/^([A-Za-z0-9_, ]+)\s*(?:->|→)\s*([A-Za-z0-9_, ]+)$/);
    if (!match) throw new Error(`Could not parse dependency: ${line}`);
    const splitAttributes = (value: string) => value.split(',').map((attribute) => attribute.trim()).filter(Boolean);
    return { left: splitAttributes(match[1]), right: splitAttributes(match[2]) };
  });
}

export function formatDependency(dependency: FunctionalDependency) {
  return `${dependency.left.join(', ') || '∅'} → ${dependency.right.join(', ')}`;
}

function subsets(values: string[]) {
  const result: string[][] = [];
  const visit = (start: number, current: string[]) => {
    result.push([...current]);
    for (let index = start; index < values.length; index += 1) {
      current.push(values[index]);
      visit(index + 1, current);
      current.pop();
    }
  };
  visit(0, []);
  return result.sort((a, b) => a.length - b.length);
}

/**
 * Project the closure of F onto one component. Enumerating minimal left sides
 * is intentional: using only the originally written FDs would miss implied
 * dependencies such as A → C when A → B and B → C are both present.
 */
export function projectDependencies(attributes: string[], relation: string[], dependencies: FunctionalDependency[]): FunctionalDependency[] {
  const relationSet = new Set(relation);
  const allowed = attributes.filter((attribute) => relationSet.has(attribute));
  const projected: FunctionalDependency[] = [];
  for (const rhs of allowed) {
    const candidates = allowed.filter((attribute) => attribute !== rhs);
    const minimalLeftSides: string[][] = [];
    for (const left of subsets(candidates)) {
      if (minimalLeftSides.some((existing) => existing.every((attribute) => left.includes(attribute)))) continue;
      if (attributeClosure(left, dependencies).has(rhs)) minimalLeftSides.push(left);
    }
    for (const left of minimalLeftSides) projected.push({ left, right: [rhs] });
  }
  return projected;
}

/** Chase a decomposition table until all FD-induced equalities are applied. */
export function isLosslessJoin(attributes: string[], decomposition: string[][], dependencies: FunctionalDependency[]): boolean {
  if (decomposition.some((relation) => relation.length === attributes.length && attributes.every((attribute) => relation.includes(attribute)))) return true;
  if (decomposition.length === 0 || decomposition.some((relation) => relation.some((attribute) => !attributes.includes(attribute)))) return false;
  const columns = new Map(attributes.map((attribute, index) => [attribute, index]));
  const table = decomposition.map((relation, rowIndex) => attributes.map((attribute, columnIndex) => (
    relation.includes(attribute) ? `a:${columnIndex}` : `b:${rowIndex}:${columnIndex}`
  )));
  let changed = true;
  while (changed) {
    changed = false;
    for (const dependency of dependencies) {
      for (let leftRow = 0; leftRow < table.length; leftRow += 1) {
        for (let rightRow = leftRow + 1; rightRow < table.length; rightRow += 1) {
          const agrees = dependency.left.every((attribute) => table[leftRow][columns.get(attribute)!] === table[rightRow][columns.get(attribute)!]);
          if (!agrees) continue;
          for (const attribute of dependency.right) {
            const column = columns.get(attribute);
            if (column === undefined) continue;
            const left = table[leftRow][column];
            const right = table[rightRow][column];
            if (left === right) continue;
            const target = left.startsWith('a:') ? left : right.startsWith('a:') ? right : left;
            if (left !== target) { table[leftRow][column] = target; changed = true; }
            if (right !== target) { table[rightRow][column] = target; changed = true; }
          }
        }
      }
    }
  }
  return table.some((row) => row.every((cell) => cell.startsWith('a:')));
}

/** Test whether the projected components imply every original FD. */
export function isDependencyPreserving(attributes: string[], dependencies: FunctionalDependency[], decomposition: string[][]): boolean {
  if (decomposition.length === 0) return dependencies.length === 0;
  const projected = decomposition.flatMap((relation) => projectDependencies(attributes, relation, dependencies));
  return dependencies.every((dependency) => {
    const closure = attributeClosure(dependency.left, projected);
    return dependency.right.every((attribute) => closure.has(attribute));
  });
}

/** Recursively split non-superkey determinants using lossless BCNF splits. */
export function decomposeBCNF(attributes: string[], dependencies: FunctionalDependency[]): string[][] {
  const visit = (relation: string[]): string[][] => {
    const projected = projectDependencies(attributes, relation, dependencies);
    const violation = projected.find((dependency) => dependency.right.some((attribute) => !dependency.left.includes(attribute))
      && !isSuperkey(dependency.left, relation, projected));
    if (!violation) return [relation];
    const closure = attributeClosure(violation.left, projected);
    const dependent = relation.filter((attribute) => closure.has(attribute));
    const first = relation.filter((attribute) => dependent.includes(attribute));
    const second = relation.filter((attribute) => !dependent.includes(attribute) || violation.left.includes(attribute));
    // A non-trivial violation should always make both components smaller. The
    // guard prevents malformed custom input from causing an infinite recursion.
    if (first.length === 0 || second.length === 0 || first.length === relation.length || second.length === relation.length) return [relation];
    return [...visit(first), ...visit(second)];
  };
  return visit([...attributes]);
}

export interface NormalizationAnalysis {
  keys: string[][];
  partial: FunctionalDependency[];
  bcnfViolations: FunctionalDependency[];
  decomposition: string[][];
  losslessJoin: boolean;
  dependencyPreserved: boolean;
  anomalies: string[];
}

/** Generate anomaly explanations from the supplied relation, never preset names. */
export function describeNormalizationAnomalies(attributes: string[], dependencies: FunctionalDependency[], keys = candidateKeys(attributes, dependencies)): string[] {
  const prime = new Set(keys.flat());
  const violations = dependencies.filter((dependency) => dependency.right.some((attribute) => !dependency.left.includes(attribute))
    && !isSuperkey(dependency.left, attributes, dependencies));
  if (violations.length === 0) return [`No partial-dependency or non-superkey-determinant anomaly was found in (${attributes.join(', ')}).`];
  return violations.map((dependency) => {
    const partial = keys.some((key) => key.length > dependency.left.length && dependency.left.every((attribute) => key.includes(attribute))
      && dependency.right.some((attribute) => !prime.has(attribute)));
    const kind = partial ? 'Partial-dependency' : 'BCNF';
    return `${kind} anomaly for ${formatDependency(dependency)}: ${dependency.left.join(', ')} is not a superkey, so ${dependency.right.join(', ')} can be repeated and updated inconsistently; inserting or deleting the last associated row can also lose or invent facts.`;
  });
}

export function analyzeNormalization(attributes: string[], dependencies: FunctionalDependency[]): NormalizationAnalysis {
  const uniqueAttributes = unique(attributes);
  if (uniqueAttributes.length === 0) throw new Error('Enter at least one relation attribute.');
  if (uniqueAttributes.length !== attributes.length) throw new Error('Relation attribute names must be unique.');
  for (const dependency of dependencies) {
    const unknown = [...dependency.left, ...dependency.right].filter((attribute) => !uniqueAttributes.includes(attribute));
    if (unknown.length > 0) throw new Error(`Dependency uses attributes outside the relation: ${unknown.join(', ')}.`);
    if (dependency.left.length === 0 || dependency.right.length === 0) throw new Error('Each dependency needs at least one attribute on both sides.');
  }
  const keys = candidateKeys(uniqueAttributes, dependencies);
  const prime = new Set(keys.flat());
  const partial = dependencies.filter((dependency) => keys.some((key) => key.length > dependency.left.length && dependency.left.every((attribute) => key.includes(attribute)) && dependency.right.some((attribute) => !prime.has(attribute))));
  const bcnfViolations = dependencies.filter((dependency) => !isSuperkey(dependency.left, uniqueAttributes, dependencies) && dependency.right.some((attribute) => !dependency.left.includes(attribute)));
  const decomposition = decomposeBCNF(uniqueAttributes, dependencies);
  return {
    keys,
    partial,
    bcnfViolations,
    decomposition,
    losslessJoin: isLosslessJoin(uniqueAttributes, decomposition, dependencies),
    dependencyPreserved: isDependencyPreserving(uniqueAttributes, dependencies, decomposition),
    anomalies: describeNormalizationAnomalies(uniqueAttributes, dependencies, keys),
  };
}
