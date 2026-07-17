// A simple Min-Heap for the event-driven simulator
export class PriorityQueue {
  constructor() {
    this.heap = [];
  }

  push(item) {
    this.heap.push(item);
    this._siftUp(this.heap.length - 1);
  }

  pop() {
    if (this.isEmpty()) return null;
    const top = this.heap[0];
    const bottom = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = bottom;
      this._siftDown(0);
    }
    return top;
  }

  peek() {
    return this.heap.length > 0 ? this.heap[0] : null;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  _siftUp(index) {
    let parent = Math.floor((index - 1) / 2);
    while (index > 0 && this.heap[index].time < this.heap[parent].time) {
      this._swap(index, parent);
      index = parent;
      parent = Math.floor((index - 1) / 2);
    }
  }

  _siftDown(index) {
    const length = this.heap.length;
    while (true) {
      let left = index * 2 + 1;
      let right = index * 2 + 2;
      let smallest = index;

      if (left < length && this.heap[left].time < this.heap[smallest].time) {
        smallest = left;
      }
      if (right < length && this.heap[right].time < this.heap[smallest].time) {
        smallest = right;
      }

      if (smallest !== index) {
        this._swap(index, smallest);
        index = smallest;
      } else {
        break;
      }
    }
  }

  _swap(i, j) {
    const temp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = temp;
  }
}
