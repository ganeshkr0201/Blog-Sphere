import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Mail, FileText, Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { usersAPI } from '../../services/api';
import { formatDate } from '../../utils/formatDate';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
      avatar: user?.avatar || '',
    },
  });

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const res = await usersAPI.updateProfile(data);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6">Profile</h1>

      {/* Avatar preview */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-5">
          <div className="relative">
            <img
              src={user?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${user?.name}`}
              alt={user?.name}
              className="h-20 w-20 rounded-2xl object-cover border-2 border-primary-100"
            />
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100 text-lg">{user?.name}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            <p className="text-xs text-slate-400 mt-1">Member since {formatDate(user?.createdAt)}</p>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="card p-6">
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-5">Edit Profile</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Name */}
          <div>
            <label className="label" htmlFor="name">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="name"
                type="text"
                className={`input pl-10 ${errors.name ? 'border-red-400' : ''}`}
                {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'At least 2 characters' } })}
              />
            </div>
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>

          {/* Email (read-only) */}
          <div>
            <label className="label" htmlFor="email">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="email"
                type="email"
                className="input pl-10 opacity-70 cursor-not-allowed"
                value={user?.email || ''}
                readOnly
              />
            </div>
            <p className="mt-1 text-xs text-slate-400">Email cannot be changed.</p>
          </div>

          {/* Bio */}
          <div>
            <label className="label" htmlFor="bio">Bio</label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <textarea
                id="bio"
                rows={3}
                className="input pl-10 resize-none"
                placeholder="Tell readers a bit about yourself…"
                {...register('bio', { maxLength: { value: 500, message: 'Bio cannot exceed 500 characters' } })}
              />
            </div>
            {errors.bio && <p className="mt-1 text-xs text-red-500">{errors.bio.message}</p>}
          </div>

          {/* Avatar URL */}
          <div>
            <label className="label" htmlFor="avatar">Avatar URL</label>
            <div className="relative">
              <Camera className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="avatar"
                type="url"
                className="input pl-10"
                placeholder="https://example.com/avatar.jpg"
                {...register('avatar')}
              />
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Paste a URL for your profile picture. Leave blank to use a generated avatar.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving || !isDirty}
              className="btn-primary flex-1 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
