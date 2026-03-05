export type Color = 'RED' | 'BLACK';

export class RBNode {
  key: number;
  color: Color;
  left: RBNode | null = null;
  right: RBNode | null = null;
  parent: RBNode | null = null;
  id: string;

  constructor(key: number, color: Color = 'RED', id?: string) {
    this.key = key;
    this.color = color;
    this.id = id || Math.random().toString(36).substring(2, 9);
  }
}

export type AnnotationType = 'compare' | 'violation' | 'recolor' | 'rotate-left' | 'rotate-right' | 'target' | 'success';

export interface Annotation {
  type: AnnotationType;
  nodes: number[]; // Nodes involved
  label?: string;  // Floating text near the primary node
}

export interface TreeFrame {
  root: RBNode | null;
  message: string;
  annotations: Annotation[];
  durationMultiplier?: number;
}

export function cloneTree(node: RBNode | null, parent: RBNode | null = null): RBNode | null {
  if (!node) return null;
  const clone = new RBNode(node.key, node.color, node.id);
  clone.parent = parent;
  clone.left = cloneTree(node.left, clone);
  clone.right = cloneTree(node.right, clone);
  return clone;
}

export class RedBlackTree {
  root: RBNode | null = null;
  frames: TreeFrame[] = [];

  constructor() {}

  private addFrame(message: string, annotations: Annotation[] = [], durationMultiplier: number = 1) {
    this.frames.push({
      root: cloneTree(this.root),
      message,
      annotations,
      durationMultiplier
    });
  }

  // --- INSERTION ---

  public insert(key: number): TreeFrame[] {
    this.frames = [];
    let node = new RBNode(key, 'RED');
    
    if (this.root === null) {
      node.color = 'BLACK';
      this.root = node;
      this.addFrame(`Inserted ${key} as the root. The root must always be BLACK.`, [{ type: 'success', nodes: [key], label: 'Root (Black)' }]);
      return this.frames;
    }

    let current: RBNode | null = this.root;
    let parent: RBNode | null = null;

    while (current !== null) {
      parent = current;
      this.addFrame(`Comparing ${key} with ${current.key}.`, [{ type: 'compare', nodes: [current.key], label: key < current.key ? 'Go Left' : 'Go Right' }], 0.5);
      if (key < current.key) {
        current = current.left;
      } else if (key > current.key) {
        current = current.right;
      } else {
        this.addFrame(`${key} already exists.`, [{ type: 'violation', nodes: [current.key], label: 'Duplicate' }]);
        return this.frames;
      }
    }

    node.parent = parent;
    if (parent === null) {
      this.root = node; 
    } else if (key < parent.key) {
      parent.left = node;
    } else {
      parent.right = node;
    }

    this.addFrame(`Inserted ${key} as RED.`, [{ type: 'target', nodes: [key], label: 'New Node' }]);

    this.fixInsert(node);
    
    this.addFrame(`Tree is balanced.`, [{ type: 'success', nodes: [key], label: 'Done' }]);
    return this.frames;
  }

