import { Monitor, MousePointer, Keyboard, Check, AlertCircle, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import Button from '@/shared/components/ui/Button';

interface PermissionsStatus {
  screen_recording: boolean;
  accessibility: boolean;
  input_monitoring: boolean;
}

interface PermissionsStepProps {
  permissions: PermissionsStatus;
  onRequest: () => void;
  onCheck: () => void;
}

interface PermissionItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  granted: boolean;
  checking: boolean;
}

function PermissionItem({ icon, title, description, granted, checking }: PermissionItemProps) {
  return (
    <div className={`permission-item ${granted ? 'granted' : ''} ${checking ? 'checking' : ''}`}>
      <div className="permission-icon">{icon}</div>
      <div className="permission-content">
        <div className="permission-title">{title}</div>
        <div className="permission-description">{description}</div>
      </div>
      <div className="permission-status">
        {checking ? (
          <Loader2 size={24} className="text-purple-500 animate-spin" />
        ) : granted ? (
          <Check size={24} className="text-green-500" />
        ) : (
          <AlertCircle size={24} className="text-gray-400" />
        )}
      </div>
    </div>
  );
}

export default function PermissionsStep({ permissions, onRequest, onCheck }: PermissionsStepProps) {
  const [checkingIndex, setCheckingIndex] = useState(-1);
  const [hasStartedChecking, setHasStartedChecking] = useState(false);

  const allGranted = permissions.screen_recording && permissions.accessibility && permissions.input_monitoring;

  // Check if permissions are already granted on mount
  useEffect(() => {
    if (allGranted && !hasStartedChecking) {
      // Already granted, no need to animate
      return;
    }
  }, []);

  // Sequential checking animation (only if user clicked the button)
  useEffect(() => {
    if (!hasStartedChecking) return;

    const checkSequence = async () => {
      // Check screen recording
      setCheckingIndex(0);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      if (!permissions.screen_recording) {
        setCheckingIndex(-1);
        return;
      }

      // Check accessibility
      setCheckingIndex(1);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      if (!permissions.accessibility) {
        setCheckingIndex(-1);
        return;
      }

      // Check input monitoring
      setCheckingIndex(2);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setCheckingIndex(-1);
    };

    checkSequence();
  }, [hasStartedChecking, permissions]);

  const handleRequest = () => {
    setHasStartedChecking(true);
    onRequest();
  };

  return (
    <div className="onboarding-step fade-in">
      <h2 className="step-title">Grant Permissions</h2>
      
      <p className="step-description">
        {allGranted 
          ? "All permissions are already granted!"
          : "FlowScriber needs these permissions to work properly."
        }
        <br />
        {!allGranted && "Click the button below to open System Preferences."}
      </p>
      
      <div className="permissions-list">
        <PermissionItem
          icon={<Monitor size={32} />}
          title="Screen Recording"
          description="Record your screen to create tutorials"
          granted={permissions.screen_recording}
          checking={checkingIndex === 0}
        />
        
        <PermissionItem
          icon={<MousePointer size={32} />}
          title="Accessibility"
          description="Detect clicks to capture key moments"
          granted={permissions.accessibility}
          checking={checkingIndex === 1}
        />
        
        <PermissionItem
          icon={<Keyboard size={32} />}
          title="Input Monitoring"
          description="Use keyboard shortcuts (Cmd+K)"
          granted={permissions.input_monitoring}
          checking={checkingIndex === 2}
        />
      </div>
      
      {!allGranted && hasStartedChecking && (
        <div className="permission-hint">
          <AlertCircle size={16} />
          <span>Checking permissions... Please grant them in System Preferences</span>
        </div>
      )}
      
      {allGranted && hasStartedChecking && (
        <div className="permission-success">
          <Check size={20} />
          <span>All permissions granted! Proceeding...</span>
        </div>
      )}
      
      <div className="step-actions">
        {!allGranted ? (
          <>
            <Button
              onClick={handleRequest}
              className="step-button"
            >
              Open System Preferences
            </Button>
            
            {hasStartedChecking && (
              <button
                onClick={onCheck}
                className="text-button"
              >
                Check Again
              </button>
            )}
          </>
        ) : (
          <div className="permission-success-large">
            <Check size={32} />
            <span>Ready to continue!</span>
          </div>
        )}
      </div>
    </div>
  );
}
