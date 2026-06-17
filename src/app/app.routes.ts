import { Routes } from '@angular/router';
import { Converter } from './converter/converter';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'converter',
  },
  {
    path: 'converter',
    component: Converter,
  },
];
