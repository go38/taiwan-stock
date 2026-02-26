import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AlertCondition, AlertConfigMap } from '@/lib/types';

interface AlertState {
  configs: AlertConfigMap;
  setAlert: (code: string, condition: AlertCondition) => void;
  removeAlert: (code: string) => void;
  clearAll: () => void;
  getAlert: (code: string) => AlertCondition | undefined;
  hasActiveAlert: (code: string) => boolean;
}

export const useAlertStore = create<AlertState>()(
  persist(
    (set, get) => ({
      configs: {},
      setAlert: (code, condition) => {
        if (condition.upperLimit === null && condition.lowerLimit === null) {
          const { [code]: _, ...rest } = get().configs;
          set({ configs: rest });
        } else {
          set({ configs: { ...get().configs, [code]: condition } });
        }
      },
      removeAlert: (code) => {
        const { [code]: _, ...rest } = get().configs;
        set({ configs: rest });
      },
      clearAll: () => {
        set({ configs: {} });
      },
      getAlert: (code) => {
        return get().configs[code];
      },
      hasActiveAlert: (code) => {
        const config = get().configs[code];
        if (!config) return false;
        return config.upperLimit !== null || config.lowerLimit !== null;
      },
    }),
    {
      name: 'alert-storage',
    }
  )
);
