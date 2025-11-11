import { Monitor, MousePointer, Keyboard, Check, AlertCircle } from 'lucide-react';
import Button from '../ui/Button';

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
}

function PermissionItem({ icon, title, description, granted }: PermissionItemProps) {
  return (
    <div className={`permission-item ${granted ? 'granted' : ''}`}>
      <div className="permission-icon">{icon}</div>
      <div className="permission-content">
        <div className="permission-title">{title}</div>
        <div className="permission-description">{description}</div>
      </div>
      <div className="permission-status">
        {granted ? (
          <Check size={24} className="text-green-500" />
        ) : (
          <AlertCircle size={24} className="text-gray-400" />
        )}
      </div>
    </div>
  );
}

export default function PermissionsStep({ permissions, onRequest, onCheck }: PermissionsStepProps) {
  const allGranted = permissions.screen_recording && permissions.accessibility && permissions.input_monitoring;

  return (
    <div className="onboarding-step fade-in">
      <h2 className="step-title">Grant Permissions</h2>
      
      <p className="step-description">
        FlowScriber needs these permissions to work properly.
        <br />
        Click the button below to open System Preferences.
      </p>
      
      <div className="permissions-list">
        <PermissionItem
          icon={<Monitor size={32} />}
          title="Screen Recording"
          description="Record your screen to create tutorials"
          granted={permissions.screen_recording}
        />
        
        <PermissionItem
          icon={<MousePointer size={32} />}
          title="Accessibility"
          description="Detect clicks to capture key moments"
          granted={permissions.accessibility}
        />
        
        <PermissionItem
          icon={<Keyboard size={32} />}
          title="Input Monitoring"
          description="Use keyboard shortcuts (Cmd+K)"
          granted={permissions.input_monitoring}
        />
      </div>
      
      {!allGranted && (
        <div className="permission-hint">
          <AlertCircle size={16} />
          <span>After granting permissions, they will be automatically detected</span>
        </div>
      )}
      
      <div className="step-actions">
        <Button
          onClick={onRequest}
          className="step-button"
          size="lg"
          disabled={allGranted}
        >
          {allGranted ? 'All Permissions Granted' : 'Open System Preferences'}
        </Button>
        
        <button
          onClick={onCheck}
          className="text-button"
        >
          Check Again
        </button>
      </div>
    </div>
  );
}
