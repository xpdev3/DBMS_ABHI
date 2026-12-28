import { useMemo, useState } from 'react';
import { analyzeNormalization, parseDependencies, type NormalizationAnalysis } from '../../engines/normalization/fdEngine';
import { buildHashBuckets, hashString } from '../../engines/labs/teachingLabs';
import { LabField, LabNote, LabTable } from './shared';

type Entity = { id: string; name: string; key: string; weak: boolean };
type Relationship = { id: number; from: string; to: string; cardinality: '1:N' | 'M:N' };

export function ErBuilderLab() {
  const [entities, setEntities] = useState<Entity[]>([
    { id: 'student', name: 'Student', key: 'student_id', weak: false },
    { id: 'course', name: 'Course', key: 'course_id', weak: false },
    { id: 'enrollment', name: 'Enrollment', key: 'enrollment_id', weak: true },
  ]);
  const [relationships, setRelationships] = useState<Relationship[]>([
    { id: 1, from: 'student', to: 'course', cardinality: 'M:N' },
    { id: 2, from: 'student', to: 'enrollment', cardinality: '1:N' },
  ]);
  const [name, setName] = useState('Department');
  const [key, setKey] = useState('department_id');
  const [weak, setWeak] = useState(false);
  const [from, setFrom] = useState('student');
  const [to, setTo] = useState('course');
  const [cardinality, setCardinality] = useState<'1:N' | 'M:N'>('1:N');
  const [compiled, setCompiled] = useState(true);

  const addEntity = () => {
    const cleanName = name.trim();
    const cleanKey = key.trim();
    if (!cleanName || !cleanKey) return;
    const id = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    if (entities.some((entity) => entity.id === id)) return;
    setEntities((current) => [...current, { id, name: cleanName, key: cleanKey, weak }]);
    setCompiled(false);
  };
  const addRelationship = () => {
    if (from === to) return;
    setRelationships((current) => [...current, { id: Math.max(0, ...current.map((item) => item.id)) + 1, from, to, cardinality }]);
    setCompiled(false);
  };
  const schema = useMemo(() => {
    const tables = entities.map((entity) => ({ name: entity.name.toLowerCase(), columns: [entity.key, ...(entity.weak ? ['partial_key'] : []), 'attributes…'], kind: entity.weak ? 'weak entity + identifying key' : 'entity relation' }));
    for (const relationship of relationships) {
      const left = entities.find((entity) => entity.id === relationship.from);
      const right = entities.find((entity) => entity.id === relationship.to);
      if (!left || !right) continue;
      if (relationship.cardinality === 'M:N') {
        tables.push({ name: `${left.name.toLowerCase()}_${right.name.toLowerCase()}`, columns: [`${left.key} (FK)`, `${right.key} (FK)`], kind: 'junction relation' });
      } else {
        const target = tables.find((table) => table.name === right.name.toLowerCase());
        target?.columns.push(`${left.key} (FK)`);
      }
    }
    return tables;
  }, [entities, relationships]);

  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-2">
      <LabField label="Entity name"><input className="input" value={name} onChange={(event) => { setName(event.target.value); setCompiled(false); }} /></LabField>
      <LabField label="Entity key"><input className="input mono" value={key} onChange={(event) => { setKey(event.target.value); setCompiled(false); }} /></LabField>
    </div>
    <label className="checkbox-label"><input type="checkbox" checked={weak} onChange={(event) => setWeak(event.target.checked)} /> Model as a weak entity</label>
    <div className="button-row"><button type="button" className="button button-primary button-small" onClick={addEntity}>Add entity</button></div>
    <div className="er-diagram" aria-label="ER diagram preview">
      <div className="er-entities">{entities.map((entity) => <div className="er-entity" key={entity.id}><strong>{entity.name}</strong><code>{entity.key}</code>{entity.weak && <span className="badge badge-amber">WEAK</span>}<button type="button" onClick={() => { setEntities((current) => current.filter((item) => item.id !== entity.id)); setRelationships((current) => current.filter((item) => item.from !== entity.id && item.to !== entity.id)); setCompiled(false); }} aria-label={`Remove ${entity.name}`}>×</button></div>)}</div>
      <div className="er-relationships">{relationships.map((relationship) => <span className="key-chip" key={relationship.id}>{entities.find((entity) => entity.id === relationship.from)?.name} —{relationship.cardinality}→ {entities.find((entity) => entity.id === relationship.to)?.name}</span>)}</div>
    </div>
    <div className="lab-controls grid grid-3">
      <LabField label="Relationship from"><select className="select" value={from} onChange={(event) => setFrom(event.target.value)}>{entities.map((entity) => <option key={entity.id} value={entity.id}>{entity.name}</option>)}</select></LabField>
      <LabField label="Relationship to"><select className="select" value={to} onChange={(event) => setTo(event.target.value)}>{entities.map((entity) => <option key={entity.id} value={entity.id}>{entity.name}</option>)}</select></LabField>
      <LabField label="Cardinality"><select className="select" value={cardinality} onChange={(event) => setCardinality(event.target.value as '1:N' | 'M:N')}><option value="1:N">1:N</option><option value="M:N">M:N</option></select></LabField>
    </div>
    <div className="button-row"><button type="button" className="button button-secondary button-small" onClick={addRelationship} disabled={from === to}>Add relationship</button><button type="button" className="button button-primary button-small" onClick={() => setCompiled(true)}>Compile relational schema</button></div>
    {compiled && <div className="lab-output"><span className="field-label">Compiled relations</span><div className="stack">{schema.map((table) => <div className="schema-result" key={table.name}><strong>{table.name}</strong><code>{table.columns.join(', ')}</code><small>{table.kind}</small></div>)}</div></div>}
    <LabNote>Mapping rules are a teaching model: participation, subtype mapping, and identifying relationships need additional design decisions.</LabNote>
  </div>;
}

