import { Injectable } from '@nestjs/common';
import type { UpdateSettingsDto } from '../dto/update-settings.dto';

export interface AppSettings {
  theme: 'system' | 'light' | 'dark';
  locale: string;
  notificationsEnabled: boolean;
}

const DEFAULTS: AppSettings = { theme: 'system', locale: 'en', notificationsEnabled: true };

// Phase 7 defines no per-user settings entity; app preferences are persisted
// client-side (Phase 9 Redux Persist). This service supplies validated defaults
// and echoes updates as the effective settings the client stores.
@Injectable()
export class SettingsService {
  get(): AppSettings {
    return { ...DEFAULTS };
  }

  update(dto: UpdateSettingsDto): AppSettings {
    return {
      theme: dto.theme ?? DEFAULTS.theme,
      locale: dto.locale ?? DEFAULTS.locale,
      notificationsEnabled: dto.notificationsEnabled ?? DEFAULTS.notificationsEnabled,
    };
  }
}
