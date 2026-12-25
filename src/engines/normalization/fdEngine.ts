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
  return `${dependency.left.join(', ')} → ${dependency.right.join(', ')}`;
}
