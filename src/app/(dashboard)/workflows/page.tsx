'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, X, PlusCircle, Save } from 'lucide-react';

type StepType = 'Generate Email' | 'Schedule' | 'Wait' | 'Check Reply' | 'Follow Up';

interface Step {
  id: string;
  type: StepType;
  config?: any;
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: Step[];
  active: boolean;
}

const defaultWorkflows: Workflow[] = [
  {
    id: 'wf-1',
    name: 'Internship Follow-Up Sequence',
    description: 'Automated follow-up after applying for an internship.',
    active: true,
    steps: [
      { id: 's1', type: 'Generate Email', config: { tone: 'professional' } },
      { id: 's2', type: 'Schedule', config: { delay: 1 } },
      { id: 's3', type: 'Wait', config: { days: 5 } },
      { id: 's4', type: 'Check Reply' },
      { id: 's5', type: 'Follow Up', config: { attemptNumber: 1, maxAttempts: 2 } },
    ],
  },
  {
    id: 'wf-2',
    name: 'Sales Outreach Campaign',
    description: 'Cold email sequence for potential leads.',
    active: false,
    steps: [
      { id: 's1', type: 'Generate Email', config: { tone: 'persuasive' } },
      { id: 's2', type: 'Schedule', config: { delay: 2 } },
      { id: 's3', type: 'Wait', config: { days: 3 } },
      { id: 's4', type: 'Check Reply' },
      { id: 's5', type: 'Follow Up', config: { attemptNumber: 1, maxAttempts: 3 } },
    ],
  },
];

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState<Workflow | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('mailmind_workflows');
    if (saved) {
      setWorkflows(JSON.parse(saved));
    } else {
      setWorkflows(defaultWorkflows);
      localStorage.setItem('mailmind_workflows', JSON.stringify(defaultWorkflows));
    }
  }, []);

  const saveWorkflows = (updated: Workflow[]) => {
    setWorkflows(updated);
    localStorage.setItem('mailmind_workflows', JSON.stringify(updated));
  };

  const toggleActive = (id: string) => {
    saveWorkflows(workflows.map((wf: any) => (wf.id === id ? { ...wf, active: !wf.active } : wf)));
  };

  const deleteWorkflow = (id: string) => {
    saveWorkflows(workflows.filter((wf) => wf.id !== id));
  };

  const handleSaveForm = () => {
    if (!editingWorkflow) return;
    
    if (editingWorkflow.id) {
      saveWorkflows(workflows.map(wf => wf.id === editingWorkflow.id ? editingWorkflow : wf));
    } else {
      saveWorkflows([...workflows, { ...editingWorkflow, id: `wf-${Date.now()}` }]);
    }
    setIsCreating(false);
    setEditingWorkflow(null);
    alert('Workflow saved!'); // Toast alternative
  };

  const addStep = () => {
    if (!editingWorkflow) return;
    setEditingWorkflow({
      ...editingWorkflow,
      steps: [...editingWorkflow.steps, { id: `s-${Date.now()}`, type: 'Generate Email', config: {} }]
    });
  };

  const removeStep = (id: string) => {
    if (!editingWorkflow) return;
    setEditingWorkflow({
      ...editingWorkflow,
      steps: editingWorkflow.steps.filter(s => s.id !== id)
    });
  };

  const updateStepType = (id: string, type: StepType) => {
    if (!editingWorkflow) return;
    setEditingWorkflow({
      ...editingWorkflow,
      steps: editingWorkflow.steps.map(s => s.id === id ? { ...s, type, config: {} } : s)
    });
  };

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen text-foreground fade-in">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Workflows</h1>
          <p className="text-foreground-muted mt-2">Automate your email sequences</p>
        </div>
        <button
          onClick={() => {
            setEditingWorkflow({ id: '', name: '', description: '', steps: [], active: true });
            setIsCreating(true);
          }}
          className="glow-button px-6 py-3 rounded-lg font-medium flex items-center gap-2"
        >
          <Plus size={20} />
          Create Workflow
        </button>
      </div>

      {isCreating && editingWorkflow ? (
        <div className="glass-card p-6 mb-10 slide-up border border-border">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-foreground">Edit Workflow</h2>
            <button onClick={() => setIsCreating(false)} className="text-foreground-muted hover:text-foreground">
              <X size={24} />
            </button>
          </div>
          
          <div className="space-y-4 mb-8">
            <div>
              <label className="block text-sm font-medium mb-1 text-foreground-subtle">Workflow Name</label>
              <input
                type="text"
                value={editingWorkflow.name}
                onChange={(e) => setEditingWorkflow({ ...editingWorkflow, name: e.target.value })}
                className="w-full bg-background-secondary border border-border rounded-md p-3 text-foreground focus:outline-none focus:border-primary transition-colors"
                placeholder="e.g., Follow-up Sequence"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-foreground-subtle">Description</label>
              <textarea
                value={editingWorkflow.description}
                onChange={(e) => setEditingWorkflow({ ...editingWorkflow, description: e.target.value })}
                className="w-full bg-background-secondary border border-border rounded-md p-3 text-foreground focus:outline-none focus:border-primary transition-colors min-h-[100px]"
                placeholder="Describe what this workflow does..."
              />
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4 text-foreground">Steps</h3>
            <div className="space-y-4">
              {editingWorkflow.steps.map((step, index) => (
                <div key={step.id} className="flex items-start gap-4 p-4 rounded-lg bg-background-secondary border border-border">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-subtle text-primary flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-grow">
                    <select
                      value={step.type}
                      onChange={(e) => updateStepType(step.id, e.target.value as StepType)}
                      className="w-full bg-background border border-border rounded-md p-2 mb-2 text-foreground focus:outline-none focus:border-primary"
                    >
                      <option>Generate Email</option>
                      <option>Schedule</option>
                      <option>Wait</option>
                      <option>Check Reply</option>
                      <option>Follow Up</option>
                    </select>
                    {/* Simplified config based on type could go here */}
                  </div>
                  <button onClick={() => removeStep(step.id)} className="text-red-400 hover:text-red-300 p-2">
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={addStep}
              className="mt-4 flex items-center gap-2 text-primary hover:text-primary-hover font-medium transition-colors"
            >
              <PlusCircle size={20} />
              Add Step
            </button>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSaveForm}
              className="bg-primary hover:bg-primary-hover text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
            >
              <Save size={20} />
              Save Workflow
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {workflows.map((wf) => (
            <div key={wf.id} className="glass-card p-6 hover:border-primary transition-all duration-300 relative group">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-foreground">{wf.name}</h3>
                <div className="flex items-center gap-3">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={wf.active} onChange={() => toggleActive(wf.id)} />
                    <div className="w-11 h-6 bg-background-secondary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                  <button onClick={() => deleteWorkflow(wf.id)} className="text-foreground-muted hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
              <p className="text-foreground-muted text-sm mb-4 line-clamp-2">{wf.description}</p>
              <div className="flex items-center gap-2 text-sm font-medium text-foreground-subtle">
                <div className="px-3 py-1 rounded-full bg-background-secondary border border-border">
                  {wf.steps.length} Steps
                </div>
                {wf.active ? (
                  <span className="text-green-400 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-400 pulse-dot"></span> Active</span>
                ) : (
                  <span className="text-foreground-muted">Inactive</span>
                )}
              </div>
            </div>
          ))}
          {workflows.length === 0 && (
            <div className="col-span-full py-12 text-center text-foreground-muted border border-dashed border-border rounded-xl">
              No workflows found. Create one to get started!
            </div>
          )}
        </div>
      )}
    </div>
  );
}
