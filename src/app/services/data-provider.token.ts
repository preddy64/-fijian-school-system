import { InjectionToken } from '@angular/core';
import { DataProvider } from './data-provider.types';

export const DATA_PROVIDER = new InjectionToken<DataProvider>('DATA_PROVIDER');