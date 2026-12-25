import React, { useState } from 'react';
import { AndroidAppShell } from './platforms/android/AndroidAppShell';
import { DesktopAppShell } from './platforms/desktop/DesktopAppShell';
import { IosAppShell } from './platforms/ios/IosAppShell';
import { LinuxAppShell } from './platforms/linux/LinuxAppShell';
import { detectPlatform, setPlatformPreview } from './shared/platformDetect';
import { useClanAppController } from './shared/useClanAppController';

export function App() {
  const [activePlatform, setActivePlatform] = useState(() => detectPlatform());
  const ctrl = useClanAppController();

  const handleSwitchPlatform = (nextPlatform) => {
    setPlatformPreview(nextPlatform);
    setActivePlatform(nextPlatform);
  };

  if (activePlatform === 'linux') {
    return (
      <LinuxAppShell
        ctrl={ctrl}
        activePlatform={activePlatform}
        onSwitchPlatform={handleSwitchPlatform}
      />
    );
  }

  if (activePlatform === 'android') {
    return (
      <AndroidAppShell
        ctrl={ctrl}
        activePlatform={activePlatform}
        onSwitchPlatform={handleSwitchPlatform}
      />
    );
  }

  if (activePlatform === 'ios') {
    return (
      <IosAppShell
        ctrl={ctrl}
        activePlatform={activePlatform}
        onSwitchPlatform={handleSwitchPlatform}
      />
    );
  }

  return (
    <DesktopAppShell
      ctrl={ctrl}
      activePlatform={activePlatform}
      onSwitchPlatform={handleSwitchPlatform}
    />
  );
}

export default App;