const studentRows: Row[] = [
  { name: 'Asha', dept: 'CS', age: 22 },
  { name: 'Ravi', dept: 'CS', age: 25 },
  { name: 'Mina', dept: 'EE', age: 21 },
];
const otherStudents = [{ name: 'Ravi', dept: 'CS', age: 25 }, { name: 'Zoya', dept: 'EE', age: 24 }];
const departments = [{ dept_id: 'CS', dept_name: 'Computer Science' }, { dept_id: 'EE', dept_name: 'Electrical Engineering' }];
type Row = Record<string, string | number | null>;

export function RelationalAlgebraLab() {
  const [operator, setOperator] = useState('select');
  const [field, setField] = useState('dept');
  const [value, setValue] = useState('CS');
  const result = useMemo(() => {
    let rows: Row[] = studentRows;
    if (operator === 'select') rows = studentRows.filter((row) => String(row[field]) === value);
    if (operator === 'project') {
      const fields = field.split(',').map((item) => item.trim()).filter(Boolean);
      rows = [...new Map(studentRows.map((row) => [JSON.stringify(fields.map((item) => row[item])), Object.fromEntries(fields.map((item) => [item, row[item]]))])).values()];
    }
    if (operator === 'union') rows = [...new Map([...studentRows, ...otherStudents].map((row) => [JSON.stringify(row), row])).values()];
    if (operator === 'difference') rows = studentRows.filter((row) => !otherStudents.some((other) => JSON.stringify(other) === JSON.stringify(row)));
    if (operator === 'product') rows = studentRows.flatMap((left) => otherStudents.map((right) => ({ ...left, other_name: right.name, other_dept: right.dept })));
    if (operator === 'join') rows = studentRows.flatMap((left) => departments.filter((right) => right.dept_id === left.dept).map((right) => ({ name: left.name, dept: left.dept, dept_name: right.dept_name })));
    return rows;
  }, [field, operator, value]);
  const columns = result.length ? Object.keys(result[0]) : ['name', 'dept', 'age'];
  const expressions: Record<string, string> = {
    select: `σ_${field}='${value}'(Students)`, project: `π_${field}(Students)`, union: 'Students ∪ OtherStudents', difference: 'Students − OtherStudents', product: 'Students × OtherStudents', join: 'Students ⋈ Departments',
  };
  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-3">
      <LabField label="Operator"><select className="select" value={operator} onChange={(event) => setOperator(event.target.value)}>{Object.keys(expressions).map((item) => <option key={item} value={item}>{item}</option>)}</select></LabField>
      <LabField label="Field(s)"><input className="input mono" value={field} onChange={(event) => setField(event.target.value)} /></LabField>
      <LabField label="Selection value"><input className="input" value={value} onChange={(event) => setValue(event.target.value)} /></LabField>
    </div>
    <code className="key-solution">{expressions[operator]}</code>
    <LabTable columns={columns} rows={result} />
    <LabNote>Selection filters tuples; projection chooses attributes and applies set semantics. Joins use the displayed department keys.</LabNote>
  </div>;
}

