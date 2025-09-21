import { createApp } from 'vue';
import App from './App.vue';

import { ModuleRegistry, ClientSideRowModelModule } from 'ag-grid-community';
import { RowGroupingModule } from '@ag-grid-enterprise/row-grouping';

ModuleRegistry.registerModules([ClientSideRowModelModule, RowGroupingModule]);

import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';

createApp(App).mount('#app');