  private fixInsert(k: RBNode) {
    while (k.parent !== null && k.parent.color === 'RED') {
      this.addFrame(`Violation: Double RED between ${k.key} and parent ${k.parent.key}.`, [
        { type: 'violation', nodes: [k.key, k.parent.key], label: 'Double RED!' }
      ]);
      
      if (k.parent === k.parent.parent?.left) {
        let u = k.parent.parent.right; // uncle
        if (u !== null && u.color === 'RED') {
          this.addFrame(`Case 1: Uncle is RED. Recolor parent, uncle, and grandparent.`, [
            { type: 'target', nodes: [u.key], label: 'Uncle (RED)' },
            { type: 'recolor', nodes: [k.parent.key, u.key, k.parent.parent.key], label: 'Recolor' }
          ]);
          k.parent.color = 'BLACK';
          u.color = 'BLACK';
          k.parent.parent.color = 'RED';
          k = k.parent.parent;
          this.addFrame(`Grandparent becomes RED. Checking for new violations...`, [{ type: 'target', nodes: [k.key], label: 'Check Node' }]);
        } else {
          if (k === k.parent.right) {
            this.addFrame(`Case 2: Uncle is BLACK. Node is inner child (triangle). Left Rotate parent.`, [
               { type: 'rotate-left', nodes: [k.parent.key], label: 'Rotate Left' }
            ]);
            k = k.parent;
            this.leftRotate(k);
            this.addFrame(`Nodes now form a straight line. Proceeding to Case 3.`, []);
          }
          this.addFrame(`Case 3: Uncle is BLACK. Node is outer child (line). First, recolor parent and grandparent.`, [
             { type: 'recolor', nodes: [k.parent!.key, k.parent!.parent!.key] }
          ]);
          k.parent!.color = 'BLACK';
          k.parent!.parent!.color = 'RED';
          this.addFrame(`Now, Right Rotate the grandparent to balance the structure.`, [
             { type: 'rotate-right', nodes: [k.parent!.parent!.key], label: 'Rotate Right' }
          ]);
          this.rightRotate(k.parent!.parent!);
        }
      } else {
        let u = k.parent.parent?.left; // uncle
        if (u !== null && u !== undefined && u.color === 'RED') {
          this.addFrame(`Case 1: Uncle is RED. Recolor parent, uncle, and grandparent.`, [
            { type: 'target', nodes: [u.key], label: 'Uncle (RED)' },
            { type: 'recolor', nodes: [k.parent.key, u.key, k.parent.parent!.key], label: 'Recolor' }
          ]);
          k.parent.color = 'BLACK';
          u.color = 'BLACK';
          k.parent.parent!.color = 'RED';
          k = k.parent.parent!;
          this.addFrame(`Grandparent becomes RED. Checking for new violations...`, [{ type: 'target', nodes: [k.key], label: 'Check Node' }]);
        } else {
          if (k === k.parent.left) {
            this.addFrame(`Case 2: Uncle is BLACK. Node is inner child (triangle). Right Rotate parent.`, [
               { type: 'rotate-right', nodes: [k.parent.key], label: 'Rotate Right' }
            ]);
            k = k.parent;
            this.rightRotate(k);
            this.addFrame(`Nodes now form a straight line. Proceeding to Case 3.`, []);
          }
          this.addFrame(`Case 3: Uncle is BLACK. Node is outer child (line). First, recolor parent and grandparent.`, [
            { type: 'recolor', nodes: [k.parent!.key, k.parent!.parent!.key] }
          ]);
          k.parent!.color = 'BLACK';
          k.parent!.parent!.color = 'RED';
          this.addFrame(`Now, Left Rotate the grandparent to balance the structure.`, [
            { type: 'rotate-left', nodes: [k.parent!.parent!.key], label: 'Rotate Left' }
          ]);
          this.leftRotate(k.parent!.parent!);
        }
      }
    }
    if (this.root!.color === 'RED') {
      this.addFrame(`Root must be BLACK. Recoloring root.`, [{ type: 'recolor', nodes: [this.root!.key], label: 'Make Black' }]);
      this.root!.color = 'BLACK';
    }
  }

  // --- DELETION ---

  private searchNode(node: RBNode | null, key: number): RBNode | null {
    while (node !== null) {
      if (key === node.key) {
        this.addFrame(`Found node ${key}.`, [{ type: 'compare', nodes: [node.key], label: 'Found!' }], 0.5);
        return node;
      } else if (key < node.key) {
        this.addFrame(`Searching for ${key}: Comparing with ${node.key}.`, [{ type: 'compare', nodes: [node.key], label: 'Go Left' }], 0.5);
        node = node.left;
      } else {
        this.addFrame(`Searching for ${key}: Comparing with ${node.key}.`, [{ type: 'compare', nodes: [node.key], label: 'Go Right' }], 0.5);
        node = node.right;
      }
    }
    return null;
  }

  private minimum(node: RBNode): RBNode {
    while (node.left !== null) {
      this.addFrame(`Finding minimum in right subtree: current ${node.key}.`, [{ type: 'compare', nodes: [node.key], label: 'Go Left' }], 0.5);
      node = node.left;
    }
    return node;
  }

  private transplant(u: RBNode, v: RBNode | null) {
    if (u.parent === null) {
      this.root = v;
    } else if (u === u.parent.left) {
      u.parent.left = v;
    } else {
      u.parent.right = v;
    }
    if (v !== null) {
      v.parent = u.parent;
    }
  }

