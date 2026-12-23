import React, { useState, useCallback, useMemo, memo } from 'react';
import { useAdminData } from '../context/AdminDataContext.jsx';
import { generateDoctorWhatsAppMsg } from '../data/doctorsData.js';

export default function AdminPanelModal() {
  const {
    isAdminOpen,
    closeAdmin,
    isAuthenticated,
    login,
    logout,
    changePasscode,
    offers,
    addOffer,
    updateOffer,
    deleteOffer,
    toggleOffer,
    resetOffers,
    doctors,
    updateDoctor,
    resetDoctors,
    gallery,
    uploadGalleryPhotos,
    addGalleryPhoto,
    updateGalleryPhoto,
    deleteGalleryPhoto,
    resetGallery,
    resetAllData,
  } = useAdminData();

  const [activeTab, setActiveTab] = useState('offers'); // 'offers' | 'doctors' | 'gallery' | 'settings'

  // Auth form state
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [showPin, setShowPin] = useState(false);

  // Offers edit/create modal state
  const [editingOffer, setEditingOffer] = useState(null); // null or offer object
  const [isCreatingOffer, setIsCreatingOffer] = useState(false);
  const [offerForm, setOfferForm] = useState({
    title: '',
    badge: 'SPECIAL DEAL',
    description: '',
    validTill: 'Valid this month',
    whatsappMessage: '',
    active: true,
  });

  // Doctor editing state
  const [selectedDoctorId, setSelectedDoctorId] = useState('dr-soumen');
  const [doctorSavedToast, setDoctorSavedToast] = useState('');

  // Security tab state
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinChangeMsg, setPinChangeMsg] = useState({ type: '', text: '' });

  // Handle Login
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (isLoggingIn) return;
    if (!pinInput.trim()) {
      setPinError('Please enter your admin passcode.');
      return;
    }
    // login() is async (API call): await it so a wrong passcode actually shows the error
    setIsLoggingIn(true);
    const success = await login(pinInput);
    setIsLoggingIn(false);
    if (success) {
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Incorrect passcode. Please try again.');
    }
  };

  // Start Adding an Offer
  const handleStartAddOffer = () => {
    setOfferForm({
      title: '',
      badge: 'SPECIAL DEAL',
      description: '',
      validTill: 'Valid this month',
      whatsappMessage: '',
      active: true,
    });
    setIsCreatingOffer(true);
    setEditingOffer(null);
  };

  // Start Editing an Offer
  const handleStartEditOffer = (offer) => {
    setOfferForm({
      title: offer.title || '',
      badge: offer.badge || 'SPECIAL DEAL',
      description: offer.description || '',
      validTill: offer.validTill || '',
      whatsappMessage: offer.whatsappMessage || '',
      active: offer.active ?? true,
    });
    setEditingOffer(offer);
    setIsCreatingOffer(false);
  };

  // Save Offer (Add or Update)
  const handleSaveOffer = (e) => {
    e.preventDefault();
    if (!offerForm.title.trim() || !offerForm.description.trim()) {
      alert('Please provide at least an offer title and description.');
      return;
    }

    const finalMsg = offerForm.whatsappMessage.trim() ||
      `Hello Dey Optical! 👋\n\nI'm interested in the *${offerForm.title}* offer.\n\nPlease share details and availability.\n\nThank you!`;

    if (isCreatingOffer) {
      addOffer({
        title: offerForm.title.trim(),
        badge: offerForm.badge.trim() || 'OFFER',
        description: offerForm.description.trim(),
        validTill: offerForm.validTill.trim() || 'Limited Time',
        whatsappMessage: finalMsg,
        active: offerForm.active,
      });
    } else if (editingOffer) {
      updateOffer(editingOffer.id, {
        title: offerForm.title.trim(),
        badge: offerForm.badge.trim() || 'OFFER',
        description: offerForm.description.trim(),
        validTill: offerForm.validTill.trim() || 'Limited Time',
        whatsappMessage: finalMsg,
        active: offerForm.active,
      });
    }

    setIsCreatingOffer(false);
    setEditingOffer(null);
  };

  // Active Doctor to edit
  const currentDoctor = useMemo(() => {
    return doctors.find((d) => d.id === selectedDoctorId) || doctors[0];
  }, [doctors, selectedDoctorId]);

  // Handle Doctor Field Update
  const handleDoctorChange = (field, value) => {
    if (!currentDoctor) return;
    const updated = { [field]: value };

    // Auto-update availabilityLabel when status changes
    if (field === 'availabilityStatus') {
      if (value === 'available') updated.availabilityLabel = 'Booking Open';
      if (value === 'limited') updated.availabilityLabel = 'Fast Filling (Few Slots)';
      if (value === 'full') updated.availabilityLabel = 'Chamber Full';
      if (value === 'leave') updated.availabilityLabel = 'Doctor on Leave';
    }

    updateDoctor(currentDoctor.id, updated);
  };

  // Auto-generate Doctor WhatsApp message based on current schedule
  const handleAutoGenerateDoctorWa = () => {
    if (!currentDoctor) return;
    const freshMsg = decodeURIComponent(generateDoctorWhatsAppMsg(currentDoctor));
    updateDoctor(currentDoctor.id, { whatsappMsg: encodeURIComponent(freshMsg) });
    setDoctorSavedToast('WhatsApp message synced with current schedule!');
    setTimeout(() => setDoctorSavedToast(''), 3000);
  };

  // Change Admin PIN
  const handleChangePinSubmit = (e) => {
    e.preventDefault();
    if (!newPin || newPin.length < 4) {
      setPinChangeMsg({ type: 'error', text: 'Passcode must be at least 4 characters.' });
      return;
    }
    if (newPin !== confirmPin) {
      setPinChangeMsg({ type: 'error', text: 'New passcode and confirm passcode do not match.' });
      return;
    }
    const ok = changePasscode(newPin);
    if (ok) {
      setPinChangeMsg({ type: 'success', text: 'Admin passcode successfully changed!' });
      setNewPin('');
      setConfirmPin('');
      setTimeout(() => setPinChangeMsg({ type: '', text: '' }), 4000);
    }
  };

  // ── Gallery Management State ──
  const [galleryFilter, setGalleryFilter] = useState('All'); // 'All' | 'Store' | 'Eyewear'
  const [gallerySearch, setGallerySearch] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedUploadFiles, setSelectedUploadFiles] = useState([]);
  const [defaultUploadTag, setDefaultUploadTag] = useState('Store');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMsg, setUploadMsg] = useState({ type: '', text: '' });
  const [galleryToast, setGalleryToast] = useState('');

  // Compress image helper using HTML5 canvas for fast, high-res web uploads
  const compressImage = (file, maxWidth = 1600, maxHeight = 1200, quality = 0.85) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxWidth || height > maxHeight) {
            if (width / height > maxWidth / maxHeight) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            } else {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => resolve(e.target.result);
        img.src = e.target.result;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  };

  // Handle file selection for upload with live preview
  const handleFilesSelected = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    const newItems = [];

    files.forEach((file) => {
      const isFormatOk =
        validTypes.includes(file.type.toLowerCase()) ||
        /\.(jpe?g|png|webp)$/i.test(file.name);

      if (!isFormatOk) {
        setUploadMsg({
          type: 'error',
          text: `"${file.name}" is not a supported format. Please select JPG, PNG, or WEBP images.`,
        });
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      const cleanTitle = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

      newItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl,
        title: cleanTitle || 'Dey Optical Photo',
        cat: defaultUploadTag,
        size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      });
    });

    if (newItems.length > 0) {
      setSelectedUploadFiles((prev) => [...prev, ...newItems]);
      setUploadMsg({ type: '', text: '' });
    }
    e.target.value = '';
  };

  // Remove single file from upload preview
  const handleRemoveUploadPreview = (id) => {
    setSelectedUploadFiles((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  // Batch update tag for all preview files
  const handleSetAllUploadTag = (tag) => {
    setDefaultUploadTag(tag);
    setSelectedUploadFiles((prev) =>
      prev.map((item) => ({ ...item, cat: tag }))
    );
  };

  // Execute upload of all selected photos
  const handleConfirmUpload = async () => {
    if (selectedUploadFiles.length === 0) return;
    setIsUploading(true);
    setUploadProgress(10);
    setUploadMsg({ type: '', text: '' });

    try {
      const preparedPhotos = [];
      const total = selectedUploadFiles.length;

      for (let i = 0; i < total; i++) {
        const item = selectedUploadFiles[i];
        const dataUrl = await compressImage(item.file);
        preparedPhotos.push({
          title: item.title,
          cat: item.cat === 'Eyewear' ? 'Eyewear' : 'Store',
          sub: '',
          img: dataUrl || item.previewUrl,
          order: (gallery || []).length + i + 1,
        });
        setUploadProgress(Math.round(((i + 1) / total) * 80) + 10);
      }

      const res = await uploadGalleryPhotos(preparedPhotos);
      setUploadProgress(100);

      if (res.success) {
        setUploadMsg({
          type: 'success',
          text: `Successfully uploaded ${res.count || preparedPhotos.length} photo(s) to Gallery!`,
        });
        selectedUploadFiles.forEach((f) => URL.revokeObjectURL(f.previewUrl));
        setSelectedUploadFiles([]);
        setTimeout(() => {
          setIsUploadModalOpen(false);
          setUploadMsg({ type: '', text: '' });
          setUploadProgress(0);
        }, 1200);
      } else {
        setUploadMsg({ type: 'error', text: res.message || 'Upload failed. Please try again.' });
      }
    } catch (err) {
      setUploadMsg({ type: 'error', text: err.message || 'Error uploading photos.' });
    } finally {
      setIsUploading(false);
    }
  };

  // Change a photo's assigned tag (Store <-> Eyewear)
  const handleChangePhotoTag = async (photoId, newTag) => {
    const res = await updateGalleryPhoto(photoId, { cat: newTag });
    if (res?.success) {
      setGalleryToast(`Tag updated to "${newTag}"`);
      setTimeout(() => setGalleryToast(''), 3000);
    }
  };

  // Delete a photo from the gallery
  const handleDeletePhoto = async (photo) => {
    const targetId = photo.id || photo.galleryId || photo._id;
    if (confirm(`Delete "${photo.title || 'this photo'}" from the gallery?`)) {
      const res = await deleteGalleryPhoto(targetId);
      if (res?.success) {
        setGalleryToast('Photo deleted from gallery.');
        setTimeout(() => setGalleryToast(''), 3000);
      }
    }
  };

  // Export JSON backup
  const handleExportBackup = () => {
    const backupData = {
      exportedAt: new Date().toISOString(),
      offers,
      doctors,
      gallery: gallery || [],
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dey_optical_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAdminOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-ink/75 backdrop-blur-md overflow-y-auto">
      {/* ── Lock Screen / Authentication Card ── */}
      {!isAuthenticated ? (
        <div className="relative w-full max-w-md bg-white rounded-[1.75rem] shadow-lift border border-ink/[0.07] p-6 sm:p-8 text-on-surface animate-fade-in my-auto">
          {/* Close button */}
          <button
            onClick={closeAdmin}
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors cursor-pointer text-gray-500 hover:text-gray-800"
            aria-label="Close Admin Modal"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>

          <div className="text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto mb-3 shadow-inner">
              <span className="material-symbols-outlined text-[32px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                shield_person
              </span>
            </div>
            <h2 className="text-2xl font-bold text-ink tracking-tight">Dey Optical Admin</h2>
            <p className="text-[13px] text-gray-500 mt-1">
              Owner portal to update Offers &amp; Doctor Chamber schedules
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Admin Passcode
              </label>
              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError('');
                  }}
                  placeholder="Enter passcode"
                  autoFocus
                  className="field pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  aria-label={showPin ? "Hide passcode" : "Show passcode"}
                  className="absolute right-1 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPin ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {pinError && <p className="text-xs text-red-600 font-semibold mt-1.5" role="alert">{pinError}</p>}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={isLoggingIn}
              aria-busy={isLoggingIn}
            >
              <span className={`material-symbols-outlined text-[18px] ${isLoggingIn ? 'animate-spin' : ''}`}>{isLoggingIn ? 'progress_activity' : 'lock_open'}</span>
              <span>{isLoggingIn ? 'Checking…' : 'Access Admin Dashboard'}</span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-gray-100 text-center">
            <p className="text-[11px] text-gray-400">
              Authorized personnel &amp; store management access only
            </p>
          </div>
        </div>
      ) : (
        /* ── Full Admin Dashboard ── */
        <div className="relative w-full max-w-5xl bg-white rounded-[1.75rem] shadow-lift border border-ink/[0.07] overflow-hidden flex flex-col max-h-[92vh] my-auto">
          {/* Header */}
          <div className="on-dark px-4 sm:px-6 py-4 bg-ink text-white flex items-center justify-between flex-wrap gap-3 border-b border-white/[0.08] flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-sm flex-shrink-0">
                <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  admin_panel_settings
                </span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h2 className="text-lg font-bold leading-tight">Dey Optical Admin Portal</h2>
                  <span className="inline-flex whitespace-nowrap items-center gap-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live Sync Active
                  </span>
                </div>
                <p className="text-[11px] text-gray-400">Instant website updates · Beliatore Chamber</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={closeAdmin}
                className="min-h-[44px] min-w-[44px] justify-center px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-gray-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Return to website preview"
              >
                <span className="material-symbols-outlined text-[16px]">visibility</span>
                <span className="hidden sm:inline">View Website</span>
              </button>
              <button
                onClick={logout}
                className="min-h-[44px] min-w-[44px] justify-center px-3 py-1.5 rounded-full bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                title="Log out from admin"
              >
                <span className="material-symbols-outlined text-[16px]">logout</span>
                <span className="hidden sm:inline">Log Out</span>
              </button>
              <button
                onClick={closeAdmin}
                className="w-11 h-11 rounded-full bg-white/[0.08] hover:bg-white/[0.14] flex items-center justify-center text-gray-300 hover:text-white transition-colors cursor-pointer ml-1"
                aria-label="Close"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center border-b border-gray-200 bg-mist px-3 sm:px-6 gap-1 sm:gap-2 overflow-x-auto scrollbar-none flex-shrink-0">
            <button
              onClick={() => setActiveTab('offers')}
              className={`py-3.5 px-4 font-bold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'offers'
                  ? 'border-primary text-primary bg-white shadow-soft rounded-t-xl'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">redeem</span>
              <span>1. Special Offers ({offers.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('doctors')}
              className={`py-3.5 px-4 font-bold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'doctors'
                  ? 'border-primary text-primary bg-white shadow-soft rounded-t-xl'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">stethoscope</span>
              <span>2. Eye Specialist Timing &amp; Availability</span>
            </button>
            <button
              onClick={() => setActiveTab('gallery')}
              className={`py-3.5 px-4 font-bold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'gallery'
                  ? 'border-primary text-primary bg-white shadow-soft rounded-t-xl'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">photo_library</span>
              <span>3. Gallery Photos ({(gallery || []).length})</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-3.5 px-4 font-bold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'settings'
                  ? 'border-primary text-primary bg-white shadow-soft rounded-t-xl'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">settings</span>
              <span>4. Passcode &amp; Backups</span>
            </button>
          </div>

          {/* Tab Content Area (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50/50">
            {/* ════════════ TAB 1: OFFERS MANAGER ════════════ */}
            {activeTab === 'offers' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-3 bg-white p-4 rounded-2xl border border-gray-200 shadow-soft">
                  <div>
                    <h3 className="font-bold text-ink text-base">Promotional Offers &amp; Discounts</h3>
                    <p className="text-xs text-gray-500">
                      These offers appear in the floating Offers button on the website.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleStartAddOffer}
                      className="px-4 py-2.5 rounded-xl bg-primary text-white font-bold text-xs flex items-center gap-1.5 shadow-sm hover:bg-primary/90 transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">add_circle</span>
                      <span>Add New Offer</span>
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Reset offers to initial defaults?')) resetOffers();
                      }}
                      className="px-3 py-2 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-100 font-semibold text-xs transition-colors cursor-pointer"
                      title="Reset offers to initial list"
                    >
                      Reset Defaults
                    </button>
                  </div>
                </div>

                {/* Offer Cards List */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {offers.map((offer, idx) => (
                    <div
                      key={offer.id || offer.offerId || offer._id || idx}
                      className={`relative rounded-2xl border p-4 sm:p-5 transition-all bg-white shadow-soft ${
                        offer.active ? 'border-gray-200' : 'border-dashed border-gray-300 opacity-60 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="bg-[#CC0000] text-[#FFFF00] border border-[#FFFF00]/30 text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full">
                            {offer.badge}
                          </span>
                          <span className="text-[11px] text-gray-500 font-medium">{offer.validTill}</span>
                        </div>
                        {/* Active toggle */}
                        <button
                          type="button"
                          onClick={() => toggleOffer(offer.id)}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full border transition-all cursor-pointer flex items-center gap-1 ${
                            offer.active
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                              : 'bg-gray-100 text-gray-500 border-gray-300 hover:bg-gray-200'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${offer.active ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                          {offer.active ? 'Live' : 'Hidden'}
                        </button>
                      </div>

                      <h4 className="font-bold text-ink text-sm sm:text-base leading-snug mb-1">
                        {offer.title}
                      </h4>
                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-2 mb-4">
                        {offer.description}
                      </p>

                      <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                        <span className="text-[11px] text-gray-400 truncate max-w-[180px]">
                          WhatsApp pre-fill configured
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleStartEditOffer(offer)}
                            className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[14px]">edit</span>
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete offer "${offer.title}"?`)) deleteOffer(offer.id);
                            }}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Delete Offer"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {offers.length === 0 && (
                  <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
                    <p className="text-sm text-gray-500 font-medium">No offers currently created.</p>
                    <button
                      onClick={handleStartAddOffer}
                      className="mt-3 px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl shadow-soft"
                    >
                      Create First Offer
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ════════════ TAB 2: EYE SPECIALIST SCHEDULE & AVAILABILITY ════════════ */}
            {activeTab === 'doctors' && (
              <div className="space-y-6">
                {/* Doctor Selection Pill Selector */}
                <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-soft flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <h3 className="font-bold text-ink text-base">Eye Specialist Chamber &amp; Availability</h3>
                    <p className="text-xs text-gray-500">
                      Update visiting days, next specific dates, timings, availability badges, and WhatsApp notices.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {doctors.map((doc) => (
                      <button
                        key={doc.id}
                        onClick={() => setSelectedDoctorId(doc.id)}
                        className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                          selectedDoctorId === doc.id
                            ? 'bg-primary text-white shadow-sm'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span>{doc.name.split(' ')[1]} ({doc.scheduleDay.replace('Every ', '')})</span>
                      </button>
                    ))}
                    <button
                      onClick={() => {
                        if (confirm('Reset doctors schedule to initial defaults?')) resetDoctors();
                      }}
                      className="px-3 py-2 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-100 font-semibold text-xs transition-colors cursor-pointer"
                      title="Reset doctor schedules to defaults"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {/* Toast Notification */}
                {doctorSavedToast && (
                  <div className="bg-emerald-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm animate-fade-in">
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    <span>{doctorSavedToast}</span>
                  </div>
                )}

                {/* Edit Form for selected Doctor */}
                {currentDoctor && (
                  <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-7 shadow-soft space-y-6">
                    {/* Doctor Header Banner */}
                    <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
                      <img
                        src={currentDoctor.photo}
                        alt={currentDoctor.name}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover object-top border-2 border-primary/20 shadow-md flex-shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-xl font-bold text-ink leading-tight">
                            {currentDoctor.name}
                          </h4>
                          <span className="bg-primary/10 text-primary font-bold text-[11px] px-2.5 py-0.5 rounded-full">
                            {currentDoctor.degree}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 font-medium mt-0.5">{currentDoctor.title}</p>
                        <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                          <span className="material-symbols-outlined text-[14px]">local_hospital</span>
                          {currentDoctor.hospital}
                        </p>
                      </div>
                    </div>

                    {/* Schedule & Availability Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {/* Availability Status */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Availability Status
                        </label>
                        <select
                          value={currentDoctor.availabilityStatus || 'available'}
                          onChange={(e) => handleDoctorChange('availabilityStatus', e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 font-medium text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 bg-white cursor-pointer"
                        >
                          <option value="available">🟢 Available (Booking Open)</option>
                          <option value="limited">🟡 Few Slots Remaining (Fast Filling)</option>
                          <option value="full">🔴 Chamber Full / Housefull</option>
                          <option value="leave">⚪ Doctor on Leave / Next Date Below</option>
                        </select>
                        <p className="text-[11px] text-gray-400 mt-1">
                          Displays on the doctor's card badge and informs patients.
                        </p>
                      </div>

                      {/* Status Custom Label */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Chamber Status Badge Text
                        </label>
                        <input
                          type="text"
                          value={currentDoctor.availabilityLabel || 'Booking Open'}
                          onChange={(e) => handleDoctorChange('availabilityLabel', e.target.value)}
                          placeholder="e.g. Booking Open, Few Slots Left, Next: 23 Nov"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 font-medium text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                        />
                      </div>

                      {/* Recurring Schedule Day */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Visiting Day (General Schedule)
                        </label>
                        <input
                          type="text"
                          value={currentDoctor.scheduleDay || ''}
                          onChange={(e) => handleDoctorChange('scheduleDay', e.target.value)}
                          placeholder="e.g. Every Sunday, Every Thursday"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 font-medium text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                        />
                      </div>

                      {/* Next Specific Chamber Date */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Next Upcoming Date
                        </label>
                        <input
                          type="text"
                          value={currentDoctor.nextDate || ''}
                          onChange={(e) => handleDoctorChange('nextDate', e.target.value)}
                          placeholder="e.g. Sunday, 23 Nov 2026"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 font-medium text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">
                          Specify the exact next date (e.g. "Sunday, 23 Nov 2026")
                        </p>
                      </div>

                      {/* Visiting Timing Slot */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Visiting Timing Hours
                        </label>
                        <input
                          type="text"
                          value={currentDoctor.scheduleTime || ''}
                          onChange={(e) => handleDoctorChange('scheduleTime', e.target.value)}
                          placeholder="e.g. 11:30 AM – 1:00 PM"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 font-medium text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                        />
                      </div>

                      {/* Corner Badge on Photo */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Photo Corner Badge
                        </label>
                        <input
                          type="text"
                          value={currentDoctor.scheduleBadge || ''}
                          onChange={(e) => handleDoctorChange('scheduleBadge', e.target.value)}
                          placeholder="e.g. Every Sunday or Next: 23 Nov"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 font-medium text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                        />
                      </div>
                    </div>

                    {/* Special Chamber Notice / Announcement */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Chamber Notice / Announcement (Optional)
                      </label>
                      <input
                        type="text"
                        value={currentDoctor.notice || ''}
                        onChange={(e) => handleDoctorChange('notice', e.target.value)}
                        placeholder="e.g. Free glaucoma screening for the first 10 patients this week!"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 font-medium text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                      />
                    </div>

                    {/* WhatsApp Action Preview & Sync Button */}
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                      <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                        <span className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                          <span className="text-[#25D366] text-sm">●</span> WhatsApp Booking Message Pre-fill
                        </span>
                        <button
                          type="button"
                          onClick={handleAutoGenerateDoctorWa}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-soft transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">sync</span>
                          Auto-Generate from Schedule
                        </button>
                      </div>
                      <textarea
                        rows={5}
                        value={decodeURIComponent(currentDoctor.whatsappMsg || '')}
                        onChange={(e) => handleDoctorChange('whatsappMsg', encodeURIComponent(e.target.value))}
                        className="w-full p-3 rounded-lg border border-gray-300 font-mono text-xs focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 bg-white"
                      />
                      <p className="text-[11px] text-gray-400 mt-1">
                        This text is automatically loaded when a visitor clicks "Book Appointment with {currentDoctor.name.split(' ')[1]}".
                      </p>
                    </div>

                    <div className="flex items-center justify-end">
                      <div className="inline-flex items-center gap-1.5 text-xs text-emerald-600 font-bold bg-emerald-50 px-3 py-1.5 rounded-lg">
                        <span className="material-symbols-outlined text-[16px]">check</span>
                        Changes save immediately to live website
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ════════════ TAB 3: GALLERY MANAGEMENT ════════════ */}
            {activeTab === 'gallery' && (
              <div className="space-y-6">
                {/* Header card with stats & actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-soft">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-ink text-base">Gallery Photos Management</h3>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                        {(gallery || []).length} Photos
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Upload, categorize under <strong className="text-gray-700">Store</strong> or <strong className="text-gray-700">Eyewear</strong>, and manage photos displayed on the public Gallery page.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      onClick={() => {
                        setSelectedUploadFiles([]);
                        setUploadMsg({ type: '', text: '' });
                        setIsUploadModalOpen(true);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[18px]">add_photo_alternate</span>
                      <span>+ Upload Photos</span>
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Revert all gallery photos back to initial defaults?')) {
                          resetGallery();
                          setGalleryToast('Gallery restored to default photos.');
                          setTimeout(() => setGalleryToast(''), 3000);
                        }
                      }}
                      className="px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-600 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                      title="Reset gallery photos to default"
                    >
                      <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                      <span className="hidden md:inline">Reset Defaults</span>
                    </button>
                  </div>
                </div>

                {/* Toast feedback */}
                {galleryToast && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2 animate-fade-in shadow-soft">
                    <span className="material-symbols-outlined text-[18px] text-emerald-600">check_circle</span>
                    <span>{galleryToast}</span>
                  </div>
                )}

                {/* Filter and Search Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-2xl border border-gray-200 shadow-soft">
                  {/* Tag Pills Filter */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                    {['All', 'Store', 'Eyewear'].map((tag) => {
                      const count =
                        tag === 'All'
                          ? (gallery || []).length
                          : (gallery || []).filter((g) => g.cat === tag).length;
                      const isActive = galleryFilter === tag;
                      return (
                        <button
                          key={tag}
                          onClick={() => setGalleryFilter(tag)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                            isActive
                              ? 'bg-[#CC0000] text-white shadow-soft'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-ink'
                          }`}
                        >
                          <span>{tag}</span>
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                              isActive ? 'bg-white/25 text-[#FFFF00]' : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Search box */}
                  <div className="relative w-full sm:w-64">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">
                      search
                    </span>
                    <input
                      type="text"
                      value={gallerySearch}
                      onChange={(e) => setGallerySearch(e.target.value)}
                      placeholder="Search photos by title..."
                      className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 bg-gray-50/50"
                    />
                    {gallerySearch && (
                      <button
                        onClick={() => setGallerySearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">cancel</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Photos Grid in Admin Panel */}
                {(() => {
                  const filteredGallery = (gallery || []).filter((item) => {
                    const matchesTag = galleryFilter === 'All' || item.cat === galleryFilter;
                    const matchesSearch =
                      !gallerySearch ||
                      (item.title && item.title.toLowerCase().includes(gallerySearch.toLowerCase())) ||
                      (item.sub && item.sub.toLowerCase().includes(gallerySearch.toLowerCase()));
                    return matchesTag && matchesSearch;
                  });

                  if (filteredGallery.length === 0) {
                    return (
                      <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center">
                        <span className="material-symbols-outlined text-[48px] text-gray-300 mb-2">
                          image_not_supported
                        </span>
                        <h4 className="text-sm font-bold text-gray-700">No photos found</h4>
                        <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                          {gallerySearch
                            ? `No gallery photos match your search "${gallerySearch}".`
                            : `There are currently no photos categorized as "${galleryFilter}". Click "+ Upload Photos" to add some.`}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {filteredGallery.map((item, idx) => {
                        const itemId = item.id || item.galleryId || item._id;
                        return (
                          <div
                            key={itemId || idx}
                            className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-soft hover:shadow-md transition-all flex flex-col group"
                          >
                            {/* Photo Visual Preview */}
                            <div className="relative aspect-[4/3] bg-ink overflow-hidden">
                              <img
                                src={item.img}
                                alt={item.title}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                loading="lazy"
                              />

                              {/* Current Tag Badge overlay */}
                              <div className="absolute top-2.5 left-2.5">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-sm border ${
                                    item.cat === 'Eyewear'
                                      ? 'bg-amber-600 text-white border-amber-400/40'
                                      : 'bg-[#CC0000] text-white border-[#FFFF00]/40'
                                  }`}
                                >
                                  {item.cat}
                                </span>
                              </div>

                              {/* Delete button on hover overlay */}
                              <div className="absolute top-2.5 right-2.5">
                                <button
                                  onClick={() => handleDeletePhoto(item)}
                                  className="w-8 h-8 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer shadow-md"
                                  title="Delete photo"
                                >
                                  <span className="material-symbols-outlined text-[18px]">delete</span>
                                </button>
                              </div>
                            </div>

                            {/* Details & Tag Switcher */}
                            <div className="p-3.5 flex flex-col justify-between flex-1 gap-3">
                              <div>
                                <h4 className="text-xs font-bold text-ink leading-snug line-clamp-2" title={item.title}>
                                  {item.title}
                                </h4>
                                {item.sub && (
                                  <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{item.sub}</p>
                                )}
                              </div>

                              {/* Assigned Tag Selector */}
                              <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-gray-500 flex items-center gap-1">
                                  <span className="material-symbols-outlined text-[14px]">label</span>
                                  Tag:
                                </span>

                                <select
                                  value={item.cat}
                                  onChange={(e) => handleChangePhotoTag(itemId, e.target.value)}
                                  className={`text-xs font-bold rounded-lg px-2.5 py-1 border transition-all cursor-pointer focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 ${
                                    item.cat === 'Eyewear'
                                      ? 'bg-amber-50 text-amber-900 border-amber-300'
                                      : 'bg-red-50 text-red-900 border-red-300'
                                  }`}
                                  title="Change photo tag"
                                >
                                  <option value="Store">Store</option>
                                  <option value="Eyewear">Eyewear</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* ════════════ TAB 4: SECURITY & SETTINGS ════════════ */}
            {activeTab === 'settings' && (
              <div className="space-y-6 max-w-2xl mx-auto">
                {/* Change Passcode Card */}
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-soft">
                  <div className="flex items-center gap-2.5 mb-4">
                    <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-[18px]">key</span>
                    </span>
                    <div>
                      <h4 className="font-bold text-ink text-sm">Change Admin Passcode</h4>
                      <p className="text-xs text-gray-500">Update the passcode required to access this portal.</p>
                    </div>
                  </div>

                  <form onSubmit={handleChangePinSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">New Passcode</label>
                      <input
                        type="password"
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        placeholder="At least 4 characters"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Confirm New Passcode</label>
                      <input
                        type="password"
                        value={confirmPin}
                        onChange={(e) => setConfirmPin(e.target.value)}
                        placeholder="Re-type new passcode"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 font-medium"
                      />
                    </div>

                    {pinChangeMsg.text && (
                      <p className={`text-xs font-semibold ${pinChangeMsg.type === 'error' ? 'text-red-600' : 'text-emerald-600'}`}>
                        {pinChangeMsg.text}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white font-bold text-xs shadow-soft cursor-pointer"
                    >
                      Update Passcode
                    </button>
                  </form>
                </div>

                {/* Backup & Export Card */}
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-soft">
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[18px]">download</span>
                    </span>
                    <div>
                      <h4 className="font-bold text-ink text-sm">Backup Configuration</h4>
                      <p className="text-xs text-gray-500">Download current offers and doctor schedules as a JSON file.</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 mb-4">
                    Keep a local backup copy of your custom offers and specialist chamber timings anytime you make significant changes.
                  </p>
                  <button
                    onClick={handleExportBackup}
                    className="px-4 py-2.5 rounded-xl border border-gray-300 hover:bg-gray-100 text-gray-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">file_download</span>
                    Download Backup JSON
                  </button>
                </div>

                {/* Factory Reset */}
                <div className="bg-red-50/50 p-6 rounded-2xl border border-red-200 shadow-soft">
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[18px]">restart_alt</span>
                    </span>
                    <div>
                      <h4 className="font-bold text-red-900 text-sm">Reset All Website Data</h4>
                      <p className="text-xs text-red-600">Reverts all special offers and doctor schedules to their original factory defaults.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm('Are you sure you want to revert both Offers and Doctors to initial defaults?')) {
                        resetAllData();
                        alert('All data restored to factory defaults!');
                      }
                    }}
                    className="mt-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-soft transition-colors cursor-pointer"
                  >
                    Reset Everything to Factory Defaults
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Sub-modal for Creating or Editing an Offer ── */}
      {(isCreatingOffer || editingOffer) && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-[1.75rem] shadow-lift border border-ink/[0.07] p-6 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="font-bold text-ink text-base">
                {isCreatingOffer ? 'Add New Promotional Offer' : 'Edit Promotional Offer'}
              </h3>
              <button
                onClick={() => {
                  setIsCreatingOffer(false);
                  setEditingOffer(null);
                }}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveOffer} className="space-y-4 overflow-y-auto pr-1 flex-1">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Offer Title
                </label>
                <input
                  type="text"
                  value={offerForm.title}
                  onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
                  placeholder="e.g. 🔥 Flat 30% OFF on All Eyeglasses"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Badge Pill
                  </label>
                  <input
                    type="text"
                    value={offerForm.badge}
                    onChange={(e) => setOfferForm({ ...offerForm, badge: e.target.value })}
                    placeholder="e.g. LIMITED TIME, BOGO"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Validity Text
                  </label>
                  <input
                    type="text"
                    value={offerForm.validTill}
                    onChange={(e) => setOfferForm({ ...offerForm, validTill: e.target.value })}
                    placeholder="e.g. Valid till 30 Nov 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Offer Description
                </label>
                <textarea
                  rows={3}
                  value={offerForm.description}
                  onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })}
                  placeholder="Describe discounts, included brands, or conditions..."
                  required
                  className="w-full p-3 rounded-xl border border-gray-300 text-sm font-medium focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  WhatsApp Message Template (Optional)
                </label>
                <textarea
                  rows={3}
                  value={offerForm.whatsappMessage}
                  onChange={(e) => setOfferForm({ ...offerForm, whatsappMessage: e.target.value })}
                  placeholder="Leave empty to use automatic greeting template..."
                  className="w-full p-3 rounded-xl border border-gray-300 font-mono text-xs focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="offerActiveCheck"
                  checked={offerForm.active}
                  onChange={(e) => setOfferForm({ ...offerForm, active: e.target.checked })}
                  className="w-4 h-4 text-primary rounded border-gray-300 cursor-pointer"
                />
                <label htmlFor="offerActiveCheck" className="text-xs font-semibold text-gray-700 cursor-pointer">
                  Show this offer on the website immediately (Active)
                </label>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingOffer(false);
                    setEditingOffer(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-gray-600 font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary text-white font-bold text-xs shadow-soft hover:bg-primary/95 cursor-pointer"
                >
                  {isCreatingOffer ? 'Create Offer' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Sub-modal for Uploading Gallery Photos ── */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-[115] flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-2xl bg-white rounded-[1.75rem] shadow-lift border border-ink/[0.07] p-5 sm:p-6 overflow-hidden max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3.5 border-b border-gray-100 mb-4 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">add_photo_alternate</span>
                </div>
                <div>
                  <h3 className="font-bold text-ink text-base">Upload Gallery Photos</h3>
                  <p className="text-xs text-gray-500">Upload multiple photos and assign them to Store or Eyewear</p>
                </div>
              </div>
              <button
                onClick={() => {
                  if (!isUploading) {
                    selectedUploadFiles.forEach((f) => URL.revokeObjectURL(f.previewUrl));
                    setSelectedUploadFiles([]);
                    setIsUploadModalOpen(false);
                    setUploadMsg({ type: '', text: '' });
                  }
                }}
                disabled={isUploading}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="overflow-y-auto flex-1 pr-1 space-y-4">
              {/* Upload Dropzone */}
              <div className="border-2 border-dashed border-gray-300 hover:border-primary rounded-2xl p-6 text-center bg-gray-50/60 transition-colors">
                <input
                  type="file"
                  id="gallery-file-input"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/jpg"
                  onChange={handleFilesSelected}
                  disabled={isUploading}
                  className="hidden"
                />
                <label
                  htmlFor="gallery-file-input"
                  className="cursor-pointer flex flex-col items-center justify-center"
                >
                  <span className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-[26px]">cloud_upload</span>
                  </span>
                  <span className="text-sm font-bold text-gray-800">
                    Click to browse or select photos
                  </span>
                  <span className="text-xs text-gray-500 mt-1">
                    Supports <strong className="text-gray-700">JPG, JPEG, PNG, WEBP</strong> (select multiple files)
                  </span>
                </label>
              </div>

              {/* Status/Error/Success Message */}
              {uploadMsg.text && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    uploadMsg.type === 'error'
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {uploadMsg.type === 'error' ? 'error' : 'check_circle'}
                  </span>
                  <span>{uploadMsg.text}</span>
                </div>
              )}

              {/* Selected Files Preview List */}
              {selectedUploadFiles.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-gray-100">
                    <span className="text-xs font-bold text-gray-800">
                      Selected Photos ({selectedUploadFiles.length}):
                    </span>

                    {/* Batch Tag Selector */}
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-gray-500 font-medium">Apply tag to all:</span>
                      <button
                        type="button"
                        onClick={() => handleSetAllUploadTag('Store')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          defaultUploadTag === 'Store'
                            ? 'bg-[#CC0000] text-white border-[#DC143C]'
                            : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200'
                        }`}
                      >
                        Store
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSetAllUploadTag('Eyewear')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          defaultUploadTag === 'Eyewear'
                            ? 'bg-amber-600 text-white border-amber-700'
                            : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200'
                        }`}
                      >
                        Eyewear
                      </button>
                    </div>
                  </div>

                  {/* Preview Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                    {selectedUploadFiles.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-2.5 rounded-xl border border-gray-200 bg-white shadow-soft relative group"
                      >
                        <img
                          src={item.previewUrl}
                          alt="preview"
                          className="w-16 h-16 rounded-lg object-cover flex-shrink-0 bg-gray-100 border border-gray-100"
                        />
                        <div className="flex-1 min-w-0 pr-6">
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSelectedUploadFiles((prev) =>
                                prev.map((f) => (f.id === item.id ? { ...f, title: val } : f))
                              );
                            }}
                            className="w-full text-xs font-bold text-gray-800 border-b border-transparent hover:border-gray-300 focus:border-primary focus:outline-none py-0.5 truncate"
                            placeholder="Photo title"
                          />
                          <div className="flex items-center gap-2 mt-1.5">
                            <select
                              value={item.cat}
                              onChange={(e) => {
                                const val = e.target.value;
                                setSelectedUploadFiles((prev) =>
                                  prev.map((f) => (f.id === item.id ? { ...f, cat: val } : f))
                                );
                              }}
                              className={`text-[11px] font-bold rounded-md px-1.5 py-0.5 border cursor-pointer ${
                                item.cat === 'Eyewear'
                                  ? 'bg-amber-50 text-amber-900 border-amber-300'
                                  : 'bg-red-50 text-red-900 border-red-300'
                              }`}
                            >
                              <option value="Store">Store</option>
                              <option value="Eyewear">Eyewear</option>
                            </select>
                            <span className="text-[10px] text-gray-400 font-medium">{item.size}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveUploadPreview(item.id)}
                          disabled={isUploading}
                          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-gray-100 hover:bg-red-50 hover:text-red-600 flex items-center justify-center text-gray-400 transition-colors cursor-pointer"
                          title="Remove"
                        >
                          <span className="material-symbols-outlined text-[15px]">close</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload Progress Bar */}
              {isUploading && (
                <div className="space-y-1.5 p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex items-center justify-between text-xs font-bold text-primary">
                    <span>Uploading photos to database...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-300 rounded-full"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100 mt-4 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  selectedUploadFiles.forEach((f) => URL.revokeObjectURL(f.previewUrl));
                  setSelectedUploadFiles([]);
                  setIsUploadModalOpen(false);
                  setUploadMsg({ type: '', text: '' });
                }}
                disabled={isUploading}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmUpload}
                disabled={selectedUploadFiles.length === 0 || isUploading}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? (
                  <>
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px]">cloud_upload</span>
                    <span>Upload {selectedUploadFiles.length} Photo{selectedUploadFiles.length !== 1 ? 's' : ''}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

