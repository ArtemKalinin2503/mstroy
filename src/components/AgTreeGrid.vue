<script lang="ts">
import { defineComponent } from 'vue';
import { AgGridVue } from 'ag-grid-vue3';
import type {
  ColDef,
  ValueGetterParams,
  GetRowIdParams,
  GridReadyEvent,
} from 'ag-grid-community';

import { TreeStore } from '../store/TreeStore';
import type { TreeItem } from '../store/types';
import { sampleItems } from '../data/sampleItems';

type RowItem = TreeItem & { dataPath: string[]; category: 'Группа' | 'Элемент' };

export default defineComponent({
  name: 'AgTreeGrid',
  components: { AgGridVue },
  setup() {
    const store = new TreeStore<TreeItem>(sampleItems);

    const buildRows = (items: TreeItem[]): RowItem[] =>
      items.map((item) => {
        const chain = store.getAllParents(item.id);
        const dataPath = [...chain].reverse().map((x) => x.label);
        const hasChildren = store.getChildren(item.id).length > 0;
        return { ...item, dataPath, category: hasChildren ? 'Группа' : 'Элемент' };
      });

    const rowData: RowItem[] = buildRows(store.getAll());

    const columnDefs: ColDef<RowItem>[] = [
      {
        headerName: '№ п/п',
        valueGetter: (p: ValueGetterParams<RowItem>) =>
          p.node?.rowIndex != null ? p.node.rowIndex + 1 : '',
        width: 90,
        suppressMenu: true,
        sortable: false,
      },
      { headerName: 'Наименование', field: 'label', flex: 1 },
    ];

    const autoGroupColumnDef: ColDef<RowItem> = {
      headerName: 'Категория',
      minWidth: 160,
      valueGetter: (p: ValueGetterParams<RowItem>) => p.data?.category ?? '',
      cellRendererParams: { suppressCount: true },
    };

    const defaultColDef: ColDef<RowItem> = { resizable: true };

    const getDataPath = (data: RowItem): string[] => data.dataPath;
    const getRowId = (params: GetRowIdParams<RowItem>): string =>
      String(params.data.id);

    const onGridReady = (e: GridReadyEvent<RowItem>) => {
      console.log('AG Grid ready', {
        rows: e.api.getDisplayedRowCount(),
        cols: e.columnApi.getAllGridColumns()?.length,
      });
      e.api.sizeColumnsToFit();
    };

    return {
      rowData,
      columnDefs,
      defaultColDef,
      autoGroupColumnDef,
      getDataPath,
      getRowId,
      onGridReady,
      rowGroupPanelShow: 'never',
      pivotPanelShow: 'never',
      groupDefaultExpanded: -1,
      animateRows: true,
      treeData: true,
    };
  },
});
</script>

<template>
  <div class="ag-theme-quartz grid-host">
    <ag-grid-vue
      style="height:100%; width:100%"
      :rowData="rowData"
      :columnDefs="columnDefs"
      :defaultColDef="defaultColDef"
      :treeData="true"
      :autoGroupColumnDef="autoGroupColumnDef"
      :getDataPath="getDataPath"
      :getRowId="getRowId"
      :groupDefaultExpanded="-1"
      :animateRows="true"
      :rowGroupPanelShow="'never'"
      :pivotPanelShow="'never'"
      @grid-ready="onGridReady"
    />
  </div>
</template>

<style scoped>
.grid-host {
  width: 100%;
  height: 520px;
}
</style>