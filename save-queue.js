// One writer, latest snapshot per project. An error retains every pending edit.
export class SaveQueue {
  constructor(write, status = () => {}, delay = 450) {
    this.write = write;
    this.status = status;
    this.delay = delay;
    this.pending = new Map();
    this.running = null;
    this.error = null;
  }
  enqueue(id, snapshot) {
    this.pending.set(id, structuredClone(snapshot));
    this.status('pending');
    clearTimeout(this.timer);
    if (!this.error) this.timer = setTimeout(() => this.flush().catch(() => {}), this.delay);
  }
  async flush() {
    clearTimeout(this.timer);
    if (this.running) { await this.running; return this.pending.size ? this.flush() : undefined; }
    if (this.error) throw this.error;
    this.running = this.drain();
    try { await this.running; } finally { this.running = null; }
  }
  async drain() {
    this.status('saving');
    while (this.pending.size) {
      const [id, snapshot] = this.pending.entries().next().value;
      try { await this.write(id, snapshot); }
      catch (error) {
        clearTimeout(this.timer);
        this.error = error;
        this.status('error', error);
        throw error;
      }
      if (this.pending.get(id) === snapshot) this.pending.delete(id);
    }
    clearTimeout(this.timer);
    this.status('saved');
  }
  async retry() { this.error = null; return this.flush(); }
  discard(id) { this.pending.delete(id); this.error = null; }
  get dirty() { return this.pending.size > 0 || !!this.running; }
}
