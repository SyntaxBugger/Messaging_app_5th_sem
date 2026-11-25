import React from 'react';
import { Flag } from 'lucide-react';

export const ReportModal = ({ isOpen, onCancel, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay active"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="modal-dialog">
        <div className="modal-header">
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              color: '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Flag size={20} />
          </div>
          <h3 className="modal-title" id="report-modal-title">
            Report &amp; Skip User
          </h3>
        </div>
        <p className="modal-body">
          Are you sure you want to report this profile? The match will be disconnected immediately and skipped from your rotation.
        </p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={onConfirm}
          >
            Confirm &amp; Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportModal;