  public delete(key: number): TreeFrame[] {
    this.frames = [];
    
    let z = this.searchNode(this.root, key);
    if (z === null) {
      this.addFrame(`Node ${key} not found.`, []);
      return this.frames;
    }

    let y = z;
    let yOriginalColor = y.color;
    let x: RBNode | null;
    let xParent: RBNode | null;

    if (z.left === null) {
      x = z.right;
      xParent = z.parent;
      this.addFrame(`Node has no left child. Replacing with right child.`, [{ type: 'target', nodes: [z.key] }]);
      this.transplant(z, z.right);
    } else if (z.right === null) {
      x = z.left;
      xParent = z.parent;
      this.addFrame(`Node has no right child. Replacing with left child.`, [{ type: 'target', nodes: [z.key] }]);
      this.transplant(z, z.left);
    } else {
      y = this.minimum(z.right);
      this.addFrame(`Node has 2 children. Finding in-order successor.`, [{ type: 'compare', nodes: [y.key], label: 'Successor' }]);
      yOriginalColor = y.color;
      x = y.right;
      
      if (y.parent === z) {
        xParent = y; 
      } else {
        xParent = y.parent;
        this.transplant(y, y.right);
        y.right = z.right;
        y.right.parent = y;
      }

      this.transplant(z, y);
      y.left = z.left;
      y.left.parent = y;
      y.color = z.color;
      this.addFrame(`Swapped with successor.`, [{ type: 'success', nodes: [y.key], label: 'Swapped' }]);
    }

    if (yOriginalColor === 'BLACK') {
      this.addFrame(`Deleted node was BLACK. Black-depth is violated. Rebalancing...`, x ? [{ type: 'violation', nodes: [x.key], label: 'Deficiency' }] : []);
      this.fixDelete(x, xParent);
    }

    this.addFrame(`Deletion complete.`, []);
    return this.frames;
  }

