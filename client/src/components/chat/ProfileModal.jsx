import React, { useState, useEffect } from 'react';
import { User, Check, X } from 'lucide-react';

const PALETTE = ['#7566F5', '#3B82F6', '#10B981', '#EC4899', '#F59E0B', '#8B5CF6'];

export const ProfileModal = ({ isOpen, user, onSave, onClose }) => {
  const [displayName, setDisplayName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#7566F5');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || user.username || '');
      setSelectedColor(user.avatarColor || '#7566F5');
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const previewInitials = displayName.trim()
    ? displayName
        .trim()
        .split(' ')
        .filter((p) => p.length > 0)
        .map((p) => p[0].toUpperCase())
        .slice(0, 2)
        .join('')
    : 'PS';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = displayName.trim();
    if (!cleanName) return;

    setIsSubmitting(true);
    await onSave({
      displayName: cleanName,
      avatarColor: selectedColor
    });
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div
      className="modal-overlay active"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="modal-dialog" style={{ maxWidth: '420px' }}>
        <div className="modal-header" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(117, 102, 245, 0.15)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <User size={20} />
            </div>
            <h3 className="modal-title" id="profile-modal-title">
              Edit Your Profile
            </h3>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: '4px', color: '#94A3B8' }}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Avatar Preview */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              margin: '1.2rem 0'
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: selectedColor,
                color: '#FFFFFF',
                fontSize: '1.25rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
                transition: 'background-color 0.2s ease'
              }}
            >
              {previewInitials}
            </div>
            <span style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '6px' }}>
              Avatar Preview
            </span>
          </div>

          {/* Display Name Input */}
          <div className="form-group" style={{ marginBottom: '1.2rem' }}>
            <label className="form-label" htmlFor="profile-display-name">
              Display Name
            </label>
            <input
              type="text"
              id="profile-display-name"
              className="form-input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Alex Rivers"
              maxLength={30}
              required
            />
          </div>

          {/* Color Palette Picker */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Avatar Color</label>
            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              {PALETTE.map((color) => {
                const isSelected = selectedColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      backgroundColor: color,
                      border: isSelected ? '3px solid #FFFFFF' : '2px solid transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      outline: 'none',
                      transition: 'transform 0.15s ease'
                    }}
                    onClick={() => setSelectedColor(color)}
                    title={color}
                  >
                    {isSelected && <Check size={16} color="#FFFFFF" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={isSubmitting || !displayName.trim()}
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileModal;
