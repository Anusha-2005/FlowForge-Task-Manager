import React from 'react';
import { useToast } from '../../context/ToastContext';

export default function TourTooltip({ step, onStepChange, onClose }) {
  const { showToast } = useToast();

  if (step === null) return null;

  const handleSkip = () => {
    localStorage.setItem('tour_completed', 'true');
    onClose();
    showToast('Tour skipped', 'info');
  };

  const handleFinish = () => {
    localStorage.setItem('tour_completed', 'true');
    onClose();
    showToast('Tour finished! Enjoy FlowForge.', 'success');
  };

  return (
    <>
      <div className="tour-overlay" onClick={handleSkip} />
      
      {step === 1 && (
        <div className="tour-tooltip bottom" style={{ top: '220px', left: '60px' }}>
          <h4 style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '0.95rem' }}>
            Step 1: Create a Project
          </h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
            Start by creating your first project workspace. Click "New Project" to get started.
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', width: '100%' }}>
            <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={handleSkip}>
              Skip
            </button>
            <button className="btn btn-primary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => onStepChange(2)}>
              Next
            </button>
          </div>
        </div>
      )}
      
      {step === 2 && (
        <div className="tour-tooltip bottom" style={{ top: '240px', right: '140px' }}>
          <h4 style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '0.95rem' }}>
            Step 2: Add Phases & Deadlines
          </h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
            Group tasks into specific timeframes. Click "Add Phase" to set start and end dates.
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', width: '100%' }}>
            <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => onStepChange(1)}>
              Back
            </button>
            <button className="btn btn-primary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => onStepChange(3)}>
              Next
            </button>
          </div>
        </div>
      )}
      
      {step === 3 && (
        <div className="tour-tooltip bottom" style={{ top: '240px', right: '20px' }}>
          <h4 style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '0.95rem' }}>
            Step 3: Create Tasks
          </h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
            Add tasks, assign them to team members, and select a priority level.
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', width: '100%' }}>
            <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => onStepChange(2)}>
              Back
            </button>
            <button className="btn btn-primary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={handleFinish}>
              Finish
            </button>
          </div>
        </div>
      )}
    </>
  );
}

