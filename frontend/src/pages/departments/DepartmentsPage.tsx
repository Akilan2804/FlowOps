import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Department, User } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Building2, Plus, Edit3, Trash2, Users } from 'lucide-react';

export const DepartmentsPage: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [headId, setHeadId] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [deptRes, usersRes] = await Promise.all([
        api.get<Department[]>('/departments'),
        api.get<{ content: User[] }>('/users?size=100'),
      ]);
      setDepartments(deptRes.data || []);
      setUsers(usersRes.data.content || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      const payload = { name, description, headId: headId || null };
      if (selectedDept) {
        await api.put(`/departments/${selectedDept.id}`, payload);
      } else {
        await api.post('/departments', payload);
      }
      setIsModalOpen(false);
      resetForm();
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (dept: Department) => {
    if (!window.confirm(`Delete department ${dept.name}? Users in this department will be unassigned.`)) return;
    try {
      await api.delete(`/departments/${dept.id}`);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const openCreateModal = () => {
    resetForm();
    setSelectedDept(null);
    setIsModalOpen(true);
  };

  const openEditModal = (dept: Department) => {
    setSelectedDept(dept);
    setName(dept.name);
    setDescription(dept.description || '');
    setHeadId(dept.headId || '');
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setHeadId('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Departments</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Organize your workforce into functional teams</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={openCreateModal}>
          Create Department
        </Button>
      </div>

      {loading ? (
        <Spinner size="lg" />
      ) : departments.length === 0 ? (
        <EmptyState
          title="No departments created"
          description="Create your first department to categorize employees and projects."
          action={<Button icon={<Plus className="w-4 h-4" />} onClick={openCreateModal}>Create Department</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept) => (
            <Card key={dept.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="p-2.5 bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 rounded-xl">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEditModal(dept)}
                      className="p-1.5 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(dept)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{dept.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {dept.description || 'No description provided.'}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5 font-medium">
                  <Users className="w-4 h-4 text-slate-400" />
                  {dept.memberCount} Members
                </span>
                <span>
                  Head: <strong className="text-slate-800 dark:text-slate-200">{dept.headName || 'Unassigned'}</strong>
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedDept ? 'Edit Department' : 'Create Department'}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Department Name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Engineering, Design, HR..." />
          <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description of department scope" />
          <Select
            label="Department Head"
            value={headId}
            onChange={(e) => setHeadId(e.target.value)}
            options={[
              { value: '', label: 'Select Head...' },
              ...users.map((u) => ({ value: u.id, label: `${u.fullName} (${u.role})` })),
            ]}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={formLoading}>{selectedDept ? 'Save Changes' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