  private fixDelete(x: RBNode | null, xParent: RBNode | null) {
    while (x !== this.root && (x === null || x.color === 'BLACK')) {
      if (x === xParent?.left) {
        let w = xParent.right; // Sibling
        if (w !== null && w.color === 'RED') {
          this.addFrame(`Case 1: Sibling is RED. First, recolor sibling to BLACK and parent to RED.`, [
            { type: 'target', nodes: [w.key], label: 'Sibling (RED)' },
            { type: 'recolor', nodes: [w.key, xParent.key] }
          ]);
          w.color = 'BLACK';
          xParent.color = 'RED';
          this.addFrame(`Now, Left Rotate the parent to bring the sibling up.`, [
            { type: 'rotate-left', nodes: [xParent.key] }
          ]);
          this.leftRotate(xParent);
          w = xParent.right; 
        }

        if (w !== null && (w.left === null || w.left.color === 'BLACK') && (w.right === null || w.right.color === 'BLACK')) {
          this.addFrame(`Case 2: Sibling has 2 BLACK children. Recolor sibling RED. Push deficiency up.`, [
             { type: 'recolor', nodes: [w.key], label: 'Make RED' },
             { type: 'compare', nodes: [xParent.key], label: 'New Deficiency' }
          ]);
          w.color = 'RED';
          x = xParent;
          xParent = x?.parent || null;
        } else {
          if (w !== null && (w.right === null || w.right.color === 'BLACK')) {
            const recolorNodes = [w.key];
            if (w.left !== null) recolorNodes.push(w.left.key);
            this.addFrame(`Case 3: Sibling's far child is BLACK. First, recolor near child BLACK and sibling RED.`, [
               { type: 'recolor', nodes: recolorNodes }
            ]);
            if (w.left !== null) w.left.color = 'BLACK';
            w.color = 'RED';
            this.addFrame(`Now, Right Rotate the sibling.`, [
               { type: 'rotate-right', nodes: [w.key] }
            ]);
            this.rightRotate(w);
            w = xParent?.right || null;
          }

          if (w !== null) {
            const recolorNodes = [w.key, xParent!.key];
            if (w.right !== null) recolorNodes.push(w.right.key);
            this.addFrame(`Case 4: Sibling's far child is RED. First, recolor sibling, parent, and far child.`, [
               { type: 'recolor', nodes: recolorNodes }
            ]);
            w.color = xParent!.color;
            xParent!.color = 'BLACK';
            if (w.right !== null) w.right.color = 'BLACK';
            this.addFrame(`Now, Left Rotate the parent to resolve the deficiency.`, [
               { type: 'rotate-left', nodes: [xParent!.key] }
            ]);
            this.leftRotate(xParent!);
          }
          x = this.root;
          xParent = null;
        }
      } else {
        let w = xParent?.left || null;
        if (w !== null && w.color === 'RED') {
          this.addFrame(`Case 1: Sibling is RED. First, recolor sibling to BLACK and parent to RED.`, [
             { type: 'target', nodes: [w.key], label: 'Sibling (RED)' },
             { type: 'recolor', nodes: [w.key, xParent!.key] }
          ]);
          w.color = 'BLACK';
          xParent!.color = 'RED';
          this.addFrame(`Now, Right Rotate the parent to bring the sibling up.`, [
             { type: 'rotate-right', nodes: [xParent!.key] }
          ]);
          this.rightRotate(xParent!);
          w = xParent!.left;
        }

        if (w !== null && (w.right === null || w.right.color === 'BLACK') && (w.left === null || w.left.color === 'BLACK')) {
          this.addFrame(`Case 2: Sibling has 2 BLACK children. Recolor sibling RED. Push deficiency up.`, [
            { type: 'recolor', nodes: [w.key], label: 'Make RED' },
            { type: 'compare', nodes: [xParent!.key], label: 'New Deficiency' }
          ]);
          w.color = 'RED';
          x = xParent;
          xParent = x?.parent || null;
        } else {
          if (w !== null && (w.left === null || w.left.color === 'BLACK')) {
             const recolorNodes = [w.key];
             if (w.right !== null) recolorNodes.push(w.right.key);
             this.addFrame(`Case 3: Sibling's far child is BLACK. First, recolor near child BLACK and sibling RED.`, [
               { type: 'recolor', nodes: recolorNodes }
             ]);
             if (w.right !== null) w.right.color = 'BLACK';
             w.color = 'RED';
             this.addFrame(`Now, Left Rotate the sibling.`, [
               { type: 'rotate-left', nodes: [w.key] }
             ]);
             this.leftRotate(w);
             w = xParent?.left || null;
          }

          if (w !== null) {
            const recolorNodes = [w.key, xParent!.key];
            if (w.left !== null) recolorNodes.push(w.left.key);
            this.addFrame(`Case 4: Sibling's far child is RED. First, recolor sibling, parent, and far child.`, [
               { type: 'recolor', nodes: recolorNodes }
            ]);
            w.color = xParent!.color;
            xParent!.color = 'BLACK';
            if (w.left !== null) w.left.color = 'BLACK';
            this.addFrame(`Now, Right Rotate the parent to resolve the deficiency.`, [
               { type: 'rotate-right', nodes: [xParent!.key] }
            ]);
            this.rightRotate(xParent!);
          }
          x = this.root;
          xParent = null;
        }
      }
    }
    if (x !== null) {
      if (x.color === 'RED') {
         this.addFrame(`Deficiency shifted to a RED node. Recoloring to BLACK restores depth.`, [{ type: 'recolor', nodes: [x.key], label: 'Make Black' }]);
      }
      x.color = 'BLACK';
    }
  }

  // --- ROTATIONS ---

  private leftRotate(x: RBNode) {
    let y = x.right!;
    x.right = y.left;
    if (y.left !== null) {
      y.left.parent = x;
    }
    y.parent = x.parent;
    if (x.parent === null) {
      this.root = y;
    } else if (x === x.parent.left) {
      x.parent.left = y;
    } else {
      x.parent.right = y;
    }
    y.left = x;
    x.parent = y;
  }

  private rightRotate(x: RBNode) {
    let y = x.left!;
    x.left = y.right;
    if (y.right !== null) {
      y.right.parent = x;
    }
    y.parent = x.parent;
    if (x.parent === null) {
      this.root = y;
    } else if (x === x.parent.right) {
      x.parent.right = y;
    } else {
      x.parent.left = y;
    }
    y.right = x;
    x.parent = y;
  }

  public getRoot(): RBNode | null {
    return this.root;
  }
}