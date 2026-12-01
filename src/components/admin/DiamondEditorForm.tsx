'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Category, Diamond, DiamondColorOption, DiamondClarityOption, DiamondImage, DiamondSize, DiamondVideo } from '@/lib/types';
import { initialDiamondColors, initialDiamondClarities } from '@/lib/seedData';
import {
  Save,
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  Star,
  CheckCircle,
  Loader2,
  Sparkles,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  RotateCw,
  Video,
} from 'lucide-react';
import { formatSizeMm, stripCloudinaryVideoAudio } from '@/lib/utils';
import { useToast } from '@/components/admin/AdminToast';
import DiamondVideoPlayer from '@/components/public/DiamondVideoPlayer';

interface DiamondEditorFormProps {
  initialDiamond?: Diamond | null;
  categories: Category[];
  availableColors?: DiamondColorOption[];
  availableClarities?: DiamondClarityOption[];
}

export default function DiamondEditorForm({
  initialDiamond,
  categories,
  availableColors,
  availableClarities,
}: DiamondEditorFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const isEditing = Boolean(initialDiamond?.id);

  const [formData, setFormData] = useState({
    id: initialDiamond?.id || '',
    name: initialDiamond?.name || '',
    slug: initialDiamond?.slug || '',
    category_id: initialDiamond?.category_id || (categories[0]?.id || ''),
    shape: initialDiamond?.shape || '',
    color: initialDiamond?.color || '',
    clarity: initialDiamond?.clarity || '',
    short_description: initialDiamond?.short_description || '',
    description: initialDiamond?.description || '',
    is_featured: initialDiamond?.is_featured ?? false,
    is_active: initialDiamond?.is_active ?? true,
    display_order: initialDiamond?.display_order ?? 1,
    seo_title: initialDiamond?.seo_title || '',
    seo_description: initialDiamond?.seo_description || '',
  });

  // Multi-variant states
  const [selectedColors, setSelectedColors] = useState<string[]>(
    initialDiamond?.available_colors && initialDiamond.available_colors.length > 0
      ? initialDiamond.available_colors
      : initialDiamond?.color
      ? [initialDiamond.color]
      : []
  );

  const [selectedClarities, setSelectedClarities] = useState<string[]>(
    initialDiamond?.available_clarities && initialDiamond.available_clarities.length > 0
      ? initialDiamond.available_clarities
      : initialDiamond?.clarity
      ? [initialDiamond.clarity]
      : []
  );

  const [availabilityStatus, setAvailabilityStatus] = useState<
    'Available' | 'Made to Order' | 'Available on Inquiry'
  >(initialDiamond?.availability_status || 'Available');

  const initialVideoList: DiamondVideo[] =
    initialDiamond?.video_urls && initialDiamond.video_urls.length > 0
      ? initialDiamond.video_urls
      : initialDiamond?.video_url
      ? [
          {
            id: 'vid-1',
            url: initialDiamond.video_url,
            title: 'Showcase Video',
            display_order: 1,
          },
        ]
      : [];

  const [videos, setVideos] = useState<DiamondVideo[]>(initialVideoList);
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [spin360Url, setSpin360Url] = useState<string>(initialDiamond?.spin_360_url || '');

  const [colorsList, setColorsList] = useState<DiamondColorOption[]>(
    availableColors && availableColors.length > 0 ? availableColors : initialDiamondColors
  );
  const [claritiesList, setClaritiesList] = useState<DiamondClarityOption[]>(
    availableClarities && availableClarities.length > 0 ? availableClarities : initialDiamondClarities
  );

  const [showAddColorModal, setShowAddColorModal] = useState(false);
  const [newColorName, setNewColorName] = useState('');
  const [newColorCategory, setNewColorCategory] = useState<'standard' | 'fancy'>('standard');
  const [savingColor, setSavingColor] = useState(false);

  const [showAddClarityModal, setShowAddClarityModal] = useState(false);
  const [newClarityName, setNewClarityName] = useState('');
  const [newClarityLabel, setNewClarityLabel] = useState('');
  const [savingClarity, setSavingClarity] = useState(false);

  const [specs, setSpecs] = useState({
    cut_grade: initialDiamond?.specifications?.cut_grade || 'Excellent',
    symmetry: initialDiamond?.specifications?.symmetry || 'Excellent',
    polish: initialDiamond?.specifications?.polish || 'Excellent',
    fluorescence: initialDiamond?.specifications?.fluorescence || 'None',
    table_percentage: initialDiamond?.specifications?.table_percentage || '',
    depth_percentage: initialDiamond?.specifications?.depth_percentage || '',
    facet_count: initialDiamond?.specifications?.facet_count?.toString() || '',
    culet: initialDiamond?.specifications?.culet || '',
    girdle: initialDiamond?.specifications?.girdle || '',
    crafting_origin: initialDiamond?.specifications?.crafting_origin || 'Rajvi Master Lapidary Studio',
  });

  // Images state
  const [images, setImages] = useState<DiamondImage[]>(initialDiamond?.images || []);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageAlt, setNewImageAlt] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoUploadProgress, setVideoUploadProgress] = useState<string | null>(null);
  const [uploadingSpin360, setUploadingSpin360] = useState(false);
  const [spin360UploadProgress, setSpin360UploadProgress] = useState<string | null>(null);

  // Sizes state
  const [sizes, setSizes] = useState<DiamondSize[]>(initialDiamond?.sizes || []);
  const [newSizeMm, setNewSizeMm] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Auto generate slug from name
  const handleNameChange = (val: string) => {
    setFormData((prev) => ({
      ...prev,
      name: val,
      slug: isEditing ? prev.slug : val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    }));
  };

  // Add Image via URL
  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    const newImg: DiamondImage = {
      id: `img-${Date.now()}`,
      diamond_id: formData.id || 'temp',
      image_url: newImageUrl.trim(),
      alt_text: newImageAlt.trim() || formData.name,
      is_primary: images.length === 0,
      display_order: images.length + 1,
      view_tag: images.length === 0 ? 'front' : 'general',
      created_at: new Date().toISOString(),
    };
    setImages((prev) => [...prev, newImg]);
    setNewImageUrl('');
    setNewImageAlt('');
    showToast('Image URL added to gallery.', 'info');
  };

  // Upload single or multiple image files
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    setUploadProgress(`0 of ${files.length} uploaded`);
    try {
      const newImgs: DiamondImage[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadProgress(`Uploading ${i + 1} of ${files.length}...`);
        const data = new FormData();
        data.append('file', file);

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: data,
        });

        const resJson = await res.json();
        if (!res.ok || !resJson.success) {
          throw new Error(resJson.error || `Failed to upload image "${file.name}"`);
        }

        const viewTag =
          images.length === 0 && i === 0
            ? 'front'
            : images.length === 0 && i === 1
            ? 'side'
            : images.length === 0 && i === 2
            ? 'close_up'
            : 'general';

        newImgs.push({
          id: `img-${Date.now()}-${i}`,
          diamond_id: formData.id || 'temp',
          image_url: resJson.imageUrl,
          cloudinary_public_id: resJson.publicId,
          alt_text: formData.name,
          is_primary: images.length === 0 && i === 0,
          display_order: images.length + i + 1,
          view_tag: viewTag,
          created_at: new Date().toISOString(),
        });
      }

      setImages((prev) => [...prev, ...newImgs]);
      showToast(`Successfully uploaded ${files.length} photo${files.length > 1 ? 's' : ''}.`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Image upload failed', 'error');
    } finally {
      setUploadingImage(false);
      setUploadProgress(null);
      if (e.target) e.target.value = '';
    }
  };

  // Shared signed direct-to-Cloudinary upload helper for 360° spins and silent showcase videos
  const uploadDirectCloudinaryMedia = async (
    file: File,
    mediaKind: 'video' | 'spin360',
    onProgress: (label: string) => void
  ): Promise<string> => {
    const signRes = await fetch(`/api/upload?mediaKind=${mediaKind}`);
    const signData = await signRes.json();
    if (!signRes.ok || !signData.success) {
      throw new Error(signData.error || 'Failed to authorize media upload');
    }

    const cFormData = new FormData();
    cFormData.append('file', file);
    cFormData.append('folder', signData.folder);
    cFormData.append('api_key', signData.apiKey);
    cFormData.append('timestamp', signData.timestamp);
    cFormData.append('signature', signData.signature);

    const rawSecureUrl = await new Promise<string>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', signData.uploadUrl);
      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable) {
          const pct = Math.round((evt.loaded / evt.total) * 100);
          onProgress(`Uploading... ${pct}%`);
        }
      };
      xhr.onload = () => {
        try {
          const parsed = JSON.parse(xhr.responseText || '{}');
          if (xhr.status >= 200 && xhr.status < 300 && parsed.secure_url) {
            resolve(parsed.secure_url);
          } else {
            reject(new Error(parsed.error?.message || 'Cloudinary upload failed'));
          }
        } catch {
          reject(new Error('Invalid response from upload server'));
        }
      };
      xhr.onerror = () => reject(new Error('Network error during media upload'));
      xhr.send(cFormData);
    });

    // Always strip audio track via Cloudinary `ac_none` transformation
    return stripCloudinaryVideoAudio(rawSecureUrl);
  };

  // Handle separate 360° Spin (single) or Showcase Videos (single or batch multi-video) upload
  const handleMediaFileUpload = async (
    mediaKind: 'video' | 'spin360',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    const isSpin = mediaKind === 'spin360';
    const setBusy = isSpin ? setUploadingSpin360 : setUploadingVideo;
    const setProgress = isSpin ? setSpin360UploadProgress : setVideoUploadProgress;

    for (const file of files) {
      if (!file.type.startsWith('video/')) {
        showToast(`"${file.name}" is not a valid video file (MP4, WebM, or MOV).`, 'error');
        if (e.target) e.target.value = '';
        return;
      }
      if (file.size > 100 * 1024 * 1024) {
        showToast(`"${file.name}" exceeds 100MB upload limit.`, 'error');
        if (e.target) e.target.value = '';
        return;
      }
    }

    setBusy(true);
    setProgress('Preparing upload...');
    try {
      if (isSpin) {
        const finalUrl = await uploadDirectCloudinaryMedia(files[0], 'spin360', setProgress);
        setSpin360Url(finalUrl);
        showToast('360° spin uploaded (silent). Remember to save changes.', 'success');
      } else {
        const uploadedVideos: DiamondVideo[] = [];
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const finalUrl = await uploadDirectCloudinaryMedia(file, 'video', (label) => {
            setProgress(files.length > 1 ? `Video ${i + 1}/${files.length}: ${label}` : label);
          });
          uploadedVideos.push({
            id: `vid-${Date.now()}-${i}`,
            url: finalUrl,
            title: `Video ${videos.length + i + 1}`,
            display_order: videos.length + i + 1,
          });
        }
        setVideos((prev) => [...prev, ...uploadedVideos]);
        showToast(
          `Uploaded ${uploadedVideos.length} video${uploadedVideos.length > 1 ? 's' : ''} with audio removed. Remember to save changes.`,
          'success'
        );
      }
    } catch (err: any) {
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setBusy(false);
      setProgress(null);
      if (e.target) e.target.value = '';
    }
  };

  const handleAddVideoUrl = () => {
    const trimmed = newVideoUrl.trim();
    if (!trimmed) return;
    const normalizedUrl = stripCloudinaryVideoAudio(trimmed);
    setVideos((prev) => [
      ...prev,
      {
        id: `vid-${Date.now()}`,
        url: normalizedUrl,
        title: newVideoTitle.trim() || `Video ${prev.length + 1}`,
        display_order: prev.length + 1,
      },
    ]);
    setNewVideoUrl('');
    setNewVideoTitle('');
    showToast('Video URL added to list.', 'info');
  };

  const handleMoveVideo = (fromIdx: number, direction: 'left' | 'right') => {
    const toIdx = direction === 'left' ? fromIdx - 1 : fromIdx + 1;
    if (toIdx < 0 || toIdx >= videos.length) return;
    setVideos((prev) => {
      const updated = [...prev];
      const temp = updated[fromIdx];
      updated[fromIdx] = updated[toIdx];
      updated[toIdx] = temp;
      return updated.map((v, idx) => ({ ...v, display_order: idx + 1 }));
    });
  };

  const handleUpdateVideoTitle = (idx: number, title: string) => {
    setVideos((prev) => prev.map((v, i) => (i === idx ? { ...v, title } : v)));
  };

  const handleDeleteVideo = (idx: number) => {
    setVideos((prev) =>
      prev
        .filter((_, i) => i !== idx)
        .map((v, i) => ({ ...v, display_order: i + 1 }))
    );
    showToast('Video removed from list.', 'info');
  };

  // Direct Replace single image file
  const handleReplaceImage = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setUploadProgress('Replacing image...');
    try {
      const data = new FormData();
      data.append('file', file);

      const res = await fetch('/api/upload', { method: 'POST', body: data });
      const resJson = await res.json();
      if (!res.ok || !resJson.success) {
        throw new Error(resJson.error || 'Failed to upload replacement image');
      }

      setImages((prev) =>
        prev.map((img, idx) =>
          idx === index
            ? {
                ...img,
                image_url: resJson.imageUrl,
                cloudinary_public_id: resJson.publicId,
              }
            : img
        )
      );
      showToast('Image successfully replaced.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Replacement failed', 'error');
    } finally {
      setUploadingImage(false);
      setUploadProgress(null);
      if (e.target) e.target.value = '';
    }
  };

  // Move image left/right in gallery order
  const handleMoveImage = (fromIdx: number, direction: 'left' | 'right') => {
    const toIdx = direction === 'left' ? fromIdx - 1 : fromIdx + 1;
    if (toIdx < 0 || toIdx >= images.length) return;
    setImages((prev) => {
      const updated = [...prev];
      const temp = updated[fromIdx];
      updated[fromIdx] = updated[toIdx];
      updated[toIdx] = temp;
      return updated.map((img, idx) => ({
        ...img,
        display_order: idx + 1,
      }));
    });
  };

  // Set Primary Image
  const handleSetPrimary = (index: number) => {
    setImages((prev) =>
      prev.map((img, idx) => ({
        ...img,
        is_primary: idx === index,
      }))
    );
    showToast('Primary gallery image updated.', 'info');
  };

  // Delete Image
  const handleDeleteImage = (index: number) => {
    setImages((prev) => {
      const filtered = prev.filter((_, idx) => idx !== index);
      if (filtered.length > 0 && !filtered.some((i) => i.is_primary)) {
        filtered[0].is_primary = true;
      }
      return filtered;
    });
    showToast('Image removed from draft gallery.', 'info');
  };

  // Add Size
  const handleAddSize = () => {
    const val = parseFloat(newSizeMm);
    if (isNaN(val) || val <= 0) {
      showToast('Please enter a valid positive millimeter number (e.g. 4.5)', 'error');
      return;
    }

    if (sizes.some((s) => Math.abs(s.size_mm - val) < 0.001)) {
      showToast(`Size ${val} mm already exists.`, 'error');
      return;
    }

    const newSize: DiamondSize = {
      id: `size-${Date.now()}`,
      diamond_id: formData.id || 'temp',
      size_mm: val,
      is_available: true,
      display_order: sizes.length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setSizes((prev) => [...prev, newSize].sort((a, b) => a.size_mm - b.size_mm));
    setNewSizeMm('');
    showToast(`Added ${val} mm to size options.`, 'success');
  };

  // Toggle size availability
  const handleToggleSizeAvailable = (sizeId: string) => {
    setSizes((prev) =>
      prev.map((s) => (s.id === sizeId ? { ...s, is_available: !s.is_available } : s))
    );
  };

  // Delete size
  const handleDeleteSize = (sizeId: string) => {
    setSizes((prev) => prev.filter((s) => s.id !== sizeId));
  };

  // Add custom color on the fly
  const handleSaveNewColor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColorName.trim()) return;
    setSavingColor(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_diamond_color',
          payload: {
            name: newColorName.trim(),
            category: newColorCategory,
            display_order: colorsList.length + 1,
            is_active: true,
          },
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setColorsList((prev) => [...prev, data.data]);
        setFormData((prev) => ({ ...prev, color: data.data.name }));
        setNewColorName('');
        setShowAddColorModal(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingColor(false);
    }
  };

  // Add custom clarity on the fly
  const handleSaveNewClarity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClarityName.trim()) return;
    setSavingClarity(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_diamond_clarity',
          payload: {
            name: newClarityName.trim(),
            label: newClarityLabel.trim() || newClarityName.trim(),
            display_order: claritiesList.length + 1,
            is_active: true,
          },
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setClaritiesList((prev) => [...prev, data.data]);
        setFormData((prev) => ({ ...prev, clarity: data.data.name }));
        setNewClarityName('');
        setNewClarityLabel('');
        setShowAddClarityModal(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingClarity(false);
    }
  };

  // Multi-variant handlers
  const handleToggleColor = (col: string) => {
    setSelectedColors((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  const handleToggleClarity = (clr: string) => {
    setSelectedClarities((prev) =>
      prev.includes(clr) ? prev.filter((c) => c !== clr) : [...prev, clr]
    );
  };

  const handleSetImageViewTag = (idx: number, view_tag: string) => {
    setImages((prev) =>
      prev.map((img, i) => (i === idx ? { ...img, view_tag } : img))
    );
  };

  // Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.name.trim()) {
      setErrorMessage('Diamond Name is required.');
      return;
    }

    if (!formData.slug.trim()) {
      setErrorMessage('Slug is required.');
      return;
    }

    setIsSubmitting(true);

    try {
      const cleanedVideos: DiamondVideo[] = videos
        .filter((v) => v.url && v.url.trim() !== '')
        .map((v, idx) => ({
          ...v,
          url: stripCloudinaryVideoAudio(v.url.trim()),
          title: (v.title || '').trim() || `Video ${idx + 1}`,
          display_order: idx + 1,
        }));
      const primaryVideoUrl = cleanedVideos[0]?.url || null;

      const payload: Partial<Diamond> = {
        ...formData,
        color: selectedColors[0] || (formData.color ? formData.color.trim() : null),
        clarity: selectedClarities[0] || (formData.clarity ? formData.clarity.trim() : null),
        available_colors: selectedColors,
        available_clarities: selectedClarities,
        availability_status: availabilityStatus,
        video_url: primaryVideoUrl,
        video_urls: cleanedVideos,
        spin_360_url: spin360Url.trim() ? stripCloudinaryVideoAudio(spin360Url.trim()) : null,
        specifications: {
          ...specs,
          available_colors: selectedColors,
          available_clarities: selectedClarities,
          availability_status: availabilityStatus,
          video_url: primaryVideoUrl,
          video_urls: cleanedVideos,
          spin_360_url: spin360Url.trim() ? stripCloudinaryVideoAudio(spin360Url.trim()) : null,
          facet_count: specs.facet_count ? parseInt(specs.facet_count) : undefined,
        },
        images,
        sizes,
      };

      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_diamond',
          payload,
        }),
      });

      const resJson = await res.json();
      if (!res.ok || !resJson.success) {
        throw new Error(resJson.error || 'Failed to save diamond');
      }

      router.push('/admin/diamonds');
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || 'Error saving diamond');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-rajvi-borderDark/60">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/diamonds"
            className="p-2.5 rounded-sm bg-rajvi-charcoal hover:bg-rajvi-borderDark text-rajvi-offWhite transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl text-rajvi-offWhite font-normal tracking-tight sm:tracking-normal">
              {isEditing ? `Edit Diamond Cut: ${formData.name}` : 'Create New Diamond Cut'}
            </h2>
            <p className="text-[13px] font-sans text-rajvi-offWhite/65 mt-1">
              Configure cut identity, specifications, multi-image gallery, and calibrated sizes.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-rajvi-gold hover:bg-rajvi-goldLight text-rajvi-black font-sans font-semibold text-[13px] uppercase tracking-wider rounded-sm transition-colors shadow-sm disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving Cut...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Diamond Cut</span>
            </>
          )}
        </button>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-950/40 border border-red-800 text-red-300 rounded-sm text-[13px] font-sans">
          {errorMessage}
        </div>
      )}

      {/* Grid: Main Info & Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Main Data */}
        <div className="lg:col-span-2 space-y-8">
          {/* Section: Basic Identity */}
          <div className="bg-[#181714] border border-rajvi-borderDark/80 p-6 sm:p-7 rounded-sm space-y-5">
            <h3 className="font-serif text-lg sm:text-xl text-rajvi-offWhite font-normal border-b border-rajvi-borderDark/60 pb-3">
              Cut Identification
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Diamond Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rose Octagone"
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>

              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  URL Slug <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. rose-octagone"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-mono text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Category
                </label>
                <select
                  value={formData.category_id || ''}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite focus:outline-none focus:border-rajvi-gold transition-colors"
                >
                  <option value="">No Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Shape / Facet Profile <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Octagon Rose Cut"
                  value={formData.shape}
                  onChange={(e) => setFormData({ ...formData, shape: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>

              {/* Availability Status */}
              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Availability Status
                </label>
                <select
                  value={availabilityStatus}
                  onChange={(e) =>
                    setAvailabilityStatus(e.target.value as any)
                  }
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite focus:outline-none focus:border-rajvi-gold font-medium transition-colors"
                >
                  <option value="Available">Available (In Stock Parcel)</option>
                  <option value="Made to Order">Made to Order (Bespoke Cut)</option>
                  <option value="Available on Inquiry">Available on Inquiry</option>
                </select>
              </div>

              {/* Separate 360° Spin Upload & Showcase Video Upload (No Audio) */}
              <div className="sm:col-span-2 pt-3 border-t border-rajvi-borderDark/40 grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* 1. 360° Spin Upload */}
                <div className="p-4 rounded-sm bg-[#151411] border border-rajvi-borderDark/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/90 font-semibold">
                      <RotateCw className="w-3.5 h-3.5 text-rajvi-gold" />
                      <span>360° Spin View (Separate)</span>
                    </label>
                    {spin360Url.trim() && (
                      <button
                        type="button"
                        onClick={() => setSpin360Url('')}
                        className="inline-flex items-center gap-1 text-[11px] font-sans text-red-400 hover:text-red-300 transition-colors"
                      >
                        <X className="w-3 h-3" />
                        <span>Remove 360°</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="url"
                      placeholder="360° spin video URL or V360/Loupe360 link"
                      value={spin360Url}
                      onChange={(e) => setSpin360Url(e.target.value)}
                      className="flex-1 px-3 py-2 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                    />

                    <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#1F1E1A] border border-rajvi-borderDark hover:border-rajvi-gold rounded-sm text-[12px] font-sans text-rajvi-gold font-semibold transition-colors shrink-0">
                      {uploadingSpin360 ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{uploadingSpin360 ? spin360UploadProgress || 'Uploading...' : 'Upload 360°'}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,video/*"
                        disabled={uploadingSpin360}
                        onChange={(e) => handleMediaFileUpload('spin360', e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <p className="text-[11px] font-sans text-rajvi-offWhite/55">
                    Dedicated 360° rotation loop (MP4/WebM/MOV or 360° viewer link). Shown under the <strong>360° View</strong> tab.
                  </p>

                  {spin360Url.trim() && (
                    <div className="mt-2 aspect-video rounded-sm overflow-hidden border border-rajvi-borderDark bg-black">
                      <DiamondVideoPlayer
                        videoUrl={spin360Url}
                        title={`${formData.name || 'Diamond'} 360° Spin Preview`}
                        autoPlay={false}
                        className="w-full h-full"
                      />
                    </div>
                  )}
                </div>

                {/* 2. Multi-Video List Upload (Strictly No Audio) */}
                <div className="p-4 rounded-sm bg-[#151411] border border-rajvi-borderDark/80 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/90 font-semibold">
                      <Video className="w-3.5 h-3.5 text-rajvi-gold" />
                      <span>Showcase Videos ({videos.length} • No Audio)</span>
                    </label>
                    <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#1F1E1A] border border-rajvi-borderDark hover:border-rajvi-gold rounded-sm text-[11px] font-sans text-rajvi-gold font-semibold transition-colors shrink-0">
                      {uploadingVideo ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {uploadingVideo ? videoUploadProgress || 'Uploading...' : 'Upload Videos (Batch)'}
                      </span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,video/*"
                        multiple
                        disabled={uploadingVideo}
                        onChange={(e) => handleMediaFileUpload('video', e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Add Video by URL */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="url"
                      placeholder="Paste MP4, Cloudinary, YouTube, or Vimeo link"
                      value={newVideoUrl}
                      onChange={(e) => setNewVideoUrl(e.target.value)}
                      className="sm:col-span-6 px-3 py-2 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[12px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="Label (e.g. Hand View)"
                      value={newVideoTitle}
                      onChange={(e) => setNewVideoTitle(e.target.value)}
                      className="sm:col-span-4 px-3 py-2 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[12px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                    />
                    <button
                      type="button"
                      onClick={handleAddVideoUrl}
                      className="sm:col-span-2 py-2 px-3 bg-[#1F1E1A] hover:bg-rajvi-gold hover:text-black border border-rajvi-borderDark hover:border-rajvi-gold text-rajvi-gold text-[11px] font-sans uppercase tracking-wider font-semibold rounded-sm transition-colors"
                    >
                      Add
                    </button>
                  </div>

                  <p className="text-[11px] font-sans text-rajvi-offWhite/55">
                    Add unlimited diamond videos per cut (MP4/WebM/MOV up to 100MB each). Audio is automatically stripped & muted.
                  </p>

                  {/* Multi-Video List Grid */}
                  {videos.length > 0 && (
                    <div className="space-y-3 pt-1 max-h-[380px] overflow-y-auto pr-1">
                      {videos.map((vid, idx) => (
                        <div
                          key={vid.id}
                          className="p-3 rounded-sm bg-[#1B1A16] border border-rajvi-borderDark/90 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-1 min-w-[160px]">
                              <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-rajvi-gold/15 text-rajvi-gold border border-rajvi-gold/30 rounded-sm shrink-0">
                                {idx === 0 ? 'Primary' : `#${idx + 1}`}
                              </span>
                              <input
                                type="text"
                                value={vid.title || ''}
                                placeholder={`Video ${idx + 1}`}
                                onChange={(e) => handleUpdateVideoTitle(idx, e.target.value)}
                                className="flex-1 px-2.5 py-1 bg-[#151411] border border-rajvi-borderDark rounded-sm text-[12px] font-sans text-rajvi-offWhite focus:outline-none focus:border-rajvi-gold"
                              />
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleMoveVideo(idx, 'left')}
                                disabled={idx === 0}
                                title="Move up"
                                className="p-1.5 rounded-sm bg-[#151411] border border-rajvi-borderDark text-rajvi-offWhite/75 hover:text-rajvi-gold disabled:opacity-30 transition-colors"
                              >
                                <ChevronLeft className="w-3.5 h-3.5 rotate-90" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveVideo(idx, 'right')}
                                disabled={idx === videos.length - 1}
                                title="Move down"
                                className="p-1.5 rounded-sm bg-[#151411] border border-rajvi-borderDark text-rajvi-offWhite/75 hover:text-rajvi-gold disabled:opacity-30 transition-colors"
                              >
                                <ChevronRight className="w-3.5 h-3.5 rotate-90" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteVideo(idx)}
                                title="Remove video"
                                className="p-1.5 rounded-sm bg-[#151411] border border-rajvi-borderDark text-red-400 hover:bg-red-950/50 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="aspect-video rounded-sm overflow-hidden border border-rajvi-borderDark bg-black">
                            <DiamondVideoPlayer
                              videoUrl={vid.url}
                              title={vid.title || `${formData.name || 'Diamond'} Video ${idx + 1}`}
                              autoPlay={false}
                              className="w-full h-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Multiple Available Colors & Presets */}
            <div className="pt-4 border-t border-rajvi-borderDark/40 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium">
                  Supported Color Grades ({selectedColors.length} Selected)
                </label>
                <div className="flex items-center gap-2 text-[11px] font-sans">
                  <span className="text-rajvi-offWhite/50">Presets:</span>
                  <button
                    type="button"
                    onClick={() => setSelectedColors(['D', 'E', 'F'])}
                    className="px-2 py-0.5 bg-[#1F1E1A] hover:bg-rajvi-gold hover:text-black text-rajvi-gold border border-rajvi-borderDark rounded-sm transition-colors font-medium"
                  >
                    D – F
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedColors(['D', 'E', 'F', 'G', 'H'])}
                    className="px-2 py-0.5 bg-[#1F1E1A] hover:bg-rajvi-gold hover:text-black text-rajvi-gold border border-rajvi-borderDark rounded-sm transition-colors font-medium"
                  >
                    D – H
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedColors([])}
                    className="px-2 py-0.5 bg-[#1F1E1A] hover:bg-red-500 hover:text-white text-rajvi-offWhite/60 border border-rajvi-borderDark rounded-sm transition-colors font-medium"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddColorModal(true)}
                    className="text-rajvi-gold hover:text-rajvi-goldLight ml-1.5 inline-flex items-center gap-1 font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New</span>
                  </button>
                </div>
              </div>

              {/* Color Chips */}
              <div className="flex flex-wrap gap-2 p-2.5 bg-[#141311] border border-rajvi-borderDark/60 rounded-sm">
                {colorsList.map((c) => {
                  const isChecked = selectedColors.includes(c.name);
                  return (
                    <button
                      key={c.id || c.name}
                      type="button"
                      onClick={() => handleToggleColor(c.name)}
                      className={`px-3 py-1.5 text-xs font-sans rounded-sm transition-all border font-medium ${
                        isChecked
                          ? 'bg-rajvi-gold text-black border-rajvi-gold font-semibold shadow-sm'
                          : 'bg-[#1F1E1A] text-rajvi-offWhite/80 border-rajvi-borderDark hover:border-rajvi-gold/50'
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Multiple Available Clarities & Presets */}
            <div className="pt-4 border-t border-rajvi-borderDark/40 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium">
                  Supported Clarity / Purity Grades ({selectedClarities.length} Selected)
                </label>
                <div className="flex items-center gap-2 text-[11px] font-sans">
                  <span className="text-rajvi-offWhite/50">Presets:</span>
                  <button
                    type="button"
                    onClick={() => setSelectedClarities(['FL', 'IF', 'VVS1', 'VVS2'])}
                    className="px-2 py-0.5 bg-[#1F1E1A] hover:bg-rajvi-gold hover:text-black text-rajvi-gold border border-rajvi-borderDark rounded-sm transition-colors font-medium"
                  >
                    FL – VVS2
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedClarities(['VVS1', 'VVS2', 'VS1', 'VS2'])}
                    className="px-2 py-0.5 bg-[#1F1E1A] hover:bg-rajvi-gold hover:text-black text-rajvi-gold border border-rajvi-borderDark rounded-sm transition-colors font-medium"
                  >
                    VVS – VS
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedClarities([])}
                    className="px-2 py-0.5 bg-[#1F1E1A] hover:bg-red-500 hover:text-white text-rajvi-offWhite/60 border border-rajvi-borderDark rounded-sm transition-colors font-medium"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddClarityModal(true)}
                    className="text-rajvi-gold hover:text-rajvi-goldLight ml-1.5 inline-flex items-center gap-1 font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New</span>
                  </button>
                </div>
              </div>

              {/* Clarity Chips */}
              <div className="flex flex-wrap gap-2 p-2.5 bg-[#141311] border border-rajvi-borderDark/60 rounded-sm">
                {claritiesList.map((c) => {
                  const isChecked = selectedClarities.includes(c.name);
                  return (
                    <button
                      key={c.id || c.name}
                      type="button"
                      onClick={() => handleToggleClarity(c.name)}
                      className={`px-3 py-1.5 text-xs font-sans rounded-sm transition-all border font-medium ${
                        isChecked
                          ? 'bg-rajvi-gold text-black border-rajvi-gold font-semibold shadow-sm'
                          : 'bg-[#1F1E1A] text-rajvi-offWhite/80 border-rajvi-borderDark hover:border-rajvi-gold/50'
                      }`}
                      title={c.label}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                Short Description (Cards & Previews)
              </label>
              <textarea
                rows={2}
                placeholder="A concise summary highlighting the cut's distinctive geometry and optical dispersion..."
                value={formData.short_description}
                onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                Detailed Cut Narrative & Craftsmanship Story
              </label>
              <textarea
                rows={5}
                placeholder="Full editorial description explaining facet orientation, light return, and setting suitability..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors leading-relaxed"
              />
            </div>
          </div>

          {/* Section: Image Gallery Management */}
          <div className="bg-[#181714] border border-rajvi-borderDark/80 p-6 sm:p-7 rounded-sm space-y-5">
            <h3 className="font-serif text-lg sm:text-xl text-rajvi-offWhite font-normal border-b border-rajvi-borderDark/60 pb-3">
              Diamond Photography & Gallery
            </h3>

            {/* Existing Images Grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {images.map((img, idx) => (
                  <div
                    key={img.id || idx}
                    className={`relative rounded-sm overflow-hidden border p-1 group bg-[#1F1E1A] transition-all ${
                      img.is_primary ? 'border-rajvi-gold shadow-sm' : 'border-rajvi-borderDark'
                    }`}
                  >
                    <div className="relative aspect-square w-full">
                      <Image
                        src={img.image_url}
                        alt={img.alt_text || 'Diamond View'}
                        fill
                        className="object-cover rounded-sm"
                      />

                      {/* Reorder Buttons Overlay */}
                      <div className="absolute top-1 left-1 right-1 flex items-center justify-between opacity-90 group-hover:opacity-100 transition-opacity">
                        <div className="flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-sm p-0.5 border border-white/10">
                          <button
                            type="button"
                            onClick={() => handleMoveImage(idx, 'left')}
                            disabled={idx === 0}
                            title="Move Earlier in Gallery"
                            className="p-1 text-white hover:text-rajvi-gold disabled:opacity-30 disabled:hover:text-white transition-colors"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-[10px] font-mono font-semibold px-1 text-rajvi-goldLight">
                            #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleMoveImage(idx, 'right')}
                            disabled={idx === images.length - 1}
                            title="Move Later in Gallery"
                            className="p-1 text-white hover:text-rajvi-gold disabled:opacity-30 disabled:hover:text-white transition-colors"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Replace Image Button */}
                        <label
                          className="cursor-pointer p-1 bg-black/70 hover:bg-rajvi-gold hover:text-rajvi-black text-white/90 rounded-sm border border-white/10 transition-colors"
                          title="Replace Photo"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleReplaceImage(idx, e)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-[11px] font-sans">
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(idx)}
                        className={`flex items-center gap-1 font-semibold ${
                          img.is_primary ? 'text-rajvi-gold' : 'text-rajvi-offWhite/60 hover:text-white'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${img.is_primary ? 'fill-current' : ''}`} />
                        <span>{img.is_primary ? 'Primary' : 'Set Primary'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteImage(idx)}
                        className="text-red-400 hover:text-red-300"
                        title="Delete Image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* View Perspective Selector */}
                    <div className="mt-1.5 pt-1.5 border-t border-rajvi-borderDark/60">
                      <select
                        value={img.view_tag || (idx === 0 ? 'front' : idx === 1 ? 'side' : idx === 2 ? 'close_up' : 'general')}
                        onChange={(e) => handleSetImageViewTag(idx, e.target.value)}
                        className="w-full text-[11px] font-sans py-1 px-1.5 bg-[#151411] border border-rajvi-borderDark rounded-sm text-rajvi-offWhite focus:outline-none focus:border-rajvi-gold"
                      >
                        <option value="front">Front Face</option>
                        <option value="side">Side Profile</option>
                        <option value="close_up">Close-Up Facets</option>
                        <option value="table">Table & Crown</option>
                        <option value="hand">Hand Scale</option>
                        <option value="general">General View</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Image Inputs */}
            <div className="pt-4 border-t border-rajvi-borderDark/40 grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
              <div className="sm:col-span-6">
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://... or Cloudinary link"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Alt Text
                </label>
                <input
                  type="text"
                  placeholder="Image description"
                  value={newImageAlt}
                  onChange={(e) => setNewImageAlt(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="w-full py-2.5 bg-[#1F1E1A] hover:bg-rajvi-gold hover:text-black border border-rajvi-borderDark hover:border-rajvi-gold text-rajvi-gold text-[13px] font-sans uppercase tracking-wider font-semibold rounded-sm transition-colors"
                >
                  Add URL
                </button>
              </div>
            </div>

            {/* Direct Multi-File Upload to Cloudinary / Server */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3.5">
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark hover:border-rajvi-gold rounded-sm text-[13px] font-sans text-rajvi-offWhite font-semibold transition-colors shadow-sm">
                <Upload className="w-4 h-4 text-rajvi-gold" />
                <span>
                  {uploadingImage
                    ? uploadProgress || 'Uploading Photos...'
                    : 'Upload Photos (Single or Batch)'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingImage}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <span className="text-[12px] font-sans text-rajvi-offWhite/60">
                Accepts JPG, PNG, WebP • Multi-select enabled • Automatic view perspective tagging
              </span>
            </div>
          </div>

          {/* Section: Lapidary Specifications */}
          <div className="bg-[#181714] border border-rajvi-borderDark/80 p-6 sm:p-7 rounded-sm space-y-5">
            <h3 className="font-serif text-lg sm:text-xl text-rajvi-offWhite font-normal border-b border-rajvi-borderDark/60 pb-3">
              Lapidary Specifications (JSONB)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Cut Grade
                </label>
                <input
                  type="text"
                  value={specs.cut_grade}
                  onChange={(e) => setSpecs({ ...specs, cut_grade: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Symmetry
                </label>
                <input
                  type="text"
                  value={specs.symmetry}
                  onChange={(e) => setSpecs({ ...specs, symmetry: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Polish
                </label>
                <input
                  type="text"
                  value={specs.polish}
                  onChange={(e) => setSpecs({ ...specs, polish: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Fluorescence
                </label>
                <input
                  type="text"
                  value={specs.fluorescence}
                  onChange={(e) => setSpecs({ ...specs, fluorescence: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Table / Crown Style
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dome Rose Cut"
                  value={specs.table_percentage}
                  onChange={(e) => setSpecs({ ...specs, table_percentage: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Depth Percentage
                </label>
                <input
                  type="text"
                  placeholder="e.g. 35% - 42%"
                  value={specs.depth_percentage}
                  onChange={(e) => setSpecs({ ...specs, depth_percentage: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Facet Count
                </label>
                <input
                  type="number"
                  placeholder="e.g. 24"
                  value={specs.facet_count}
                  onChange={(e) => setSpecs({ ...specs, facet_count: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Culet
                </label>
                <input
                  type="text"
                  placeholder="e.g. Flat Base"
                  value={specs.culet}
                  onChange={(e) => setSpecs({ ...specs, culet: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                  Girdle
                </label>
                <input
                  type="text"
                  placeholder="e.g. Faceted, Medium"
                  value={specs.girdle}
                  onChange={(e) => setSpecs({ ...specs, girdle: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Sizes, Status, SEO */}
        <div className="space-y-8">
          {/* Section: Status & Display */}
          <div className="bg-[#181714] border border-rajvi-borderDark/80 p-6 sm:p-7 rounded-sm space-y-5">
            <h3 className="font-serif text-lg sm:text-xl text-rajvi-offWhite font-normal border-b border-rajvi-borderDark/60 pb-3">
              Visibility & Publishing
            </h3>

            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="rounded border-rajvi-borderDark text-rajvi-gold focus:ring-rajvi-gold h-4 w-4"
                />
                <span className="text-[13px] font-sans font-medium text-rajvi-offWhite">
                  Active in Catalogue
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_featured}
                  onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                  className="rounded border-rajvi-borderDark text-rajvi-gold focus:ring-rajvi-gold h-4 w-4"
                />
                <span className="text-[13px] font-sans font-medium text-rajvi-goldLight flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-rajvi-gold" />
                  <span>Featured Cut (Homepage)</span>
                </span>
              </label>
            </div>

            <div className="pt-2">
              <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                Display Order Sort
              </label>
              <input
                type="number"
                value={formData.display_order}
                onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite focus:outline-none focus:border-rajvi-gold transition-colors"
              />
            </div>
          </div>

          {/* Section: Calibrated Sizes */}
          <div className="bg-[#181714] border border-rajvi-borderDark/80 p-6 sm:p-7 rounded-sm space-y-5">
            <h3 className="font-serif text-lg sm:text-xl text-rajvi-offWhite font-normal border-b border-rajvi-borderDark/60 pb-3">
              Calibrated Millimeter Sizes
            </h3>

            {/* Existing sizes */}
            {sizes.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {sizes.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between p-2.5 rounded-sm bg-[#1F1E1A] border border-rajvi-borderDark/60 text-[13px] font-sans"
                  >
                    <span className="font-semibold text-rajvi-goldLight">
                      {formatSizeMm(s.size_mm)}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleSizeAvailable(s.id)}
                        className={`text-[11px] font-sans uppercase px-2.5 py-0.5 rounded-sm font-semibold transition-colors ${
                          s.is_available
                            ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40'
                            : 'bg-red-950/40 text-red-400 border border-red-800/40'
                        }`}
                      >
                        {s.is_available ? 'Available' : 'Disabled'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteSize(s.id)}
                        className="text-red-400 hover:text-red-300 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13px] font-sans text-rajvi-offWhite/60">
                No sizes configured yet. Add calibrated millimeter sizes below.
              </p>
            )}

            {/* Add Size Input */}
            <div className="pt-2 flex items-center gap-2">
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 4.5"
                value={newSizeMm}
                onChange={(e) => setNewSizeMm(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
              />
              <button
                type="button"
                onClick={handleAddSize}
                className="px-4 py-2.5 bg-rajvi-gold hover:bg-rajvi-goldLight text-rajvi-black font-semibold text-[13px] font-sans rounded-sm shrink-0 uppercase tracking-wider transition-colors shadow-sm"
              >
                Add mm
              </button>
            </div>
          </div>

          {/* Section: SEO Metadata */}
          <div className="bg-[#181714] border border-rajvi-borderDark/80 p-6 sm:p-7 rounded-sm space-y-5">
            <h3 className="font-serif text-lg sm:text-xl text-rajvi-offWhite font-normal border-b border-rajvi-borderDark/60 pb-3">
              Search Engine Optimization (SEO)
            </h3>

            <div>
              <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                Meta Title
              </label>
              <input
                type="text"
                placeholder="e.g. Rose Octagone Fancy Cut | Rajvi Diamonds"
                value={formData.seo_title}
                onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
              />
            </div>

            <div>
              <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                Meta Description
              </label>
              <textarea
                rows={3}
                placeholder="Concise Google search description..."
                value={formData.seo_description}
                onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors leading-relaxed"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Add Custom Color Modal */}
      {showAddColorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#181714] border border-rajvi-borderDark rounded-sm p-6 sm:p-7 max-w-md w-full space-y-4 shadow-luxuryDark">
            <div className="flex items-center justify-between border-b border-rajvi-borderDark/60 pb-3">
              <h4 className="font-serif text-lg sm:text-xl text-rajvi-offWhite font-normal">
                Add Diamond Color Grade
              </h4>
              <button
                type="button"
                onClick={() => setShowAddColorModal(false)}
                className="text-rajvi-offWhite/60 hover:text-white transition-colors p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                Color Name / Grade
              </label>
              <input
                type="text"
                placeholder="e.g. Fancy Vivid Pink, D, O-P"
                value={newColorName}
                onChange={(e) => setNewColorName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
              />
            </div>

            <div>
              <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                Category
              </label>
              <select
                value={newColorCategory}
                onChange={(e) => setNewColorCategory(e.target.value as 'standard' | 'fancy')}
                className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite focus:outline-none focus:border-rajvi-gold transition-colors"
              >
                <option value="standard">Standard Alphabetical (D – Z)</option>
                <option value="fancy">Fancy Color (Yellow, Pink, etc.)</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-rajvi-borderDark/60">
              <button
                type="button"
                onClick={() => setShowAddColorModal(false)}
                className="px-4 py-2 text-[13px] font-sans text-rajvi-offWhite/60 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingColor || !newColorName.trim()}
                onClick={handleSaveNewColor}
                className="px-5 py-2.5 bg-rajvi-gold hover:bg-rajvi-goldLight text-rajvi-black font-semibold text-[13px] font-sans uppercase tracking-wider rounded-sm transition-colors shadow-sm disabled:opacity-50"
              >
                {savingColor ? 'Saving...' : 'Add & Select'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Clarity Modal */}
      {showAddClarityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#181714] border border-rajvi-borderDark rounded-sm p-6 sm:p-7 max-w-md w-full space-y-4 shadow-luxuryDark">
            <div className="flex items-center justify-between border-b border-rajvi-borderDark/60 pb-3">
              <h4 className="font-serif text-lg sm:text-xl text-rajvi-offWhite font-normal">
                Add Purity / Clarity Grade
              </h4>
              <button
                type="button"
                onClick={() => setShowAddClarityModal(false)}
                className="text-rajvi-offWhite/60 hover:text-white transition-colors p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                Clarity Code
              </label>
              <input
                type="text"
                placeholder="e.g. VVS1, VS2, SI1"
                value={newClarityName}
                onChange={(e) => setNewClarityName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
              />
            </div>

            <div>
              <label className="block text-[12px] font-sans uppercase tracking-wider text-rajvi-offWhite/80 font-medium mb-1.5">
                Full Label Description
              </label>
              <input
                type="text"
                placeholder="e.g. Very Very Slightly Included 1"
                value={newClarityLabel}
                onChange={(e) => setNewClarityLabel(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#1F1E1A] border border-rajvi-borderDark rounded-sm text-[13px] font-sans text-rajvi-offWhite placeholder:text-rajvi-offWhite/40 focus:outline-none focus:border-rajvi-gold transition-colors"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-rajvi-borderDark/60">
              <button
                type="button"
                onClick={() => setShowAddClarityModal(false)}
                className="px-4 py-2 text-[13px] font-sans text-rajvi-offWhite/60 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingClarity || !newClarityName.trim()}
                onClick={handleSaveNewClarity}
                className="px-5 py-2.5 bg-rajvi-gold hover:bg-rajvi-goldLight text-rajvi-black font-semibold text-[13px] font-sans uppercase tracking-wider rounded-sm transition-colors shadow-sm disabled:opacity-50"
              >
                {savingClarity ? 'Saving...' : 'Add & Select'}
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
