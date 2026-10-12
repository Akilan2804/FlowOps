import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { supabase } from '../../services/supabaseClient';
import { User, ActivityLog } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { ActivityTimeline } from '../../components/activity/ActivityTimeline';
import { useNavigate } from 'react-router-dom';
import { UserCircle, Mail, Phone, Briefcase, Save, Camera, LogOut } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, refreshUser, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<User | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      const [profRes, actRes] = await Promise.all([
        api.get<User>('/profile'),
        api.get<ActivityLog[]>('/activity'),
      ]);
      setProfile(profRes.data);
      setFullName(profRes.data.fullName || '');
      setPhone(profRes.data.phone || '');
      setJobTitle(profRes.data.jobTitle || '');
      setActivities(actRes.data || []);
    } catch (e) {
      console.error(e);
      if (user) setProfile(user);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ text: 'Please select an image file.', type: 'error' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ text: 'Image must be under 5MB.', type: 'error' });
      return;
    }

    try {
      setUploadingPhoto(true);
      setMessage(null);

      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.id}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const avatarUrl = urlData.publicUrl;

      const res = await api.put<User>('/profile', { avatarUrl });
      setProfile(res.data);
      setMessage({ text: 'Profile photo updated!', type: 'success' });
    } catch (err: any) {
      console.error(err);
      setMessage({ text: 'Failed to upload photo: ' + (err.message || 'Unknown error'), type: 'error' });
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMessage(null);
      const res = await api.put<User>('/profile', {
        fullName,
        phone,
        jobTitle,
      });
      setProfile(res.data);
      await refreshUser();
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
    } catch (err: any) {
      setMessage({ text: 'Failed to update profile: ' + err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner size="lg" />;

  const initials = profile?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">User Profile</h1>
        <p className="text-sm text-slate-500">View and update your personal credentials and activity history</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">

          {/* Profile Card */}
          <Card>
            <div className="flex flex-col sm:flex-row items-center gap-6 p-2">
              {/* Clickable Avatar */}
              <div className="relative group cursor-pointer" onClick={handlePhotoClick}>
                {profile?.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    className="w-20 h-20 rounded-full object-cover shadow-md ring-2 ring-slate-200"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-slate-900 text-white text-2xl font-bold flex items-center justify-center shadow-md">
                    {initials}
                  </div>
                )}
                <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  {uploadingPhoto ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Camera className="w-6 h-6 text-white" />
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoChange}
                />
              </div>

              <div className="text-center sm:text-left space-y-1">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h2 className="text-xl font-bold text-slate-900">{profile?.fullName}</h2>
                  <Badge variant={profile?.role === 'ADMIN' ? 'danger' : profile?.role === 'MANAGER' ? 'purple' : 'info'}>
                    {profile?.role}
                  </Badge>
                </div>
                <p className="text-xs font-semibold text-slate-500">{profile?.email}</p>
                <p className="text-xs font-bold text-slate-900">{profile?.jobTitle || 'Team Member'}</p>
              </div>
            </div>
          </Card>

          {/* Edit Form */}
          <Card title="Edit Personal Information">
            {message && (
              <div className={`mb-4 p-3 rounded-xl text-xs font-bold border ${
                message.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                icon={<UserCircle className="w-4 h-4" />}
                required
              />
              <Input
                label="Email (Read Only)"
                value={profile?.email || ''}
                disabled
                icon={<Mail className="w-4 h-4" />}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Job Title"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  icon={<Briefcase className="w-4 h-4" />}
                />
                <Input
                  label="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  icon={<Phone className="w-4 h-4" />}
                />
              </div>

              <div className="flex justify-between items-center pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={async () => {
                    await signOut();
                    navigate('/login');
                  }}
                  icon={<LogOut className="w-4 h-4 text-[#e50914]" />}
                  className="border-red-200 text-[#e50914] hover:bg-red-50 dark:border-zinc-700 dark:hover:bg-red-950/20"
                >
                  Log Out
                </Button>
                <Button type="submit" isLoading={saving} icon={<Save className="w-4 h-4" />}>
                  Save Profile
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Right Column: Activity Timeline */}
        <Card title="My Activity History">
          <ActivityTimeline activities={activities} />
        </Card>
      </div>
    </div>
  );
};
