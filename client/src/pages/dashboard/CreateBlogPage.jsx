import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Save, Eye, EyeOff, FileText, Hash, Image, List, AlignLeft, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { blogsAPI } from '../../services/api';
import { CATEGORIES } from '../../utils/categories';
import { wordCount, readingTime } from '../../utils/formatDate';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const CreateBlogPage = ({ editMode = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [preview, setPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(editMode);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      content: '',
      coverImage: '',
      category: 'Technology',
      tags: '',
      status: 'draft',
    },
  });

  const contentValue = watch('content', '');
  const titleValue = watch('title', '');
  const wc = wordCount(contentValue);
  const rt = readingTime(contentValue);

  // Load blog for edit mode
  useEffect(() => {
    if (!editMode || !id) return;
    setLoading(true);
    blogsAPI
      .getMyBlogs({ limit: 50 })
      .then((res) => {
        const blog = res.data.blogs?.find((b) => b._id === id);
        if (blog) {
          reset({
            title: blog.title,
            description: blog.description,
            content: blog.content,
            coverImage: blog.coverImage || '',
            category: blog.category,
            tags: (blog.tags || []).join(', '),
            status: blog.status,
          });
        } else {
          toast.error('Blog not found');
          navigate('/dashboard/blogs');
        }
      })
      .catch(() => {
        toast.error('Failed to load blog');
        navigate('/dashboard/blogs');
      })
      .finally(() => setLoading(false));
  }, [editMode, id, reset, navigate]);

  const onSubmit = async (formData, status) => {
    setSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        content: formData.content,
        coverImage: formData.coverImage,
        category: formData.category,
        tags: formData.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        status,
      };

      let result;
      if (editMode && id) {
        result = await blogsAPI.update(id, payload);
        toast.success('Blog updated!');
      } else {
        result = await blogsAPI.create(payload);
        toast.success(status === 'published' ? 'Blog published! 🎉' : 'Draft saved!');
      }

      const slug = result.data.blog?.slug;
      if (status === 'published' && slug) {
        navigate(`/blog/${slug}`);
      } else {
        navigate('/dashboard/blogs');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save blog.';
      toast.error(msg);
      if (err.response?.data?.errors) {
        err.response.data.errors.forEach(({ field, message }) => setError(field, { message }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {editMode ? 'Edit Blog' : 'Create New Blog'}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
          {editMode ? 'Update your post below.' : 'Write your story below. Markdown is supported.'}
        </p>
      </div>

      <form>
        <div className="grid gap-6">
          {/* Title */}
          <div>
            <label className="label" htmlFor="title">Blog Title *</label>
            <input
              id="title"
              type="text"
              className={`input text-lg font-semibold ${errors.title ? 'border-red-400' : ''}`}
              placeholder="Enter a compelling title…"
              {...register('title', { required: 'Title is required', minLength: { value: 3, message: 'Title must be at least 3 characters' } })}
            />
            <div className="flex justify-between mt-1">
              {errors.title ? <p className="text-xs text-red-500">{errors.title.message}</p> : <span />}
              <span className="text-xs text-slate-400">{titleValue.length}/200</span>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="label" htmlFor="description">Short Description *</label>
            <textarea
              id="description"
              rows={2}
              className={`input resize-none ${errors.description ? 'border-red-400' : ''}`}
              placeholder="A brief summary of your blog post (shown in cards)…"
              {...register('description', { required: 'Description is required', maxLength: { value: 500, message: 'Max 500 characters' } })}
            />
            {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>}
          </div>

          {/* Category + Tags */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="category">Category *</label>
              <select id="category" className="input" {...register('category', { required: 'Category is required' })}>
                {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="tags">Tags (comma-separated)</label>
              <input
                id="tags"
                type="text"
                className="input"
                placeholder="react, javascript, webdev"
                {...register('tags')}
              />
            </div>
          </div>

          {/* Cover Image */}
          <div>
            <label className="label" htmlFor="coverImage">Cover Image URL</label>
            <div className="relative">
              <Image className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="coverImage"
                type="url"
                className="input pl-10"
                placeholder="https://images.unsplash.com/…"
                {...register('coverImage')}
              />
            </div>
          </div>

          {/* Content editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Content * <span className="text-xs font-normal text-slate-400">(Markdown supported)</span></label>
              <div className="flex items-center gap-3">
                {/* Stats */}
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="flex items-center gap-1"><AlignLeft className="h-3 w-3" />{wc} words</span>
                  <span>·</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{rt} min</span>
                </div>
                {/* Preview toggle */}
                <button
                  type="button"
                  onClick={() => setPreview((v) => !v)}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-primary-600 transition-colors"
                >
                  {preview ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {preview ? 'Edit' : 'Preview'}
                </button>
              </div>
            </div>

            {preview ? (
              <div className="card p-6 prose prose-slate dark:prose-invert max-w-none min-h-[320px]
                prose-headings:font-display prose-headings:font-bold
                prose-a:text-primary-600 dark:prose-a:text-primary-400"
              >
                {contentValue ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{contentValue}</ReactMarkdown>
                ) : (
                  <p className="text-slate-400 italic">Start writing to see a preview…</p>
                )}
              </div>
            ) : (
              <div>
                <textarea
                  rows={16}
                  className={`input resize-y font-mono text-sm leading-relaxed ${errors.content ? 'border-red-400' : ''}`}
                  placeholder={`# Start with a heading\n\nWrite your story here using **Markdown**.\n\n## A subheading\n\nYou can use code blocks, lists, links, and more.`}
                  {...register('content', { required: 'Content is required', minLength: { value: 20, message: 'Content must be at least 20 characters' } })}
                />
                {errors.content && <p className="mt-1 text-xs text-red-500">{errors.content.message}</p>}
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleSubmit((data) => onSubmit(data, 'draft'))}
              disabled={submitting}
              className="btn-secondary flex-1"
            >
              <Save className="h-4 w-4" />
              {submitting ? 'Saving…' : 'Save as Draft'}
            </button>
            <button
              type="button"
              onClick={handleSubmit((data) => onSubmit(data, 'published'))}
              disabled={submitting}
              className="btn-primary flex-1"
            >
              <FileText className="h-4 w-4" />
              {submitting ? 'Publishing…' : 'Publish Blog'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateBlogPage;