const enrollmentRows = [
  { student: 'Asha', dept: 'CS', course: 'DBMS', grade: 9 },
  { student: 'Ravi', dept: 'CS', course: 'OS', grade: 7 },
  { student: 'Mina', dept: 'EE', course: 'DBMS', grade: 8 },
  { student: 'Zoya', dept: 'EE', course: 'OS', grade: 6 },
];

export function SqlFlowLab() {
  const [dept, setDept] = useState('ALL');
  const [minimumAverage, setMinimumAverage] = useState('7');
  const filtered = enrollmentRows.filter((row) => dept === 'ALL' || row.dept === dept);
  const groups = [...new Set(filtered.map((row) => row.dept))].map((name) => {
    const rows = filtered.filter((row) => row.dept === name);
    return { dept: name, avg_grade: Math.round((rows.reduce((sum, row) => sum + row.grade, 0) / rows.length) * 10) / 10, enrollments: rows.length };
  });
  const having = groups.filter((group) => group.avg_grade >= Number(minimumAverage));
  const projected = having.map((group) => ({ department: group.dept, avg_grade: group.avg_grade }));
  const ordered = [...projected].sort((a, b) => a.department.localeCompare(b.department));
  const stages = [
    { name: 'FROM', detail: `${enrollmentRows.length} enrollment rows`, rows: enrollmentRows },
    { name: 'WHERE', detail: `${filtered.length} rows after department filter`, rows: filtered },
    { name: 'GROUP BY', detail: `${groups.length} department groups`, rows: groups },
    { name: 'HAVING', detail: `${having.length} groups pass average ≥ ${minimumAverage}`, rows: having },
    { name: 'SELECT', detail: `${projected.length} projected rows`, rows: projected },
    { name: 'ORDER BY', detail: 'Departments in ascending order', rows: ordered },
  ];
  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-2">
      <LabField label="Department filter"><select className="select" value={dept} onChange={(event) => setDept(event.target.value)}><option value="ALL">All departments</option><option value="CS">CS</option><option value="EE">EE</option></select></LabField>
      <LabField label="Minimum average grade"><input className="input mono" type="number" min="0" max="10" step="0.5" value={minimumAverage} onChange={(event) => setMinimumAverage(event.target.value)} /></LabField>
    </div>
    <div className="sql-pipeline">{stages.map((stage, index) => <div className="sql-pipeline-step" key={stage.name}><span>{index + 1}</span><div><strong>{stage.name}</strong><p>{stage.detail}</p></div></div>)}</div>
    <LabTable columns={['department', 'avg_grade']} rows={ordered} />
    <LabNote>Logical clause order is shown independently of written SQL order. This is a deterministic row model, not a SQLite plan.</LabNote>
  </div>;
}

const employees = [{ name: 'Asha', dept_id: 'D1' }, { name: 'Ravi', dept_id: 'D2' }, { name: 'Mina', dept_id: null }];
const joinDepartments = [{ dept_id: 'D1', dept_name: 'Computer Science' }, { dept_id: 'D3', dept_name: 'Mathematics' }];

