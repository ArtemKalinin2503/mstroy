import type { ItemId, TreeItem } from './types';

export class TreeStore<T extends TreeItem = TreeItem> {
  private originalList: T[] = [];
  private itemsById = new Map<ItemId, T>();
  private childrenByParent = new Map<ItemId | null, Set<ItemId>>();
  private parentById = new Map<ItemId, ItemId | null>();

  constructor(items: T[] = []) {
    if (items.length > 0) {
      this.reset(items);
    }
  }

  reset(items: T[]): void {
    this.originalList = [...items];
    this.itemsById.clear();
    this.childrenByParent.clear();
    this.parentById.clear();

    for (const item of items) {
      this.itemsById.set(item.id, item);
      this.parentById.set(item.id, item.parent);

      if (!this.childrenByParent.has(item.parent)) {
        this.childrenByParent.set(item.parent, new Set<ItemId>());
      }
      this.childrenByParent.get(item.parent)!.add(item.id);
    }
  }

  getAll(): T[] {
    return [...this.originalList];
  }

  getItem(id: ItemId): T | undefined {
    return this.itemsById.get(id);
  }

  getChildren(id: ItemId): T[] {
    const ids = this.childrenByParent.get(id);
    if (!ids || ids.size === 0) return [];

    const result: T[] = [];
    for (const childId of ids) {
      const item = this.itemsById.get(childId);
      if (item) result.push(item);
    }
    return result;
  }

  getAllChildren(id: ItemId): T[] {
    const result: T[] = [];
    const stack: ItemId[] = [];

    const direct = this.childrenByParent.get(id);
    if (direct && direct.size) stack.push(...direct);

    while (stack.length) {
      const currentId = stack.pop() as ItemId;
      const item = this.itemsById.get(currentId);
      if (item) result.push(item);

      const children = this.childrenByParent.get(currentId);
      if (children && children.size) {
        for (const childId of children) stack.push(childId);
      }
    }
    return result;
  }

  getAllParents(id: ItemId): T[] {
    const result: T[] = [];
    let currentId: ItemId | null = id;

    while (currentId !== null) {
      const item = this.itemsById.get(currentId);
      if (item) result.push(item);

      const nextParent = this.parentById.get(currentId);
      currentId = nextParent == null ? null : nextParent;
    }
    return result;
  }

  addItem(item: T): void {
    if (this.itemsById.has(item.id)) {
      throw new Error('Элемент с таким id уже существует');
    }

    this.originalList.push(item);
    this.itemsById.set(item.id, item);
    this.parentById.set(item.id, item.parent);

    if (!this.childrenByParent.has(item.parent)) {
      this.childrenByParent.set(item.parent, new Set<ItemId>());
    }
    this.childrenByParent.get(item.parent)!.add(item.id);
  }

  removeItem(id: ItemId): void {
    const toDelete = new Set<ItemId>([id]);
    const stack: ItemId[] = [id];

    while (stack.length) {
      const current = stack.pop() as ItemId;
      const children = this.childrenByParent.get(current);
      if (!children || children.size === 0) continue;

      for (const childId of children) {
        if (!toDelete.has(childId)) {
          toDelete.add(childId);
          stack.push(childId);
        }
      }
    }

    for (const delId of toDelete) {
      const parentId = this.parentById.get(delId) ?? null;

      this.itemsById.delete(delId);
      this.parentById.delete(delId);

      const siblings = this.childrenByParent.get(parentId);
      if (siblings) siblings.delete(delId);

      this.childrenByParent.delete(delId);
    }

    this.originalList = this.originalList.filter((it) => !toDelete.has(it.id));
  }

  updateItem(updated: T): void {
    const current = this.itemsById.get(updated.id);
    if (!current) {
      throw new Error('Элемент для обновления не найден');
    }

    const oldParent = this.parentById.get(updated.id) ?? null;
    const newParent = updated.parent;

    this.originalList = this.originalList.map((it) =>
      it.id === updated.id ? { ...it, ...updated } as T : it
    );

    this.itemsById.set(updated.id, { ...current, ...updated });
    this.parentById.set(updated.id, newParent);

    if (oldParent !== newParent) {
      const oldSet = this.childrenByParent.get(oldParent);
      if (oldSet) oldSet.delete(updated.id);

      if (!this.childrenByParent.has(newParent)) {
        this.childrenByParent.set(newParent, new Set<ItemId>());
      }
      this.childrenByParent.get(newParent)!.add(updated.id);
    }
  }
}
