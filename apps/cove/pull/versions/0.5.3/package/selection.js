// The first `size` entries of order are selected. Resizing never changes order,
// so shortening a pull and then extending it recovers the same set in both directions.
class TabSelection {
  static perPage = 4;

  constructor(tabs, selected) {
    this.available = new Set(tabs.map(tab => tab.id));
    this.back = [];
    this.forward = [];
    // Each share creates fresh handles. Never match pages across shares by title or site.
    const kept = selected.filter(id => this.available.has(id));
    this.current = {
      order: [...new Set([...kept, ...this.available])],
      skipped: [], size: kept.length, page: 0,
    };
  }
  get ids() { return this.current.order.slice(0, this.current.size); }
  get limit() { return this.current.order.length; }
  get start() { return this.current.page * TabSelection.perPage; }
  get end() { return Math.min(this.start + TabSelection.perPage, this.current.size); }
  get lastPage() { return Math.max(0, Math.ceil(this.current.size / TabSelection.perPage) - 1); }

  browse(page) {
    this.current = {...this.current, page: Math.max(0, Math.min(this.lastPage, page))};
  }
  resize(n, page) {
    this.current = {...this.current, size: Math.min(this.limit, Math.max(0, n))};
    this.browse(page ?? this.lastPage);
  }
  // Snapshot once per gesture, never per pointer sample.
  commit(before) {
    if (this.current.size === before.size && this.current.order === before.order) {
      this.current = before;
      return;
    }
    this.back.push(before);
    if (this.back.length > 24) this.back.shift();
    this.forward.length = 0;
  }
  select(ids, suggestions) {
    const reset = suggestions !== undefined;
    const chosen = new Set(ids);
    const before = this.current;
    if (!reset && ids.length === before.size && this.ids.every((id,i) => ids[i] === id)) return;
    // Use suggestions resets old exclusions. Keep any removals made after that reset.
    const baseline = reset ? suggestions : [...before.skipped, ...this.ids];
    const skipped = baseline.filter(id => !chosen.has(id));
    const skip = new Set(skipped);
    const order = [...new Set([...ids, ...this.available])].filter(id => !skip.has(id));
    this.current = {order, skipped, size: ids.length, page: 0};
    this.browse(reset ? 0 : ids.length > before.size ? this.lastPage : before.page);
    this.commit(before);
  }
  travel(redo = false) {
    const from = redo ? this.forward : this.back;
    if (!from.length) return;
    (redo ? this.back : this.forward).push(this.current);
    this.current = from.pop();
  }
}