export function JoinAnimatorLab() {
  const [type, setType] = useState('inner');
  const rows = useMemo(() => {
    const matches = (employee: typeof employees[number], department: typeof joinDepartments[number]) => employee.dept_id !== null && employee.dept_id === department.dept_id;
    const result: Row[] = [];
    const add = (employee: typeof employees[number] | null, department: typeof joinDepartments[number] | null) => result.push({ employee: employee?.name ?? null, dept_id: employee?.dept_id ?? department?.dept_id ?? null, dept_name: department?.dept_name ?? null });
    if (type === 'inner' || type === 'left' || type === 'full' || type === 'semi' || type === 'anti') {
      for (const employee of employees) {
        const matched = joinDepartments.filter((department) => matches(employee, department));
        if (type === 'semi') { if (matched.length) add(employee, matched[0]); continue; }
        if (type === 'anti') { if (!matched.length) add(employee, null); continue; }
        if (matched.length) matched.forEach((department) => add(employee, department));
        else if (type === 'left' || type === 'full') add(employee, null);
      }
    }
    if (type === 'right' || type === 'full') {
      for (const department of joinDepartments) if (!employees.some((employee) => matches(employee, department))) add(null, department);
    }
    return result;
  }, [type]);
  return <div className="lab-workspace additional-lab">
    <LabField label="Join type"><select className="select" value={type} onChange={(event) => setType(event.target.value)}>{['inner', 'left', 'right', 'full', 'semi', 'anti'].map((item) => <option key={item} value={item}>{item.toUpperCase()}</option>)}</select></LabField>
    <div className="join-sources"><div><span className="field-label">Employees</span><LabTable columns={['name', 'dept_id']} rows={employees} /></div><div><span className="field-label">Departments</span><LabTable columns={['dept_id', 'dept_name']} rows={joinDepartments} /></div></div>
    <span className="field-label">Transformed rows · {rows.length}</span><LabTable columns={['employee', 'dept_id', 'dept_name']} rows={rows} />
    <LabNote>NULL keys do not match with =. Outer joins pad unmatched rows with NULL; semi/anti joins test existence.</LabNote>
  </div>;
}

type NormalizationResult = NormalizationAnalysis & { error?: string };

export function NormalizationLab() {
  const [attributes, setAttributes] = useState('StudentID, CourseID, Instructor, Grade');
  const [dependencyInput, setDependencyInput] = useState('StudentID, CourseID -> Grade\nCourseID -> Instructor');
  const [analyzed, setAnalyzed] = useState(false);
  const result = useMemo<NormalizationResult>(() => {
    try {
      const attrs = attributes.split(',').map((item) => item.trim()).filter(Boolean);
      if (attrs.length > 12) throw new Error('Use at most 12 attributes so candidate-key enumeration remains interactive.');
      const dependencies = parseDependencies(dependencyInput);
      return analyzeNormalization(attrs, dependencies);
    } catch (error) {
      return { keys: [], partial: [], bcnfViolations: [], decomposition: [], losslessJoin: false, dependencyPreserved: false, anomalies: [], error: error instanceof Error ? error.message : 'Invalid input.' };
    }
  }, [attributes, dependencyInput]);
  return <div className="lab-workspace additional-lab">
    <div className="lab-controls normalization-controls">
      <LabField label="Relation attributes (comma-separated)"><input className="input mono" value={attributes} onChange={(event) => setAttributes(event.target.value)} /></LabField>
      <LabField label="Functional dependencies (one per line)"><textarea className="textarea mono" value={dependencyInput} onChange={(event) => setDependencyInput(event.target.value)} /></LabField>
    </div>
    <div className="button-row"><button type="button" className="button button-primary button-small" onClick={() => setAnalyzed(true)}>Analyze & decompose</button><button type="button" className="button button-secondary button-small" onClick={() => { setAttributes('StudentID, CourseID, Instructor, Grade'); setDependencyInput('StudentID, CourseID -> Grade\nCourseID -> Instructor'); setAnalyzed(false); }}>Reset example</button></div>
    {result.error && <div className="callout callout-amber" role="alert">{result.error}</div>}
    {analyzed && !result.error && <div className="lab-output" aria-live="polite">
      <div className="lab-telemetry"><span><strong>{result.keys.length}</strong> candidate key{result.keys.length === 1 ? '' : 's'}</span><span><strong>{result.partial.length}</strong> partial dependenc{result.partial.length === 1 ? 'y' : 'ies'}</span><span><strong>{result.bcnfViolations.length}</strong> BCNF violation{result.bcnfViolations.length === 1 ? '' : 's'}</span></div>
      <div><span className="field-label">Candidate keys</span><div className="key-chain">{result.keys.map((key) => <span className="key-chip" key={key.join('') || 'empty'}>{key.join(' + ') || '∅'}</span>)}</div></div>
      <div><span className="field-label">BCNF decomposition</span><div className="stack">{result.decomposition.map((table, index) => <code className="key-solution" key={index}>{result.decomposition.length === 1 ? 'Relation' : index === 0 ? 'Project' : 'Keep'} ({table.join(', ')})</code>)}</div></div>
      <div className="normalization-checks">
        <div className={`lab-verdict ${result.losslessJoin ? 'is-valid' : 'is-invalid'}`}><span className={`badge ${result.losslessJoin ? 'badge-green' : 'badge-red'}`}>{result.losslessJoin ? 'LOSSLESS JOIN' : 'LOSSLESS JOIN FAILED'}</span><p>{result.losslessJoin ? 'The chase test reconstructs the original relation without spurious rows.' : 'The chase test found a decomposition that can lose or invent rows.'}</p></div>
        <div className={`lab-verdict ${result.dependencyPreserved ? 'is-valid' : 'is-invalid'}`}><span className={`badge ${result.dependencyPreserved ? 'badge-green' : 'badge-red'}`}>{result.dependencyPreserved ? 'DEPENDENCIES PRESERVED' : 'DEPENDENCIES NOT PRESERVED'}</span><p>{result.dependencyPreserved ? 'The projected relations imply every supplied functional dependency.' : 'At least one supplied dependency cannot be enforced from the projected relations alone.'}</p></div>
      </div>
      <div><span className="field-label">Anomalies for this relation</span><ul className="normalization-anomalies">{result.anomalies.map((anomaly) => <li key={anomaly}>{anomaly}</li>)}</ul></div>
    </div>}
    <LabNote>1NF assumes atomic values. The analyzer checks candidate keys and non-superkey determinants, then independently tests lossless join and dependency preservation.</LabNote>
  </div>;
}

export function HashIndexLab() {
  const [keyInput, setKeyInput] = useState('alpha, beta, gamma, delta, epsilon');
  const [bucketCount, setBucketCount] = useState(3);
  const [lookup, setLookup] = useState('gamma');
  const [resize, setResize] = useState(false);
  const keys = keyInput.split(',').map((key) => key.trim()).filter(Boolean);
  const buckets = useMemo(() => buildHashBuckets(keys, bucketCount), [keyInput, bucketCount]);
  const collisions = buckets.reduce((sum, bucket) => sum + Math.max(0, bucket.keys.length - 1), 0);
  const lookupIndex = hashString(lookup) % bucketCount;
  const lookupBucket = buckets[lookupIndex];
  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-3"><LabField label="Keys"><input className="input mono" value={keyInput} onChange={(event) => setKeyInput(event.target.value)} /></LabField><LabField label="Bucket count"><input className="input mono" type="number" min="1" max="64" value={bucketCount} onChange={(event) => { setBucketCount(Math.min(64, Math.max(1, Number(event.target.value)))); setResize(false); }} /></LabField><LabField label="Lookup key"><input className="input mono" value={lookup} onChange={(event) => setLookup(event.target.value)} /></LabField></div>
    <div className="button-row"><button type="button" className="button button-secondary button-small" onClick={() => { setBucketCount((current) => Math.min(64, current + 1)); setResize(true); }}>Resize and rehash</button><button type="button" className="button button-secondary button-small" onClick={() => { setBucketCount(3); setResize(false); }}>Reset buckets</button></div>
    <div className="lab-telemetry"><span><strong>{keys.length}</strong> keys</span><span><strong>{collisions}</strong> collisions</span><span><strong>{lookupBucket?.keys.length ?? 0}</strong> lookup probes</span></div>
    <div className="hash-buckets">{buckets.map((bucket) => <div className={bucket.index === lookupIndex ? 'is-lookup' : ''} key={bucket.index}><span>bucket {bucket.index}</span><code>{bucket.keys.join(' → ') || 'empty'}</code></div>)}</div>
    <p className="muted" aria-live="polite">{lookup}: bucket {lookupIndex}, {lookupBucket?.keys.includes(lookup) ? 'found' : 'not found'}{resize ? ' · index resized and all keys rehashed' : ''}.</p>
    <LabNote>This static/teaching hash model exposes collisions. It does not preserve key order, so equality lookup and range lookup have different costs.</LabNote>
  </div>;
}
